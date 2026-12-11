# R21 — Four named village portraits

Task: `SITE-R21-VILLAGE-PORTRAITS-04`
Base: `6ce98f096e007f14751ab1fb2f6693817710ad0b`
Base tree: `8282992b802e6707ff4939388392b2e9582f38e2`

## Scope and resulting behavior

Four existing village NPCs now select an original portrait by their exact catalog ID. The change appends four immutable entries to `dist/ui/npc-portrait-map.js`. It leaves the renderer, all game modules, dialogue, quests, actions, progression, Save V8 and DB3 untouched. The existing three named portrait entries remain exact.

| Existing ID | Canonical name | Existing role and area | New runtime file |
| --- | --- | --- | --- |
| `master.npc.village.guide` | Lâm An | Dẫn đường; Bến Trúc | `dist/assets/npc/village-guide-lam-an-v1.webp` |
| `master.npc.village.herbalist` | Lâm Lan | Dược sư; Ruộng Ngọc Sương | `dist/assets/npc/village-herbalist-lam-lan-v1.webp` |
| `master.npc.village.smith` | Lâm Khôi | Luyện khí sư; Gò Thiết Sa | `dist/assets/npc/village-smith-lam-khoi-v1.webp` |
| `master.npc.village.keeper` | Lâm Ấn | Người giữ ấn; Miếu Cổ | `dist/assets/npc/village-keeper-lam-an-v1.webp` |

The role prefix distinguishes the ASCII filenames for Lâm An and Lâm Ấn. Names, IDs and role/location references come from the exact R20 catalog and the authored R19 village dialogue. Face, clothing details and apparent age are visual interpretations, not new catalog facts or gameplay rules. The prompts retain the existing painterly Phàm Giới style and use the existing village setting without adding factions, rewards or gates.

The route remains `campaignPanel → masterArtThumb('npc', id, 80)`. Images are decorative within the existing named card; the card retains its label and talk action. The current renderer emits `alt=""`, `aria-hidden="true"`, lazy loading and asynchronous decoding. On a load error, its retained lifecycle reveals the role glyph. It does not perform a second request for the old shared role WebP. Shared descriptors and provenance remain available, and all old physical image files are retained.

## Original files and visual review

The built-in `image_gen.imagegen` tool generated four separate originals with individual, source-grounded prompts. Each original PNG is preserved byte for byte under `art-source/master-r21/` with its prompt and a generation receipt. The four 1254×1254 masters were exported, without cropping, as 256×256 WebP files using ImageMagick, quality 86 and WebP method 6. Runtime size totals **70,578 bytes**.

`R21_VILLAGE_PORTRAIT_MANIFEST.json` records each source/runtime hash, file size, prompt, catalog reference and export settings. The Asset Pack manifest validator confirms all four entries. The generation and first author-review records are historical snapshots; the later root visual receipt supplies the subsequent review without rewriting those earlier records.

Both the author and root inspected the actual 64/80/128/256 scale sheet. Root found distinct, legible faces and appropriate village-role settings, with no blocking watermark, text, facial deformation or crop issue. The sheet and both review receipts are committed. This is local-file visual review; browser decode, rendered frame measurements, cache delivery and actual device viewing remain integration checks.

## Preservation proof

Before editing the runtime map, the capture helper ran against clean immutable R20 source. The new baseline pins the full 200-NPC and 550-quest payloads, all 200 art descriptors and 80-pixel thumbnails, all 431 old physical images, historical fixture bytes, and the previous exact portrait map. It also captures the four real controller traces, including 24 complete save envelopes and their panels, dialogs, notices, routes and write counts.

The component verifies:

- All **431 old images**, including **377 SVGs**, retain their exact bytes. Four WebP files are added; no old image is replaced.
- All **196 other NPC descriptors and thumbnails** remain unchanged. The three earlier named portraits retain their exact bindings.
- The complete **200 NPC records and 550 quest records** remain unchanged, including all previously authored dialogue.
- The four canonical visit/talk/repeat/claim/replay traces retain every save envelope, reward, receipt, revision, RNG state, notice, route and write count. Only the four permitted portrait representations change.
- Unknown or unsafe IDs produce the existing glyph behavior without creating an image request. The existing image load/error/cached-redraw lifecycle remains intact.

The resulting runtime inventory adds four images to the previous 431; this component does not claim completion of all NPC artwork. Shared role art is an allowed design and is not classified as a missing portrait merely because it is shared.

## Historical HTML guards

The first affected run deliberately occurred after mapping the four images and before adding historical adapters: **109 of 117 tests passed; eight failed on the expected portrait HTML differences**. The structured observation retains the failed test identities and the raw output hash. That original scratch output uses Node's spec reporter despite its `.tap` filename; it is not represented as TAP evidence.

Five existing test files receive a narrow presentation adapter. The storyteller, Tống An and R20 central tests keep their full 200/199-row renderer hash assertions. The village dialogue and community tests keep complete trace/envelope assertions. No old golden or fixture is rewritten.

Before any projection, `r21-village-portrait-contract.js` validates the exact complete current map, all 200 current art descriptors, and the complete NPC/quest payloads. It then replaces only a complete, exact current thumbnail for one of the four IDs with the captured old thumbnail. Unbound paths, altered attributes, unsupported sizes, additional preferences, foreign descriptors and unmatched panel hashes are rejected. For digest-only historical panels, it first rerenders the current panel from the supplied snapshot, proves the render is pure, and matches the complete current HTML digest and byte count.

The adapter never normalizes character or save fields. Deliberate state and unrelated HTML mutations remain visible to the original assertions.

Peer review found four malformed helper inputs that the initial digest/deep-comparison guard accepted: custom map/descriptor prototypes and extra own `undefined` fields in NPC/quest records. Those were QA-helper weaknesses, not runtime/save defects. The final helper recursively checks a plain JSON tree before digesting or comparing it, rejecting custom prototypes, hidden/accessor/symbol keys, sparse or extended arrays, cycles and non-JSON values. Negative controls cover the four reported cases and additional hidden/symbol/accessor/row-descriptor cases. The first counterexample receipt is preserved.

## Verification and integration boundary

The final component QA receipt records the exact file hashes, command results and non-additive test counts. The new focused suite contains 12 tests. The affected run includes those 12 and the 117 historical tests; it is not counted as an additional independent set of tests.

No release metadata, service worker, global asset manifest, publication configuration or browser harness changes belong to this component. Integration must regenerate the normal release/cache inventory so the four new WebP paths enter the existing lazy-image policy, run the combined project gates, and bind any browser evidence to that final source. No Site publication or production rollback is claimed here.
