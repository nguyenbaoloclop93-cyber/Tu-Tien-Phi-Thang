# Bounded R6 → R5 village story cross-reader probe

**VERIFIED: 22/22 checks passed.** This is pure cross-reader evidence for a synthetic save, not certification that a production rollback has been executed or is safe under every live condition.

| Source | Runtime SHA-256, identical before/after | Modules verified |
|---|---|---:|
| R5, exact runtime anchored to d0176c822187f9b8792f5393ec5346caf7ef4798 | `17c41a839a0856d7101a7509c54dc4e734bb922ca8c81212a0df9ee53c94d039` | 170 |
| Prepared R6 | `f46881d67eb991675c165f90118051dbe05b9af31d160d61ed897067250d3bca` | 172 |

R5's observed HEAD was dea502b298e47fe601821cb9c0508edbd32b9666, a documentation-only QA commit added during probe preparation. Its actual runtime file records were compared to the immutable d0176c8 manifest and matched. R6's observed HEAD was 45a16f158c79749396fd6128a065b59566a68041; the prepared runtime bytes, rather than an assumption that HEAD alone contains the dirty preparation metadata, bind this result. Every manifest file, byte count and hash was checked before and after the probe; all module hashes and manifests remained unchanged.

## Fixture and verified behavior

A synthetic high-stage character with explicit Master combat modifiers went through all **20 existing village main quests** using actual visit, NPC talk, battle/trial, reconciliation and claim handlers. The acceleration and visit setup make this a finite technical fixture; no natural progression or balance claim is made. Each claim awarded exactly its existing catalog reward, totalling **330 linh thạch** in quest rewards, independently of battle loot. Each claim was immediately replayed and proved a complete state no-op.

The fixture includes a real gear UID, actual completed battle receipt, trial records, all four legacy claims, sixteen campaign claims, and canonical proof `master.quest.00.main.20`. Its logs contain the R6 names “Lâm An và lối cũ” and “Khép ký sự Thanh Vân”. R5 reads those historical log strings unchanged even though its own catalog still has the older quest titles.

Both R5 and R6 accepted the raw character, selected the full current character from its envelope, read the pre-ending backup, and accepted raw/envelope import previews in JSON and object forms. Full-object equality proved identity, gear UIDs, currency, claims, proofs, logs, RNG, inventory and all other fields unchanged. Envelope input bytes, including revision, backup and an unknown metadata field, stayed intact. Preview reported Save8 → Save8 with no migration or fallback.

After loading through each reader, all twenty duplicate claims and the repeated actual battle receipt remained complete state no-ops. The gameplay projection of all **550 quest records** is equal between these R5/R6 runtimes. Save V8, DB3, story2, campaign1 and OPT6 remain in force. An IndexedDB access trap recorded **zero accesses**.

## Evidence and limits

- `REPORT.json`: all22 checks, complete before/after runtime records and module hashes, claim reward evidence and fixture hashes.
- `r6-village-current.json`: synthetic current save after canonical .20 claim.
- `r6-village-envelope.json`: current save plus pre-ending backup and envelope metadata.
- `r6-village-before-ending.json`: valid snapshot before the final .20 claim.
- Reproduction script: `../R6_R5_STORY_CROSS_READER_PROBE.mjs`.

No persistent database transaction, production player save, hosting change, service-worker/cache switch or concurrent writer was exercised. importCopy/importSlot were not called: copy intentionally creates a new character identity, while slot import writes storage. This evidence establishes that these R6 quest text/log changes do not by themselves block the tested R5 reader. A production rollback still requires verified deployed target and snapshots, compatible schema/readers, cache and writer coordination, and post-switch verification.
