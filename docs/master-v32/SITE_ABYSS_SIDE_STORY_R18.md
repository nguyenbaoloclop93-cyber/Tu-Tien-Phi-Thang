# Thiên Uyên — 30 existing side stories

This component gives the existing realm 9 side quests individual Vietnamese names and descriptions. Only `nameVi` and `desc` change. The catalog still owns every ID, prerequisite, objective, target, NPC, reward and delivery protection. The component starts from R17 source `b9619a908037b8582b1ad622008315c7bd970851`; its new before snapshots already include all 150 previously authored side quests and the canonical combat journals.

## Content scope

The thirty IDs are `master.quest.09.side.01` through `.30`, arranged in the five existing six-step chains. Their prose follows the actual Cầu Hư Vân, Vườn Mặc Liên, Mạch Liệt Không and Điện Đoạn Giới routes. Mặc An, Mặc Tâm and Mặc Văn remain the conversation targets selected by the catalog; the NPC shown as giver is not substituted for the target.

The five delivery records consume one through five `mat19`, whose canonical name is **Tàn Phù Thiên Môn**, for 15 units total. The chain pays **995 quest stones**. The trial descriptions name the actual foe and location; the last required trial defeats **Tượng Thần Sứt Mặt at Cầu Hư Vân within 75 seconds**. The Đọc chiến bia objective is Liệt Không Điêu at Điện Đoạn Giới. These tasks do not open a new realm or grant the main chapter ending.

All 30 records were matched against the runtime targets and their rules before editing. Root independently reviewed 6/30 records: IDs 01, 04, 09, 18, 23 and 29. The two requested description refinements use the existing Liệt Không Điêu and Tượng Thần Sứt Mặt background, with objectives and names unchanged; the final review receipt is preserved. The reviewed text hash is enforced by the new contract test; uniqueness or length alone is not treated as editorial acceptance.

## Preservation and actual local QA

The new contract protects all 550 quest mechanics, 220 main records, 300 other side records, all 150 earlier authored side records, 200 NPCs/dialogue, 110 trials, 55 areas and 300 enemies. Existing IDs and Save V8/DB3/OPT6 are unchanged. No existing golden fixture, test helper or gameplay owner was rewritten.

| Check | Actual result |
| --- | --- |
| New acceptance on the temporarily unwired base catalog | 9 PASS  / 4 expected missing-integration failures |
| Initial focused candidate | 13/13 PASS |
| Affected suites before two editorial refinements | 38/38 PASS, no skips |
| Final focused suite after editorial refinement | 13/13 PASS, no skips |
| Lint before description-only refinement | 404 JavaScript modules / 1266 relative imports PASS |
| Full canonical before/after field diff | Exactly 30 `c.logs[*].text` changes |
| Browser / Preview / deployment | NOT_EXECUTED |

Before the catalog wrapper was edited, the fixture completed every current side objective through canonical visits, conversations, battles and trials. It earned 30 claims, 20 enemy kill receipts and 9 trial battle receipts, while retaining all 9 previous main ending proofs. The current main ending was not granted. The same run after the text integration has exactly 30 title-only log changes; **combat journals, RNG, economy, inventory, mission state, receipts, unknown fields and all other data remain equal without journal projection**. The captured before fixture is immutable and is not regenerated to make a test pass.

Five delivery tests cover insufficient stock, valid lock/bag-star protection, Master and OPT reserves, exact combined reserve boundaries, RNG stability and inert repeated claims. A separate controller flow claims all 30 through the real UI controller with a strict draft-reader model and canonical whole-state parity. Active/history renderer tests keep non-text HTML identical after exact prose projection, render descriptions once, escape hostile presentation strings and preserve the character. These Node writer and rendering checks are not actual browser IndexedDB evidence.

## Fixture and integration limits

The fixture provisions stage 40, 100 materials and 10000 stones. Earlier chapter objective progress is supplied for setup, then each prerequisite claim/proof is obtained canonically. The current thirty side objectives are earned by real handlers, without invented progress events, injected combat events, synthetic gear or a custom stat modifier. This verifies contracts, not natural progression or endgame balance.

The runtime change is one new `abyss-side-story-copy.js` module and a narrow wrapper in `campaign-catalog.js`. Other regional branches may need a careful merge at that shared wrapper. Root owns any common test adapter and the full combined suite. This component's baseline is **b961 with prior 150 authored rows**, so a future adapter must not normalize those rows back to 116 or remove its already-present combat journal. Sibling prose deltas require their own exact proof before projection.

Release preparation, cache/manifest regeneration, full combined tests, source-bound browser QA and official Site gates remain with root. This branch has not modified main, Beta, STABLE, live Site, saved player namespaces or historical backups.
