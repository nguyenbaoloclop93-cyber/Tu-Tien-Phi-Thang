# Thiên Kiếp Hóa Thân — original boss illustration

Task `ASSET-SITE-BOSS-001`, base `d39b4fe3214cf5962120cf17e36e474b017498a4`.

## Verified target

The exact existing enemy ID is `ascensionkeeper`, named **Thiên Kiếp Hóa Thân**, the stage 38 metal-affinity boss of Phi Thăng Đài (`altar`). Its existing description says the guardian draws force from nine pillars and raises layered barriers before the altar gate. It uses shield, stun and sunder, with the existing shield phase. Main-story quest `v31.quest.10.03` requires one defeat of this boss and grants 84 stones. All those records remain unchanged.

Before this batch the boss used the shared `swords` glyph. The new picture is one original generation, not a renamed NPC portrait or a regeneration of existing artwork. Its closed metal visor, dark iron and aged-bronze armor are visual interpretation of the guardian; they do not add a new character history, realm or gameplay rule.

## Delivered artwork

The built-in `image_gen.imagegen` tool generated a square 1254px PNG. The exact master and exact prompt are retained in `art-source/master-r4/ascensionkeeper-v1.png` and `.prompt.txt`. The runtime derivative is `dist/assets/enemies/ascensionkeeper-v1.webp`, 256×256, 18,058 bytes, SHA256 `c9d2138a2bf8535e8c1df4dd54e234606b337929cc93f7b46f1f8ab6f515eb66`.

The 64/128/256px review sheet shows a clear visor seam and armor silhouette, muted jade mist and weathered pillars. The root coordinator also reviewed that sheet and found no visual blocker. The art uses an opaque background and contains no UI, readable text or copied face.

## Integration and fallback

The immutable `ENEMY_PORTRAITS` map contains only `ascensionkeeper`. `artForMaster('enemy',id)` attaches it as `preferredImage` while retaining the historical glyph descriptor, path and provenance. The existing `fighter` renderer already calls `masterArtThumb('enemy',id,64)`, so the selected and active boss cards display the new picture without a gameplay or action change. The frame carries `data-enemy-art="ascensionkeeper"`.

During loading or a failed image load, the established swords glyph remains visible. The resolver does not attempt another illustration or bind the picture to a similar ID. Other enemy presentation routes retain their existing behavior; this batch does not replace the compact squad-grid or codex glyph design.

The 46 prior WebP files and 377 SVG item files retain their exact bytes. The two dedicated NPC portraits and all 200 NPC rendered descriptors/cards remain identical. One historical NPC test previously froze the entire shared renderer file, which prevented any unrelated enemy extension. Its historical manifest stays untouched; the test now pins the exact descriptors and 80px HTML for all 200 NPCs to an immutable 050db baseline whose original renderer hash matches that manifest. Every other historical file hash check remains active.

There are now four dedicated boss illustrations among 300 enemy records. This batch does not claim complete enemy artwork coverage.

## Verification and remaining release gate

The focused asset suite passes 38/38, including the new boss's actual selected and active fight view, exact catalog/quest references, immutable mapping, unrelated IDs, loading/error fallback, NPC compatibility, original master/prompt/review hashes, and preservation of existing artwork. Pillow decoded the runtime WebP as 256×256 RGB. Lint and packaging results are recorded in `SITE_BOSS_PORTRAIT_QA.json`.

This is a separate R5 candidate. The batch intentionally leaves release metadata, service worker and the shared R4 checkout unchanged. After merge, the release coordinator must regenerate the shell/lazy asset lists, add the new module to the shell, include the new WebP on demand, update the cache test's expected WebP count from 46 to 47, and run final browser decode/fallback/cache checks on the immutable integrated source. No full-suite or published-Site pass is claimed for this pre-release asset branch.
