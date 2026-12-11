# Phi Thăng Đài — 30 existing side stories

This component adds individual Vietnamese names and descriptions to the existing realm 10 side quests. Only `nameVi` and `desc` change. IDs, prerequisites, targets, actors, trial conditions, delivery protections and rewards stay in their existing catalog. The source base is R17 `b9619a908037b8582b1ad622008315c7bd970851`, which already contains 150 authored side records and the canonical combat journals.

## Content and editorial review

The scope is `master.quest.10.side.01` through `.30`, in five existing six-step chains. The descriptions follow Thềm Vấn Đạo, Vườn Thiên Lộ, Mạch Vân Ngọc and Cửu Trụ Đài. Conversation targets are taken from the actual target IDs, independently of each giver. In particular, task 19 speaks with Tề Chứng Đạo in the root Phi Thăng Đài area, task 25 speaks with gardener Thiên Nhu, and task 18 speaks with physician Thiên Tâm rather than its elder giver.

Five deliveries consume one through five **Huyền Tinh (`mat20`)**, for 15 units total. The thirty quest rewards total **1075 stones**. Đọc chiến bia defeats Nhật Dực Chuẩn at Cửu Trụ Đài. Tuần bốn lối defeats Kiếm Tu Vấn Đỉnh at Thềm Vấn Đạo within **75 seconds**. These side tasks do not grant the main ending or open a new realm.

All 30 records were matched against canonical targets before editing. Root independently reviewed IDs 01, 04, 09, 18, 23 and 29 (6/30); the exact review and module hash are preserved. The text contract checks the entire authored payload hash in addition to target/count/location checks, rather than treating nonempty or unique prose as editorial completion.

## Executed verification

| Check | Actual result |
| --- | --- |
| New acceptance with only the wrapper temporarily unwired | 9 PASS / 4 expected missing-integration failures |
| Initial focused candidate | 13/13 PASS |
| Final affected suites | 38/38 PASS, no skips |
| Lint | 404 JavaScript modules / 1266 relative imports PASS |
| Complete before/after field diff | Exactly 30 `c.logs[*].text` changes |
| Browser / Preview / publication | NOT_EXECUTED |

The immutable before fixture was captured on b961 before the presentation module was written. Its full run earns 30 canonical claims, 20 enemy kill receipts and 9 trial battle receipts, retains all 10 prior main ending proofs and does not grant the current ending. After integration the complete result differs only in the 30 claim log titles. **Combat journals, economy, RNG, mission state, receipts, inventory, unknown fields and all remaining values are preserved without journal projection.** The old golden files are untouched.

The new preservation contract checks all 550 quest mechanics, 220 main records, 300 other side records, all 150 earlier authored side records, 200 NPCs/dialogue, 110 trials, 55 areas and 300 enemies. Save V8, DB3, OPT6 and the existing readers/owners are unchanged.

Delivery tests cover insufficient materials, legal lock/bag-star protection, both reservation systems, exact allowed boundaries, unchanged RNG and inert replays. A separate flow claims all 30 through the actual campaign controller and a strict draft-reader model with canonical full-state parity. Renderer tests inspect actual active/history HTML, keep every non-text action/reward/objective byte equal after exact prose projection, render descriptions once and escape hostile strings without save mutation. These are Node tests, not real browser IndexedDB transactions.

## Fixture and integration limits

The fixture provisions stage 40, 100 mat20 and 10000 stones. Earlier chapter progress is supplied for setup and then each prerequisite claim/proof is obtained canonically. All current side objectives use actual handlers. No gear/stat modification, invented objective event or injected combat journal is needed. This verifies bounded contracts rather than natural pacing or endgame balance.

Runtime ownership is the new `altar-side-story-copy.js` module and one narrow `campaign-catalog.js` wrapper. Other regional components may conflict at that shared wrapper; root owns safe composition, strict sibling projections and full combined gates. This baseline already includes the earlier 150 authored side rows, so it must not be normalized wholesale to source 116 or have its existing journal removed. Each sibling text delta needs independent proof before projection.

No existing test/helper/golden, shared browser harness, app, actor, asset, release/cache metadata or schema was changed. Main, Beta, STABLE, live Site, player namespaces and historical backups were untouched. Root still owns release preparation, source-bound browser QA and publication gates.
