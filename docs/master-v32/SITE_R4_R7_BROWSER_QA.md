# Site R4 R7 — browser QA evidence

## Result and exact source

**PASS 113/113** on the first R7 browser execution. This is local candidate QA, not a Site publication result. The runner used fresh synthetic identities and a separate top-level writer tab. No existing player account or production save was read or reset.

| Evidence | Observed value |
|---|---|
| Runtime SOURCE_SHA and observed HEAD |`0cbffbe7f2a6f4fb427e5488b10422f24b03bfd9`|
| Release |`0.4.27-site-r4-r7`|
| Started / finished UTC |`2026-12-11T03:33:17.854Z` / `2026-12-11T03:33:49.184Z`|
| Browser |Chromium 156, Linux cloud browser |
| Top-level checks |113 PASS, 0 FAIL |
| Nested storage/migration scenarios |17 PASS, 0 FAIL |
| Existing dedicated NPC portrait scenarios |11 altar + 11 storyteller PASS |
| Source and harness stability |Start and end hashes identical |
| Manifest files fetched and hashed in browser |618 |
| Direct runtime digest files |619 |

The raw report is [SITE_R4_R7_BROWSER_QA.json](SITE_R4_R7_BROWSER_QA.json). The structured observation and limitations are in [SITE_R4_R7_BROWSER_QA_OBSERVATION.json](SITE_R4_R7_BROWSER_QA_OBSERVATION.json). All 111 R6 checks remain; R7 adds the two scoped cases below. Nested assertions are kept separate from the 113 top-level count.

## Hắc Phong Lâm: twenty existing quest records

The forest fixture starts at valid stage 1 / realm level 1. It provisions prior village progress and commits the existing canonical village claims through real IndexedDB before establishing the forest reward baseline. That persisted `master.quest.00.main.20` proof remains unchanged through the new forest checks.

The first four forest legacy objectives remain visible beside their new descriptions. Their canonical claims persist valid Save V8 state. The `.04` claim does **not** complete the forest chapter.

For `master.quest.01.main.05`, the panel shows **“Tống An đọc dấu rừng”**, the existing target `master.npc.forest.guide`, and the objective to speak with Tống An at Đèo Phong Ngữ. The harness obtains the destination from the actual catalog; its exact ID is `master.area.forest.road`. It invokes the actual campaign visit, talk and claim controls. The first claim awards exactly **14 stones**.

The remaining progress requirements are explicitly provisioned, while each of the 20 forest claims goes through canonical mutations and real IndexedDB transactions. The forest-only reward is exactly **404 stones**. Every committed state reloads through the strict reader. The ending persists `master.quest.01.main.20` for chapter 1 and keeps the existing village proof for chapter 0. Replaying the forest ending leaves current character state unchanged and reports that the reward was already received; this statement does not imply an unchanged outer envelope revision.

The completed history contains all 20 forest descriptions exactly once. **“Khép chặng gió đen”** appears once, and the completed-ending claim button is absent. Unknown extension fields are retained, and rendering is pure. The new title and prose fit at 320px and 375px. This test establishes catalog text, actual UI routes, persistence and reward contracts; it does not claim a natural full-chapter playthrough.

## Bến Trúc area art and narrow-screen layout

The exact district is `master.area.village.road`, using `./assets/areas/ben-truc-v1.webp`. A visit before unlock is refused without changing the stored envelope. After the existing first story claim pays 10 stones, canonical travel persists Bến Trúc as the current area. The actual `worldView` renders the correct title, description, travel control and image.

The image decodes to natural dimensions **1440×480**. The fixture deliberately sets `image.loading = eager` before decode. Cache absence before this explicit demand and cache presence after load are verified; this does not establish native lazy loading triggered automatically by viewport position.

| CSS viewport | Outer frame | Visible image box | Title and description |
|---:|---:|---:|---|
|320|281×185|279×183|Within frame |
|375|336×185|334×183|Within frame |
|768|729×210|727×208|Within frame |
|1366|1327×210|1325×208|Within frame |

The image fills the frame's inner box with `object-fit: cover`. Its natural dimensions are not a fixed CSS size. The retained one-pixel border explains the two-pixel difference in width and height. Text remains within the frame, above the checked minimum font size, with gradient shading and no horizontal overflow.

