# R19 — strict integration of four existing NPC dialogues

## Source and scope

Task: `SITE-R19-NPC-INTEGRATION`.

The integration starts at `f1fc8031bb65d58fd5480cfa0f99ed8b55a018e1`. The reviewed dialogue component `9fdffbe1644a4b6a112bcbecd196fe8bac992a23` was cherry-picked without conflict as `8240e2edf9d06e6a60556b18c87ff44048a906bd`. Its two runtime files remain byte-identical to the original component:

- `dist/game/site-master/campaign-catalog.js`: the existing NPC catalog applies the dialogue wrapper.
- `dist/game/site-master/village-npc-dialogue.js`: two reviewed lines each for the existing village guide, herbalist, smith and keeper.

An independent comparison imported the frozen pre-component catalog and the candidate catalog. All 656 tracked runtime files of the pre-component checkout were first compared with Git objects at the base SHA. The resulting catalog difference is exactly eight dialogue string leaves. The 196 other NPC records, every non-dialogue field of all 200 NPCs, and all 550 complete quest records are identical. The independent pre-component NPC catalog also equals the immutable fixture captured from `1ac28e46f4c8b240be152f6d707aeabfe72e4a6f`.

Only these four NPCs receive authored dialogue in this batch. This evidence does not certify the other 196 NPCs as having completed authored dialogue.

## Historical catalog checks

Before the integration adapter, the 30 affected test files produced 238 passing tests and 44 failures. The failures compare the new NPC catalog with historical hashes; they are not save or gameplay failures. The original result is retained in structured evidence with the local raw-log hash.

Twenty-two historical hash consumers now call `beforeVillageNpcDialogue` immediately before hashing NPC records. The helper performs all of the following before returning a historical view:

1. Verifies the immutable independent fixture bytes and the exact reviewed eight-string payload.
2. Verifies all 200 NPC metadata records, all 196 outside-scope records including their dialogues, and the exact complete records of the four scoped NPCs.
3. Verifies all 550 current quest records, all trial/area/enemy catalogs, and catalog counts.
4. Clones the supplied NPC catalog, replaces only the four dialogue arrays, and compares the entire result with the independent historical 200-record fixture.

The helper never changes the live catalog, caller input or historical fixture. It rejects stale or already-normalized inputs, missing/duplicate/reordered NPCs, unreviewed dialogue, metadata changes and unknown fields. Consumers with a supplied `npcs` argument retain that argument; they cannot silently substitute the global catalog and ignore a tampered input.

The direct assertions for Tề Chứng Đạo, Kỷ Vọng and Tống An remain unchanged because those NPCs are outside this dialogue batch. NPC artwork/rendering goldens also remain unchanged. The 59 pre-existing fixture files are verified byte-for-byte against the base commit. No old expected hash, snapshot or canonical state projection is changed.

## Verification

`SITE_R19_NPC_INTEGRATION_QA.json` records the exact commands, counts, source-file hashes and evidence-file hashes. The focused tests cover the new projection boundary, all thirteen parameterized historical consumers, each of the eight reviewed lines, all-550 quest tampering, pure detached output, and the original four canonical visit/talk/claim traces. The affected group covers the historical main/side-story, NPC portrait, enemy portrait, codex and quest-pin consumers.

The original component's canonical trace test remains byte-identical. It compares complete current/backup/revision states and only projects the exact dialogue HTML for presentation comparison; this integration adds no state projection. Synthetic prerequisites in those traces remain explicitly synthetic.

This is a local source and Node verification result. It does not claim a new actual IndexedDB/browser run, full integration CI success, or a deployment. Root owns the combined R19 gates and release decision.

## Preservation and continuation

Save V8, DB3, all IDs, costs, rewards, RNG, quest targets, gates and once-only claim behavior are unchanged. The integration commit contains only test adapters, focused regression tests and structured evidence/documentation. No release metadata, service-worker cache version, root QA harness, remote branch or production Site is changed by this task.

The dialogue component and the historical-check integration are separate commits and must be applied in order. Historical fixtures and manifests should remain immutable in future batches; any later dialogue delta needs its own exact reviewed scope and independent comparison before extending the projection.
