# R7 · Twenty existing Hắc Phong Lâm main quests receive authored prose

Task: **SITE-R7-FOREST-STORY-01**

Base: `151d6f014425cfae7ebb4cde75c60909df7d54c2`, which includes the completed R6 village prose.

Status: bounded content component implemented and verified; combined QA, browser verification and release remain separate gates.

## Observed source and exact scope

Hắc Phong Lâm (forest, realm1) follows Thanh Vân Thôn. Its first four objectives already name the gió đen trail, poisonous webs, Hắc Hùng Bá Chủ, and stabilizing the body/linh mạch. The sixteen extension records retain generic activity labels plus the region name and have no descriptions. All twenty IDs and handlers already exist, so this batch adds no quests and does not redo their gameplay implementation.

The four original objectives remain unchanged. The sixteen extension titles and all twenty descriptions now follow a forest-specific sequence: claw marks and poisoned paths, the limits of physical endurance, maintaining routes through the dark tùng forest, the return of webs at Hầm Thiết Mộc, reading the signs at Đài Lang Ấn, and the two real trials before closing the chapter. This is authored text for the existing actions, rather than a village-name substitution. Each description uses one or two short sentences, at most 130 Unicode characters; new titles are at most 28 characters.

The prose refers only to current NPCs Tống An, Tống Lan, Tống Tâm, Tống Khôi, Tống Ấn, Tống Thanh, Tống Trận and Tống Hạc, and current places Đèo Phong Ngữ, Vườn Dạ Lan, Hầm Thiết Mộc and Đài Lang Ấn. It names the correct counts of Chu Nhện Gai and Miêu Rừng Vân Mộc where stated. The forest scout trial targets Thiết Vệ Hắc Phong Lâm; the swift trial targets Viêm Sư Hắc Phong Lâm within sixty seconds. Neither uses the village trial enemies.

| Existing ID | Visible title/objective | Unchanged event and target |
|---|---|---|
| `v31.quest.01.01` | Theo dấu vết gió đen | `areaEntered` · Hắc Phong Lâm |
| `v31.quest.01.02` | Phá lưới độc trong rừng | `enemyDefeated` · Chu Nhện Gai |
| `v31.quest.01.03` | Hắc Hùng Bá Chủ chặn đường | `bossDefeated` · Hắc Hùng Bá Chủ |
| `v31.quest.01.04` | Luyện thể để ổn định linh mạch | `storyChoice` · chapter_end |
| `master.quest.01.main.05` | Tống An đọc dấu rừng | `npcTalked` · Tống An |
| `master.quest.01.main.06` | Qua đèo nghe gió đổi | `areaEntered` · Đèo Phong Ngữ |
| `master.quest.01.main.07` | Hương Dạ Lan giữa tùng tối | `npcTalked` · Tống Lan |
| `master.quest.01.main.08` | Bóng mèo lẫn vân gỗ | `enemyDefeated` · Miêu Rừng Vân Mộc |
| `master.quest.01.main.09` | Lời y sư sau tơ độc | `npcTalked` · Tống Tâm |
| `master.quest.01.main.10` | Vân quặng dưới rễ tùng | `areaEntered` · Hầm Thiết Mộc |
| `master.quest.01.main.11` | Tống Khôi và đồ nghề giữ lối | `npcTalked` · Tống Khôi |
| `master.quest.01.main.12` | Tơ độc giăng cửa hầm | `enemyDefeated` · Chu Nhện Gai |
| `master.quest.01.main.13` | Dấu lang trên đài cũ | `areaEntered` · Đài Lang Ấn |
| `master.quest.01.main.14` | Ấn không nhờ sức vay | `npcTalked` · Tống Ấn |
| `master.quest.01.main.15` | Thiết Vệ giữa đường gió | `trialCompleted` · Khai lộ · Hắc Phong Lâm |
| `master.quest.01.main.16` | Chuyến thư qua tán tối | `npcTalked` · Tống Thanh |
| `master.quest.01.main.17` | Giữ nhịp giữa tiếng gió | `npcTalked` · Tống Trận |
| `master.quest.01.main.18` | Một phút trước Viêm Sư | `trialCompleted` · Tiên phong · Hắc Phong Lâm |
| `master.quest.01.main.19` | Tống Hạc xét lời giữ lối | `npcTalked` · Tống Hạc |
| `master.quest.01.main.20` | Khép chặng gió đen | `storyChoice` · chapter_end |

