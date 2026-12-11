# R15 · review and bounded corrections for the parallel breakthrough owner

**Reviewed tip:** `3d6acadec1ccdb794aae5a289b6fc5d88e7d38c7` (`development/resume-master-r14`).

**Status:** two reproduced regressions are corrected and Node-verified in this component. The existing receipt owner is reused. No replacement foundation, new namespace, schema version, economic formula, audio or narrative content is introduced. Integration and browser verification of the corrected candidate remain pending.

## Reproduced regressions

### Existing AUTO selector 6 was refused by the new receipt wrapper

The existing AUTO-02 catalog and strict optimization reader allow `minGrade: 6`. This is a minimum-selection threshold that excludes all actual pill grades, which remain 1–5. A minor or novice gate that does not require a pill may still execute. An optional-pill gate may execute without its optional pill, while a required-pill gate remains unavailable.

With a valid stage 13 / level 1 save, both the earlier source and the parallel branch report the minor gate ready. The earlier source performs the real action. On the parallel branch, `beginBreakthroughReceipt` refuses the selector because its new bound is 1–5; AUTO executes zero actions while preview still says ready.

The correction permits selector 6 only in an unprepared canonical attempt and its corresponding receipt. Manual preparation remains 1–5, and `spent.inputs.grade` remains 1–5. There is no sixth quality, additional item or changed cost. The existing canonical owner still decides whether a pill is required and which actual lot to debit.

### The attempt panel displayed a different quote from its prepared action

A valid prepared grade-5 gate with both grade-1 and grade-5 pills reloads correctly and consumes the grade-5 pill. However, `cultivate-view.js` calculated the main panel with the default grade 1. The panel displayed **85%** while the prepared action's actual chance was **95%**. `breakthroughSteps` calculated the right phase but told the player to check the incorrect quote above it.

The full cultivation panel now derives its quote from `prepared.minGrade` when a preparation exists. A missing preparation still uses the established default. Both grade-3 and grade-5 fixtures verify the rendered chance, pure rendering, the actual attempt and the exact consumed grade after reload.

The first counterexample evidence is retained unchanged in `evidence/R15_RECEIPT_REVIEW_COUNTEREXAMPLES.json`.

## Producer and commit invariant review

The parallel owner uses validated optional `dao.breakthroughs` state rather than a transient event bus. Consequently, the existing `structuredClone` budget transaction and strict IndexedDB writer carry or discard its receipts with the exact gameplay draft. A new WeakMap collector is unnecessary.

| Invariant group | Evidence and conclusion |
| --- | --- |
| Capture lifecycle and no premature publication | Canonical `recordedBreakthrough` records its actual result into the same draft. No engine event is dispatched. The app observes its character only after `settleSlot`/`editSlot` resolves. |
| Rejected budget draft | New independent tests execute a genuine successful breakthrough, then reject that draft for excess cost or strict-reader failure. The complete parent state, including receipt absence, remains unchanged. |
| Multiple attempts in one slice | A real 15-second AUTO advance produces four distinct owner IDs. Uneven partitions preserve the complete state and exact receipts; only offline summary logs describing different windows are excluded. |
| Database abort and duplicate command | Existing source-bound browser evidence on `31bbdcd9f9bb58edbd061fbae5a21cac47c2fcc8` covers late quota failure after the handler, whole-envelope rollback, operation receipt retry, duplicate callback suppression and writer takeover. Relevant runtime bytes are identical at the reviewed tip. This evidence was inspected, not newly run. |
| Import and future version | Existing browser evidence and new Node checks cover pure import, distinct imported owner identity, refusal to replay an old-owner request, preserved unknown fields, and version-2 refusal without selecting a valid older backup. |
| Offline interruption | A new test uses real `settleSlot` with a strict memory writer, interrupts after the committed five-minute slice, resumes and compares every saved field and receipt against uninterrupted settlement. Repeating the endpoint changes nothing. This is not a new IndexedDB test. |
| Preparation, attempt and stabilization | Existing 19 tests cover real success/failure, precise input lots, stale quote/owner/revision, repeated request after reload/stabilization, bounded history and rejected evicted IDs. Stabilization does not call the economic handler again. |
| Presentation | The existing bounded observer reads owned successful receipts and resets on import/selection/recovery/offline reports. It does not derive success from a log or a level difference. The existing browser report covers actual DOM/CSS and suppressed/replayed effects. |

