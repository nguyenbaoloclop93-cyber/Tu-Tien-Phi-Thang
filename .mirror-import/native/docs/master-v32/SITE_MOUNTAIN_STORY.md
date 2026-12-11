# Thanh Vân Nhập Đạo: existing twenty-quest chapter

Task `SITE-R13-MOUNTAIN-STORY-01`, base `639bf1bb33b389aabd010ee3496f1664efd57bc2`.

Twenty existing main quests in Thanh Vân Sơn receive authored descriptions. The sixteen generated extension titles are replaced with chapter-specific titles; the four legacy objective labels remain exact. The chapter follows the request for transmission, the exposed spiritual vein, study of root inscriptions and practical work along the mountain paths. Names and destinations are taken from the real catalogs: Vân An at Bậc Vân Kiều, Vân Lan and Vân Tâm at Vườn Tùng Lộ, Vân Khôi at Động Đồng Vân, and Vân Ấn, Vân Trận and the elder Vân Hạc at Kiếm Bia. The crane enemy Vân Hạc is explicitly distinguished from the elder.

This is an integrated presentation delta on existing quest IDs. It does not recreate R17, add quests to inflate counts, grant a new item, change root mechanics or open a new realm. The existing runtime still owns objectives, battle targets, gates, rewards, trial conditions and completion. The `.04` quest remains an intermediate milestone; the chapter ends at `master.quest.02.main.20`.

## Validation

All 550 quest mechanical records retain their pre-change hash. All 530 records outside the twenty mountain main quests remain completely identical, including the forty previously authored village and forest main quests. All 200 NPC records and dialogues remain identical. There are still 220 main quests and 330 side quests. Each new description has 110–132 characters, and each new title has at most 25 characters.

The six new tests first reproduce five failures while the text is absent from the catalogs. After integration, 30 focused tests and all 70 affected tests pass. Actual story/campaign renderers preserve the strict-reader-valid character. Actual claim handlers grant exactly 508 stones across the twenty chapter quests, retain earlier chapter proofs and refuse repeated rewards. NPC, target, count and the existing one-minute Tiên phong condition are checked against their owners. Lint passes for 307 JavaScript modules and 1,185 relative imports.

Older village, forest and pin baselines remain immutable. Their tests verify this complete bounded mountain delta before projecting only its original rows for historical comparisons. They do not skip outside-scope fields or replace historical expected hashes.

The test characters have synthetic prior progress. Browser layout, real IndexedDB writes and naturally earned chapter progression are separate acceptance questions; no browser or long-term balance pass is claimed here. Forty earlier authored main texts plus this twenty are sixty; editorial acceptance of the remaining 490 quest texts is not claimed.

## Ownership

The only runtime changes are the new text module and its two catalog imports. No NPC dialogue, image, save schema, cost or gameplay owner changes. Development rollback can remove this isolated text component while preserving every saved quest ID and receipt. No production change or rollback has occurred.