The source has a pre-existing naming inconsistency: enemy ID blackwolfking is displayed as Hắc Hùng Bá Chủ, matching the third objective, but its old description still mentions Lang Vương. This batch follows the canonical displayed name and objective; it neither renames the enemy nor adds another boss.

## Minimal runtime integration

`forest-story-copy.js` supplies frozen presentation records addressed by the exact twenty IDs. `story.js` and `campaign-catalog.js` apply this overlay alongside the existing village overlay. No handler, state schema, claim condition, save reader, balance, RNG, cost, reward or asset mapping changes.

The R6 UI already reads optional desc from the same catalogs, so no UI file is edited. Tests render both panels and completed histories, verify the target and reward remain visible, and assert the complete character is unchanged by rendering. The new module must enter the ordinary generated runtime inventory and offline cache during parent release preparation.

## Exact preservation evidence

A fresh baseline was captured from 151d6f0 before editing. Its outside-scope digest includes the fully authored R6 village text. The prior R6 fixture and both historical NPC manifests remain immutable.

| Contract | Rows | SHA-256 before and after |
|---|---:|---|
| Quest gameplay/nonpresentation projection, excluding only nameVi and desc | 550 | `f6d8d9aef676da126262bcf46d8396e9626cfa1b24eaa95e8ed812906d8a397d` |
| Full records outside forest scope, including all R6 village text | 530 | `4eba8a212e5e6912c42e19130d5fb4223c9cb421e82e1c5a38fa7ff118bcd16a` |
| Full NPC records and dialogue | 200 | `dec6908e2270b5eff7d956775ec6fe8b0e14417ce1f2174ed70e58d92101283e` |
| Full twenty authored village main records | 20 | `3c1ec858c0324c11bc4ffd85db2f271abcd6c6fb74a93a1e82396065dbfbbea3` |

For each selected row, strict comparison permits only desc for the original four and only nameVi/desc for the sixteen extensions. IDs, event/target, goal, reward, prerequisite, .20 ending semantics, asset IDs and every other field are unchanged.

The historical village helper originally locked all 530 records outside village, which includes these twenty forest records. Its narrow adapter first runs the new forest contract against the actual current catalog, proving all 550 mechanics, all 530 records outside forest, the full village text and all NPCs are intact. Only then does it project the exact twenty forest records to their immutable pre-R7 text for the old R6 golden comparison. No digest is replaced and no unknown ID or mechanical change is permitted. The old village test title is updated to describe this explicit approved delta. The portrait/storyteller tests continue through that helper without changing their historical manifests.

## Validation

**46/46 affected tests passed**:

`node --test --test-reporter=tap tests/site-forest-story-copy.test.js tests/site-village-story-copy.test.js tests/site-npc-portrait.test.js tests/site-npc-storyteller.test.js tests/master-campaign.test.js tests/site-story-endpoints.test.js tests/site-campaign-receipts.test.js`

The six new tests cover exact scope and target names/locations/counts, compact distinct writing, the complete catalog golden, unchanged village text, both existing panels, pure rendering, valid Save V8 reads, all twenty actual claim handlers, exact rewards, duplicate no-op behavior, retained village proof, and the forest .20 proof. Progress is set synthetically to isolate the content/claim contract; this does not claim a natural playthrough or browser run. The initial test fixture was corrected to pair stage1 with realmLevel1, as the reader requires, before final validation; no runtime reader change was needed.

Syntax checks for three runtime modules and both contract helpers pass. `git diff --check` passes. Save V8, DB3 and OPT6 remain unchanged. Parent integration owns combined tests, required CI, browser checks and release.

## Rollback and remaining scope

Reverting the forest module and its two import/application changes removes this text without a save migration. The bounded historical test adapter should be reverted with the component. The existing village prose and its UI remain valid.

This batch authors **only these twenty forest main quests**. The other 530 records are preserved; this does not certify them all as authored or close the full R4/master backlog. Across these two bounded writing batches, village and forest receive separate evidence. No main/Beta/STABLE or official Site update is performed by this component.
