# R20 NPC dialogue union

Task: `R20-NPC-UNION`. Frozen R19 source: `3e2439111e1a1b553eff0924642a6793af61d1c9`.

This component integrates four independently authored and reviewed batches. Runtime changes are the original eleven dialogue modules and the union of their imports/maps in `campaign-catalog.js`. The earlier R19 four-NPC layer and every quest wrapper remain intact. No module text is rewritten during integration.

| Batch | Original component | Existing NPCs | Dialogue strings |
|---|---|---:|---:|
| Village community | `50a5526e48ec8bef558827e18e1416fa8dc652a6` | 14 | 28 |
| Forest, mountain, valley, ember | `7c24b7c47318b5da7948999d70fb75cbb907e557` | 72 | 144 |
| Glacier, shadow, sea | `b4ac82136ed4a233cc90d82fa897b01e8729b37f` | 54 | 108 |
| Battlefield, abyss, altar | `b195ea9878d19fb614acbab91d749aa9a0fefb2b` | 54 | 108 |
| **R20 addition** | **Four disjoint scopes** | **194** | **388** |

The four R19 NPCs and the two special NPCs are unchanged by R20. Every field other than the 388 reviewed dialogue strings remains identical across the complete catalog of 200 NPCs. All 550 complete quests, 55 areas, 300 enemies and 110 trials remain identical. Save V8, DB3, canonical actions, rewards, costs, unlocks and state schemas are unchanged.

## Independent before-state and approved payloads

Before the four cherry-picks, `capture-r20-npc-union-before.mjs` read the clean frozen R19 checkout and captured full catalogs. It checks exact HEAD, tracked runtime changes and nonignored untracked runtime sources at both ends and uses exclusive file creation. The fixture cannot be regenerated after dialogue integration.

The full before-data gzip is 95,267 bytes, SHA-256 `15b674f6970da015aea600ae175255cb94ea868b6451621334818d6cb0e06c46`. Its uncompressed payload SHA-256 is `a3d5bbf2de83342eb56cb44a5ba7ce52bc8408548f632ad8f91a886436b27d47`.

The separate approved fixture contains each component's exact after-text, IDs, payload pin and byte bindings to the original eleven runtime modules. It is derived only after comparing those modules byte-for-byte with their original component commits. Its SHA-256 is `9ce34d5db00e47d610a2a3894819113cb33da9100b35028e6771b6559c07b319`.

An independent reviewer also assembled the final NPC catalog directly from the frozen original catalog and five approved dialogue layers, without using the union helper. The observed hashes match:

| Catalog | SHA-256 |
|---|---|
| Original catalog before R19 | `630de20025236b701fba79f555793e11dc6de6fb45d804432bfd3cbbf270b33f` |
| Frozen R19, four NPCs authored | `d4f0686786636c84224c09e657459b4f013c1c31ff1867c337323f39ccb7694a` |
| Full R20 union | `477fdce5097ef76e42eca4d1063f3728dff54f222c9cdd790c1de9000f3cb51f` |

## Strict historical views

Every projection first verifies the entire current union, including all reviewed strings, ordered IDs, full metadata, unknown fields and all supplied world/quest catalogs. Old, partially reverted and already-projected catalogs are refused as current evidence. Group selection requires one of four explicit string keys.

The R19 path projects the 194 new dialogue arrays to the frozen R19 view, then executes the original four-NPC proof and eight-string projection. This preserves the existing historical expected hashes. The four R20 component paths restore all approved siblings and the earlier R19 four to the original `f1fc` view while keeping that component's exact authored strings. No arbitrary region or caller-supplied keep set is allowed.

The foundation reads the pinned historical fixture directly; it does not import the R19 or component contracts. Those contracts depend on the foundation, so the new dependency graph has no cycle.

Direct assertions also use validated views where required: the R19 exact-eight-leaf comparison, Tống An's historical full-record assertion, central72's exact144-leaf count, and north54's changed-ID count. Their expected values and original manifests remain unchanged. The two special NPC direct assertions remain unchanged.

No character-state projection changes. Existing canonical traces still compare complete characters, backups, revisions, RNG, inventory, progress, receipts, journals and unknown fields. Only their already reviewed HTML dialogue projections remain in use.

## Verification and review

Before adaptation, seven selected historical consumers fail on the approved new text. Their first result is retained separately. This is the demonstrated integration gap, not a gameplay failure.

The first dedicated guard run has 21 passing and two failing cases. It exposed string coercion of an array used as a group key and acceptance of changed prototypes by the local `deepStrictEqual` behavior. The helper now requires a string group key and verifies plain object/array prototypes throughout caller catalog trees before any clone. The two targeted cases pass, followed by all 23 dedicated cases. A quest hash precheck avoids constructing a large failure diff; the full deep comparison remains mandatory after a matching hash.

The dedicated cases cover every one of the 388 new dialogue strings, all six retained NPCs, unknown fields, IDs/order/duplicates, metadata, stale and partially projected input, supplied quest/world arguments, direct consumers and the acyclic helper graph. Source review and fixture preservation are independently recorded. All 71 fixture files that existed after the four cherry-picks, including all 62 files from frozen R19, retain their original bytes.

The complete affected integration run passes **413/413 tests** across35 files. Together with23 dedicated cases, this is436 distinct passing cases, with no failures or skips. The targeted2 are already included in23. The result is recorded in `SITE_R20_NPC_UNION_QA.json`. It includes all R19 focused and historical consumer files and all four R20 component test files. Concurrency is bounded for their full-state fixtures; no tests are filtered or skipped in that affected run. Raw TAP stays outside Git; structured outcomes and hashes are retained.

Independent review receipt: `evidence/r20-npc-union/R20_NPC_UNION_INDEPENDENT_REVIEW.json`, SHA-256 `69bba600416c95b53c8f469bc74e5aa31a494a0b20b0db141762e9d81ec950e1`. Its scope is source, data and test review. The reviewer did not rerun the author's tests or execute browser/IndexedDB tests.

## Integration boundaries

The four component cherry-picks and the separate union guard commit are handed to root in order. Root owns the final R20 full test/lint/build/Worker gates, cache/release metadata and actual browser verification. This task does not modify release metadata, the main QA harness, protected branches, Preview or the live Site. It does not claim release success or natural progression from synthetic canonical fixtures.