An intentional missing-image response hides the failed image and leaves the compass glyph, title and description available. No alternate image is substituted. Cached redraw restores the original image. Rendering, decoding, error handling and redraw preserve both the character and the stored envelope. Replaying the unlock claim does not change the current character or award the 10 stones again.

The 375px iframe was visually inspected after the run. **The Bến Trúc title and three-line description are readable over the shaded bamboo-road image; no text is clipped or overlapping.** Travel controls below remain inside the narrow layout. This is an iframe in a desktop cloud browser, not a physical mobile device.

![Bến Trúc world view in 375px QA iframe](assets/SITE_R4_R7_BEN_TRUC_MOBILE_375.jpg)

Screenshot SHA256: `11863c8a4d7a6f5ad6e995dd1f5d943ba2226f6e8cefebca37b1cb36cf7b6879` (57535 bytes). The saved JPEG is the exact screenshot capture of the synthetic fixture, without editing or a second capture.

## Retained regression and PWA coverage

The suite retains actual IndexedDB concurrent writes, backup consistency, operation receipts, stale revisions, deliberate quota aborts, supported migration archives, recovery, future-save fencing, import/export and two-tab writer control. Actual application DOM cases retain boot, synthetic character creation, first reward, import preview and reload.

Gameplay coverage retains Master cultivation observations, whole/split/offline pet and puppet growth, fractional carries, four companion deployment guards, graded food debits, rare automation rules, saved-preset gear protection, all 38 Dao slots, battle loadout guards, owner equipment HP/MP normalization, UTC+7 mission periods, legacy claim preservation, full summon-slot refusal, the chapter endpoint and 20-opponent combat. These are provisioned contract fixtures where identified; long-term natural progression and economy balance are not certified.

The UI matrix covers 16 views at 320, 375, 768 and 1366 CSS pixels. Prior village narrative and Miếu Cổ checks remain, as do generic NPC art, both dedicated NPC portraits, selected/active boss art, modal redraw, all 377 SVG decodes and their fallback/overlay behavior.

The PWA report shows **191 eager entries** and **426 lazy images: 377 SVGs + 49 WebPs** under `tu-tien-shell-0.4.27-site-r4-r7`. Identity endpoints remain excluded. Separate tests retain first-demand image caching and the QA-prefix origin-outage behavior. The generic current-UI image snapshot also explicitly forces eager decoding, bounded at 15000ms; it is not evidence of native viewport-based lazy scheduling.

## Source binding and artifact integrity

The browser fetched and hashed all 618 manifest-declared files. The direct source digest covers 619 files because it also includes `release.json`.

| Hash binding | SHA256 |
|---|---|
| Direct runtime 619 files |`2e17ddf48de34c3033a58dd0a8adf7b4256cc2c80b1108480b5b19411e3457c8`|
| Manifest runtime |`7186118fda041fda4ae9b46345e3b742088f01a4c42973df226008e1ef705fa1`|
| Executed harness |`64d50b1d5d0a4a35cda282fef2f4343f168fcaca1577934f27f6032af9748879`|
| Storage browser helper |`381cd9607ce3e3398d1a0da3aa4391f1bde529746b2751b8ffa4e2eea9c6d986`|
| Raw R7 report |`93b3a410cfe48b7863bfdcefc7fc6232997f76c775fd51fc6c956ad5a17c5b25`|

The source observations at `2026-12-11T03:33:17.848Z` and `2026-12-11T03:33:49.325Z` record the same HEAD, runtime digest and both harness hashes. No runtime or harness changed during the execution. Prior R1–R6 raw reports match their committed bytes; the observation file preserves their exact hashes.

## Console scope and limits

The error/warn console query requested up to 500 entries. It returned 149 total; 18 fall within the recorded run, all 18 from browser-extension metadata handling. No non-extension entry was returned within that interval. This is a statement about returned console entries, not a global page-error listener. The raw report's empty `errors` array records caught runner errors only.

The suite does not certify physical Android/iOS devices, Safari/Firefox, physical airplane mode, service-worker upgrade across releases, all long-session paths or the full approved backlog. The outage is a deliberate server-side failure restricted to the QA prefix. The quota exception is injected, while the actual IndexedDB transaction and abort are real.

This evidence is bound to SOURCE `0cbffbe7`. It does not assert official Site publication or protected Vercel Preview gameplay. Later development batches remain separate and require their own immutable-source verification.
