# R15 core-compatible source handoff

## Result and source

**Node and lint verified; release gates pending.** This component integrates the existing canonical breakthrough receipt and three-step flow into the frozen root R14 source. It retains root audio and the AUTO-02 milli-Qi reserve guard. It is a compatible core source for subsequent R15 integration and a fallback for optional presentation layers; it is not a published build or a certification of production rollback.

- Base: `118c7060524e4315656d3d1faa4189d51efcf03e`.
- Tested code HEAD: `1f69a47e850e0d7784c8b10de50449831033a6fd`.
- Branch: `development/site-core-compatible-r15`.
- Worktree: `/workspace/scratch/1f6a0ee39d00/site-core-compatible-r15`.
- Save V8, DB3, OPT6 and existing IDs remain unchanged. The already implemented optional `dao.breakthroughs.version=1` namespace has a strict reader.

The handoff commit after the tested code HEAD contains only this document and structured evidence. Runtime hashes in the evidence bind the tested bytes independently of that documentary commit.

## Ordered integration

| Original component | Integrated commit | Scope |
| --- | --- | --- |
| `8bf86b03dc0a4fbc22e5395c86d904643d7e6432` | `b09f2e16bdb8f969725d12ad586b42ed5c2222a9` | Canonical receipts, strict reader and prepare/attempt/stabilize flow |
| `b89a090b66c6f735a8fc656a5ca737b4ba467a30` | `2d81eebc736aa161d6cd4a493101fc73f010e9ef` | Prepared-grade and exact-debit verification |
| `5650343371d96c7aa16ef692ebbca5b68e0d9dc1` | `2446467dce055fef836c8a1ce9db490d2781e021` | AUTO selector-6 receipt acceptance and the prepared-grade panel quote |
| `c9ddd1a292299df3ec84a741010dc51e911a6470` | `1f69a47e850e0d7784c8b10de50449831033a6fd` | Narrow historical full-state adapter after verifying the exact additive receipt delta |

All four cherry-picks applied without unresolved conflicts. The app diff removes only the imported direct `breakthrough` action and its old one-button branch; the existing cultivation controller handles the command. The adventure button now says “Chuẩn bị đột phá”. No receipt glow, combat-events layer, story, catalog or art component was imported. Newer parallel tips also contain the prepared-grade quote fix, so that quote must not be reimplemented during later branch reconciliation; their unchanged receipt reader still requires the selector-6 correction.

## Runtime ownership

Exactly nine runtime files differ from frozen root R14:

| File | Purpose |
| --- | --- |
| `dist/app.js` | Remove the old direct action so the cultivation controller owns the route |
| `dist/game/breakthrough-receipts.js` | Optional receipt ledger, quote signatures, prepared request and replay checks |
| `dist/game/engine.js` | Wrap the existing canonical attempt and expose the three-step operations |
| `dist/game/storage.js` | Fence unsupported future receipt versions before fallback |
| `dist/game/validate-dao.js` | Validate the optional receipt namespace |
| `dist/ui/adventure-views.js` | Change the existing action label to preparation |
| `dist/ui/breakthrough-steps.js` | Present preparation, attempt and stabilization controls |
| `dist/ui/cultivate-view.js` | Render the selected prepared-grade quote and the three-step controls |
| `dist/ui/cultivation-actions.js` | Dispatch the three-step UI through the existing writer |

The evidence lists each file’s SHA-256. Audio, the optimization automation owner containing the Qi-reserve guard, release metadata, service worker, entry HTML and the immutable material golden fixture remain byte-identical to the base.

## Verification and the golden adaptation

The first affected run returned **177 PASS / 1 FAIL across 178 cases**. The failure was the historical exact full-state golden: successful novice breakthrough now adds a receipt namespace. That failure was preserved and investigated before applying the original adapter.

Four real-handler outcomes were compared between frozen R14 and the candidate. Plain feeding and legacy egg opening were identical in every field. The first novice breakthrough and the two-material novice breakthrough differed only by the new `/dao/breakthroughs` namespace. The complete additive receipt was checked against the actual quote, owner, ID, serial, revision, time, result, realm transition and exact item debits before that namespace was projected out for the original historical digest. The complete candidate still has to pass the strict reader. The fixture and all original expected hashes remain unchanged.

After that narrow adaptation, the exact code HEAD passed:

| Check | Observed result |
| --- | --- |
| `npm test` | **1,226 / 1,226 PASS**, no failures, cancellations, skipped cases or TODOs |
| Previously affected cases in the full run | **178 / 178 actual PASS names**, none missing; the historical case has an explicit new name describing the additive receipt |
| `npm run lint` | **340 modules** syntax checked; **1,231 relative imports** resolved |
| `git diff BASE HEAD --check` | PASS |

The full run includes the fixed selector-6 cases, prepared grades, canonical receipt replay, automation budgets, offline partitions, historical Beta cultivation parity, root AUTO-02 Qi-reserve behavior, UI and storage coverage. These are Node results for the bound source. No new browser run is claimed for this core-only checkout, and existing parallel-source browser evidence remains labeled with its original source.

Structured records:

- `docs/master-v32/evidence/R15_CORE_COMPATIBLE_SOURCE_QA.json` contains source bindings, ordered commits, runtime hashes, all 178 affected test names, execution results and hashes of the local logs.
- `docs/master-v32/evidence/R15_CORE_MATERIAL_GOLDEN_DELTA.json` preserves the complete four-case comparison before the adapter.
- `docs/master-v32/R15_BREAKTHROUGH_RECEIPT_REVIEW.md` and its evidence retain the original counterexamples, fixed selector bounds and reader limitations.

Raw execution logs remain local, outside Git. The historical failed run is not overwritten or relabeled.

## Compatible fallback and rollback boundary

A fallback for later visual layers must retain the fixed receipt reader/validator, canonical receipt engine owner, compatible three-step controller and rendering, selected prepared-grade quote, and root Qi-reserve guard. Reverting optional decoration, effects, text or assets can preserve these owners. Restoring the legacy one-button renderer while leaving the `break` route as preparation would not preserve a usable flow.

The unpatched parallel `3d6acad` reader rejects the newly valid automatic selector-6 receipt. It must not be used as a lossless reader fallback. An older reader that happens to preserve the unknown namespace does not maintain the new engine’s receipt guarantees. No player envelope, database, backup or progress was reset, restored or rewritten by this integration.

Receipt IDs are monotonic within the current saved history. An explicit old snapshot restoration can rewind revision and serial, so global uniqueness across manual recovery is not claimed. That is a separate boundary from same-request replay protection in the current history.

Before any release of this source, root must prepare the correct manifest and service-worker/cache metadata, build it, complete source-bound browser and deployment gates, and verify the existing Site target. This handoff changes no release target and performs no push or publication. It also does not mark all of R4-01-06/R4-01-07 or the overall backlog complete.