The receipt revision and serial identify attempts within the **current saved history**. An explicit restoration of an earlier full snapshot also restores its counters and prepared command. A pure restore probe can therefore reproduce the same `(ownerId, break/1)` again. The final realm and resources equal the original attempt's result; no cumulative reward duplication was demonstrated. The app resets the observer on recovered results. Do not describe this design as globally unique across explicit snapshot restoration. No new global receipt store or recovery migration is introduced here.

## Verification and evidence boundary

- The existing receipt file passed **19/19** tests on the unchanged parallel tip before edits.
- The new final ten-case test file passed **3** and failed **7** on that unchanged runtime. The seven failures cover the two demonstrated regressions; the three passing cases validate draft rejection, multiple AUTO attempts and interrupted settlement.
- After the corrections, the combined focused set passed **29/29**. The affected set passed **173/173**, including the frozen Beta cultivation oracle, canonical AUTO behavior, materials, cultivation UI/data, effect observer and offline settlement.
- No historical golden was rewritten. Raw TAP remains local; exact hashes and named cases are in `evidence/R15_BREAKTHROUGH_RECEIPT_REVIEW_QA.json`.
- The parallel branch's five receipt/browser groups report PASS at source `31bbdcd9f9bb58edbd061fbae5a21cac47c2fcc8`; its raw report hash and helper hash were checked. No new browser run is claimed for the selector/quote corrections.

## Selective integration order

Reuse these original commits, without importing the parallel branch's unrelated audio, narrative or release metadata:

1. `8bf86b03dc0a4fbc22e5395c86d904643d7e6432` — canonical owner and three-step controls.
2. `b89a090b66c6f735a8fc656a5ca737b4ba467a30` — prepared-grade and exact-debit coverage.
3. This correction component — selector compatibility and the full prepared quote.
4. If its separate visual review is accepted, `c917b7528fbb10c3f6bcdc15ecbd97be9feaf3ac` — bounded receipt-driven glow. It depends on the reviewed `skillFxBudget`/skill-effects presentation owner; reconcile its app/index hooks with the target branch.

Also retain the independently verified AUTO-02 Qi-reserve fix from `bef13abaa7df079d7a3dc36e32905eced2f149f9` or its integrated equivalent. It fixes a different selector guard and is not present in the parallel receipt component.

## Compatible rollback boundary

The unpatched `3d6acad` receipt reader rejects an automatic selector-6 receipt and can then select its older backup. A direct code downgrade to that reader is **not** a lossless rollback. The older pre-namespace `6b29c76` reader preserves the unknown namespace, but its engine does not maintain its receipt guarantees. Neither fact justifies rewriting or resetting a player's envelope.

The minimum safe rollback keeps the corrected receipt reader/validator, canonical engine owner, compatible command controller and three-step route, the selected-grade quote, and the Qi-reserve guard. Decorative effects, text, styling or assets can be reverted while those contracts remain. Replacing only the three-step renderer with the old one-button view would leave a prepare-only control, so a presentation rollback must retain its working attempt/stabilize controls. Disabling the optional glow is independent of the gameplay owner.

Before a release rollback, validate the actual saved namespace with the retained reader, preserve the complete current/backup envelope, and use the ordinary release/cache process. An explicitly selected historical snapshot remains a separate user recovery action, not an automatic fix for code incompatibility. The concrete reader and restoration probes are preserved in `evidence/R15_RECEIPT_READER_BOUNDARIES.json`.
