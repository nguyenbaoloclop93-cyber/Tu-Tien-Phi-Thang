# R6 · Twenty existing village main quests receive authored prose

Task: **SITE-R6-VILLAGE-STORY-01**

Base: `82b8fcff64d3471c345629e52e1b2ed14b33722a`

Status: component implemented and validated; integration, browser QA and release remain owned by the release coordinator.

## Observed gap and bounded scope

The baseline already contains all twenty village main IDs and functional handlers. Its first four legacy objectives have specific ngọc giản, Thanh Lang and Sơn Trư Vương writing. The sixteen extension titles use a shared activity label plus “Thanh Vân Thôn”; these records have no story description. That output supports gameplay, but does not by itself satisfy the user's requirement for meaningful, connected story content.

This change supplies twenty short descriptions and sixteen extension titles. The original four objectives remain byte-for-byte identical. It uses the existing ngọc giản arc, named village NPCs, their existing dialogue, the four existing subareas and the two existing trials. No quest, NPC, location, reward or gameplay rule is added. Descriptions are at most 128 Unicode characters; extension titles are at most 30 characters.

The arc returns from the original ngọc giản journey to the people who maintain the village: Lâm An introduces the routes; dược sư and y sư explain the herb road; Lâm Khôi connects the mine and supplies; the Miếu Cổ keeper turns those tasks toward the existing trials; the courier, trận sư and elder lead to the existing canonical closing receipt. Trial prose preserves the actual Thanh Lang scout objective and the sixty-second Điền Thử Răng Sắt swift objective.

| Existing ID | Visible title/objective | Unchanged event and target |
|---|---|---|
| `v31.quest.00.01` | Nhặt ngọc giản bên miếu cổ | `areaEntered` · Thanh Vân Thôn |
| `v31.quest.00.02` | Dẹp đàn Thanh Lang bảo vệ đường thuốc | `enemyDefeated` · Thanh Lang |
| `v31.quest.00.03` | Sơn Trư Vương giữ mảnh ngọc giản | `bossDefeated` · Sơn Trư Vương |
| `v31.quest.00.04` | Đem ngọc giản về Thanh Vân Thôn | `storyChoice` · chapter_end |
| `master.quest.00.main.05` | Lâm An và lối cũ | `npcTalked` · Lâm An |
| `master.quest.00.main.06` | Dấu chân ở Bến Trúc | `areaEntered` · Bến Trúc |
| `master.quest.00.main.07` | Hương thuốc ở Ruộng Ngọc Sương | `npcTalked` · Lâm Lan |
| `master.quest.00.main.08` | Thanh Lang ngoài đường thuốc | `enemyDefeated` · Thanh Lang |
| `master.quest.00.main.09` | Lời y sư Lâm Tâm | `npcTalked` · Lâm Tâm |
| `master.quest.00.main.10` | Theo mạch đến Gò Thiết Sa | `areaEntered` · Gò Thiết Sa |
| `master.quest.00.main.11` | Bên lò của Lâm Khôi | `npcTalked` · Lâm Khôi |
| `master.quest.00.main.12` | Dẹp tiếng gặm quanh lối hầm | `enemyDefeated` · Điền Thử Răng Sắt |
| `master.quest.00.main.13` | Trở lại Miếu Cổ | `areaEntered` · Miếu Cổ |
| `master.quest.00.main.14` | Ấn cũ, lời hứa còn nguyên | `npcTalked` · Lâm Ấn |
| `master.quest.00.main.15` | Khai lộ bằng chính bước chân | `trialCompleted` · Khai lộ · Thanh Vân Thôn |
| `master.quest.00.main.16` | Thư tín qua Bến Trúc | `npcTalked` · Lâm Thanh |
| `master.quest.00.main.17` | Nhịp trận trước Miếu Cổ | `npcTalked` · Lâm Trận |
| `master.quest.00.main.18` | Một phút giữ lối | `trialCompleted` · Tiên phong · Thanh Vân Thôn |
| `master.quest.00.main.19` | Lời Lâm Hạc dưới mái miếu | `npcTalked` · Lâm Hạc |
| `master.quest.00.main.20` | Khép ký sự Thanh Vân | `storyChoice` · chapter_end |

