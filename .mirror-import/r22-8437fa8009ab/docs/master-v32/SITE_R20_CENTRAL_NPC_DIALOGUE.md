# R20 — 72 existing NPC voices in four central regions

Task: `R20-NPC-FOREST-MOUNTAIN-VALLEY-EMBER-72`.

Base: `f1fc8031bb65d58fd5480cfa0f99ed8b55a018e1`. This component intentionally starts before the four-NPC R19 component so every before-catalog and interaction trace has an independent, frozen source. Root integrates the disjoint dialogue layers later.

## Authored scope

| Region | Existing NPCs | Dialogue strings | Existing landmarks |
|---|---:|---:|---|
| Hắc Phong Lâm | 18 | 36 | Đèo Phong Ngữ, Vườn Dạ Lan, Hầm Thiết Mộc, Đài Lang Ấn |
| Thanh Vân Sơn | 18 | 36 | Bậc Vân Kiều, Vườn Tùng Lộ, Động Đồng Vân, Kiếm Bia |
| Vạn Thú Cốc | 18 | 36 | Bờ Trạch Lộ, Đầm Huyết Liên, Hang Hổ Phách, Trụ Tam Xà |
| Xích Viêm Sơn Mạch | 18 | 36 | Lối Hắc Nham, Vườn Xích Chi, Mạch Lưu Hỏa, Lò Cổ |

Each existing NPC receives two individually written paragraphs. The author read the current role/lore, all 20 main and 30 side quests per region, and the real material, enemy and trial targets. All 144 strings are recorded with source anchors and per-line author review in `evidence/r20-central/EDITORIAL_DOSSIER.json`. Independent editorial review read all 144 strings and verified their frozen-source anchors. After the three temporal corrections described below, the separate receipt records `SCOPED_NO_BLOCKER_FOUND`; author review and duplicate diagnostics are retained as distinct evidence.

The text keeps details that can easily be confused: the Vân Hạc bird and the elder Vân Hạc are separate existing entities; mountain delivery materials are Răng Nanh Thú; valley deliveries use Vảy Hỏa Tích; ember deliveries use Hàn Ngọc Thô. Actual trial opponents and 45/60/75-second conditions are taken from the existing trial catalog. The text adds no reward, objective, numerical balance, gate, recipe, world or mechanic.

Runtime changes are limited to four dialogue modules and their four imports/wrappers in `campaign-catalog.js`. Names, IDs, roles, area bindings, gates, costs, effects, asset bindings and all other NPC fields remain unchanged. Tống An retains his exact existing portrait and metadata.

## Before-state evidence

Before any runtime edit, `capture-r20-central-npc-before.mjs` checked the exact base HEAD, absence of tracked runtime changes and nonignored untracked runtime sources, then captured:

- All 200 complete NPC records and all 550 complete quest records, including 44 original story rows and 506 campaign rows.
- All 110 trials, 55 areas and 300 enemies.
- 72 actual campaign-controller traces with 432 complete current/backup/revision snapshots.

The immutable gzip is 315,221 bytes, SHA-256 `be8933949f8cb4f13eb49424a96ce4d0ff690989450f998be7e07027b980a822`. Its uncompressed payload SHA-256 is `fc9f8d850666f41d93a1041a14ef26705d6b2556eacb7097eb387bef1ee6dd41`. The fixture manifest is also pinned. The capture script refuses to regenerate the golden from changed runtime source and writes with exclusive creation.

Each trace executes wrong-area talk refusal, real district visit, first talk, repeat talk and unknown-NPC refusal through the actual UI controller and `settleSlot`. A synchronous writer model applies the current collection/grade/optimization hooks and strict `readSave` validation. Every snapshot is checked by raw read and envelope import preview. Failed actions preserve the entire envelope; repeated successful talk preserves character state while retaining the ordinary writer revision/backup behavior.

Fixture setup provisions stage and earlier objective counters. Prior chapter receipts are then claimed through the canonical owners. These are synthetic dialogue fixtures, not naturally earned progression or actual IndexedDB/browser runs.

## Scoped validation

Five selected regressions fail before the catalog applies the new modules: the exact catalog assertion and one real guide trace from each region. The original failing result is preserved in structured evidence.

Independent reading found three elder lines that assumed later chapter events, although these NPCs can be visited after the regional `.01` quest. Those three lines now use conditional/future wording. The original dossier hash and exact before/after text are retained in `EDITORIAL_TIMING_CORRECTIONS.json`; no gate or objective changed.

After wiring and the three editorial corrections, the focused group passes 83/83 tests. It verifies all 72 canonical traces against their complete before-state fixtures, exact 144-string scope, 128 untouched NPC records, metadata for all 200 NPCs, full 550-quest equality, immutable pure wrappers, negative tampering, Tống An/199-other-NPC artwork goldens, and direct/UI battle refusal in all four regions. The 36 affected campaign/chapter/receipt/storage/offline tests also pass. The full lint run before these three literal edits checks 448 JavaScript modules and resolves 1,286 relative imports. The final three runtime modules also pass `node --check`; the final 83-test run parses and validates the updated dialogue payload pin.

For trace comparison, only the two exact dialogue paragraphs in each of the two displayed dialogue HTML records are projected to the old text. The projection first requires the exact current text once per paragraph. It removes no character, inventory, log, RNG, mission, receipt, revision, backup or unknown field. Tests prove that unrelated currency and extension-field changes remain visible and fail full-state comparison.

All 59 pre-existing fixture files retain their original bytes. Historical NPC hash helpers, expected hashes and old snapshots are untouched by this component. Their combined R20 adaptation belongs to root after all independently reviewed NPC batches are available. The local component does not claim the full integration suite or full NPC authorship acceptance.

## Handoff and boundaries

Save V8 and DB3 are unchanged; no persisted field is added or migrated. No release metadata, main QA harness, assets, Preview, external branch or production Site is changed by this task. Raw test logs stay outside Git; committed evidence contains source bindings, outcomes and log hashes.

The exact file hashes, final independent editorial receipt, baseline result and commands are listed in `SITE_R20_CENTRAL_NPC_DIALOGUE_QA.json`. Root owns combined integration, actual browser/IndexedDB verification, full CI and release status.