## Runtime and UI integration

`dist/game/site-master/village-story-copy.js` is a frozen, ID-addressed presentation overlay. The legacy story catalog and campaign catalog apply it when constructing their frozen records. Progress, gates, claims and receipts continue to use the existing records and handlers.

Only the storyPanel section in `dist/ui/site-master-views.js` and the campaignPanel quest/history rendering in `dist/ui/campaign-views.js` change. Both escape text, render the catalog description once per shown quest, and keep the canonical action target, progress, reward and command button. Completed descriptions remain readable in collapsed history. NPC cards and controls do not change. Tests establish that rendering leaves the character state unchanged.

## Preservation evidence

The baseline was captured from the exact base commit before implementation. `tests/fixtures/site-village-story-baseline.json` records all twenty original rows, the complete scope, source hashes and canonical catalog digests. Canonicalization sorts object keys recursively and retains array order.

| Contract | Rows | SHA-256 before and after |
|---|---:|---|
| Every quest gameplay/nonpresentation field, excluding only nameVi and desc | 550 | `f6d8d9aef676da126262bcf46d8396e9626cfa1b24eaa95e8ed812906d8a397d` |
| Every field of all quests outside this batch, including their text | 530 | `8e1c331933f83d57e7757fc4291b9106cea19bfd4f43fff4627c93fb1e35be48` |
| Every NPC record and dialogue | 200 | `dec6908e2270b5eff7d956775ec6fe8b0e14417ce1f2174ed70e58d92101283e` |

For each of the selected twenty records, a separate strict comparison permits only desc for the original four, and only nameVi/desc for the sixteen extension records. All IDs, event, targetId, goal, rewardStones, prerequisite, repeat policy, realm, asset ID and other metadata remain equal to baseline. World catalog and historical asset manifests remain byte-identical.

The existing portrait tests used a whole-file campaign-catalog hash. They now use the bounded semantic comparison above for that one source file, preserving the immutable historical manifests and their original hash assertion against the captured baseline. The storyteller test also includes the approved R5 renderer adaptation from component `e60247c0fd8966e905a69d2161f50f1e63c44ceb`: all two hundred NPC art descriptors and rendered cards must retain their existing golden `f7c2c5f750b4d1e27ee5ce83194d1fe31749c90795a703e39f6b0305ab9bb8fb`. The integration coordinator should retain this same hunk when merging R5/R6.

## Validation

The affected command passed **40/40** tests:

`node --test --test-reporter=tap tests/site-village-story-copy.test.js tests/site-npc-portrait.test.js tests/site-npc-storyteller.test.js tests/master-campaign.test.js tests/site-story-endpoints.test.js tests/site-campaign-receipts.test.js`

The six new tests check all-catalog preservation, exactly twenty compact descriptions, actual NPC/trial targets, both UI panels, read-only rendering, Save V8 reading, the canonical .20 endpoint, exact existing rewards, and duplicate-claim no-op behavior. The completion test uses synthetic progress setup with real claim handlers; it is not a claim that a natural playthrough or browser session was completed. The existing endpoint/migration and campaign-receipt suites pass unchanged.

Syntax checks for the five runtime files and the shared test helper, and `git diff --check`, pass. The component does not alter Save V8, DB3, OPT6, player fields, costs, RNG, balances, engine or handlers. Parent integration runs the combined suite and real browser checks.

## Integration and remaining work

The new runtime module must enter the normal generated runtime inventory and offline cache during release preparation; this component intentionally does not edit release metadata. Runtime rollback is the catalog/UI/module revert as a unit; no save migration or reward rollback is required by this presentation change.

Only these twenty main quests have been authored and checked in this batch. The other **530 quest records are preserved, not certified as authored**. Their content quality, the rest of the twenty master packages and the full R4 backlog remain separate acceptance work. This component does not claim all R17/story content or full project completion.
