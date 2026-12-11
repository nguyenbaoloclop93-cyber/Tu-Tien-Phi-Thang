# Site R4 R10 recovery — actual browser QA

## Result and exact source

**PASS 123/123 on the first browser run of the new recovery source.** All 115 retained R8 checks and eight new grouped checks passed. Nested scenarios are reported within those groups and are not added again to the top-level count. This is local candidate evidence; it does not assert official Site publication or full-project acceptance.

| Evidence | Observed value |
|---|---|
| Runtime SOURCE_SHA and observed HEAD | `511e9520a653612828849149c8ac1d75f9b44c3f` |
| Release | `0.4.27-site-r4-r10-recovery` |
| Started / finished UTC | `2026-12-11T04:14:41.184Z` / `2026-12-11T04:15:24.101Z` |
| Started / finished UTC+7 | 11 December 2026, 11:14:41 / 11:15:24 |
| Browser | Chromium 156, Linux cloud browser |
| Top-level checks | 123 PASS, 0 FAIL |
| Retained storage/migration helper scenarios | 17 PASS, 0 FAIL |
| Source, runtime and harness stability | Start and end hashes identical |
| Runtime data contract | Save V8, DB3, OPT6 |

The run used a fresh nonlegacy synthetic account scope and a separate top-level browser tab for writer ownership. Existing player namespaces and production saves were not accessed. The dashboard remained on the exact served candidate throughout the run; its source binding covers runtime bytes independently from the Git HEAD label.

The original machine-readable result is [SITE_R4_R10_BROWSER_QA.json](SITE_R4_R10_BROWSER_QA.json). Source observations, full delta details, artifact hashes, prior-report comparisons and limits are in [SITE_R4_R10_BROWSER_QA_OBSERVATION.json](SITE_R4_R10_BROWSER_QA_OBSERVATION.json).

## Historical failure remains separate

The earlier R9 run on `475a853679033a19cd08273302e6623c176a8b37` produced **118 PASS and 2 FAIL**, in the countdown and AUTO-12 groups. Its local source object and original full raw JSON were lost when the environment rolled back. The retained [baseline observation](evidence/environment-recovery/R9_BROWSER_BASELINE_RECOVERED_OBSERVATION.json) records the observed failure names, times, counts and original raw-report hash. It does not pretend to reconstruct the missing original report.

Recovery started from the durable native R8 commit `c9015d03bc3fc14dd35ce61784fc988395070a06`. Source components and the QA delta were restored into new commits with new hashes. All 24 retained R1–R8 report, observation and Markdown files were compared with that durable commit and remain byte-identical.

The [writer-hook diagnostic](evidence/environment-recovery/R9_CANONICAL_WRITER_HOOK_DIAGNOSTIC.json) then reproduced a narrow fixture-control mismatch on the restored R8 code. The real `editSlot` performs collection synchronization before and after its callback. A fresh clock fixture acquired 13 paths, and a canonical manual-claim fixture acquired 15 paths, under `expansion.codex.seen` and the daily/weekly expansion quest state. The earlier in-memory control had omitted those writer hooks. That diagnostic ran in Node against R8; it is not a recovered diff of the unavailable original R9 browser rows.

The approved correction changed QA controls only. The clock fixture now receives an actual no-op `editSlot` before the negative-time baseline is recorded. AUTO-12 is compared with a separate, actually persisted canonical manual claim using the same initial gameplay data. Only synthetic slot identity and the explicit automation/journal scheduler branches are normalized. The entire expansion state remains in equality checks. The new actual-browser run passes those corrected controls, without retroactively changing the historical 118/2 result.

## Crafted companion materials and AUTO-18

The companion fixture creates marked essence through the existing alchemy recipe handlers. It produces two quality-2 essence items with marks 5 and 8. The actual companion controller, executed through `settleSlot` and real IndexedDB, awakens the artifact once for **180 stones and one essence**. The remaining lot retains mark 8, its owner ledger is valid, and RNG and profession XP remain unchanged. Save selection, backup, reload, export/import preview and source archiving remain valid. Repeating the same DB operation ID leaves the complete stored envelope unchanged.

The protection matrix exercises 11 existing companion operations under both lock and star protection, for 22 refusals. Those cases cover pet breakthrough, rarity and gear; puppet unlock, training, tier, rarity and gear; formation upgrade; and artifact refine/awaken. Every refusal preserves the full stored envelope. A crafted favorite is also protected. Separate explicit manual controls keep the existing permission to consume valid quality-4 and quality-5 essence, and the mixed-lot control consumes ungraded material followed by grades 1 and 2 while retaining grades 4 and 5.

AUTO-18 uses the same crafted stock through its actual scheduler. Both online and offline cases pay exactly 180 stones and one essence, preserve the remaining quality-2 mark, update one successful action and save a valid backup. Operation replay makes no write; same/lower-time replay changes no current state; the reached target prevents the next debit. Paused, locked, starred, favorited and rare-only stocks produce no successful action or gameplay debit. Scheduler reason and next-run metadata may legitimately change on a denied attempt; those fields are not mislabeled as gameplay rewards.

## System materials and remaining consumers

The system fixture uses a second real recipe production: four essence items, with two quality-1 and two quality-2 lots. Its quality-1 marks are 3 and 6; quality-2 has two mark-9 items. The actual `systemsControls` path performs root refinement for **18 stones**, removes the lowest mark 3 and leaves three valid items. A second distinct manual tap is a new paid action: it costs **26 stones**, leaves the two quality-2 items and advances purity again. It is not treated as an idempotent retry. The identical DB operation ID and a repeated recipe-claim receipt are separately checked for no additional reward or write.

| System case | Actual result |
|---|---|
| Locked root refinement, marrow cleanse and material-requiring cave upgrade | Rendered control disabled; forged canonical command refused; full envelope unchanged |
| Valid essence star, favorite, grade 4 or grade 5 | Existing explicit manual permission retained; quality and mark ledgers remain valid |
| Ungraded or starred base herb and `mat01` | Existing manual permission retained |
| Cave levels 0, 1 and 2 with `mat01` locked | Currency-only upgrades remain enabled; no material consumed |
| Insufficient root-refinement currency | Control disabled and transaction refused without a write |

The system group's eight manual controls use strict reader-valid catalog data. Base `herb` and `mat01` do not belong to the trade quality/favorite catalog. Their grade-4/grade-5 and `trades.favorite` combinations are explicitly **NOT_APPLICABLE**, because such fabricated ledgers would be invalid saves. Ungraded and `bagStars` cases test their actual supported policy. No reader constraint was relaxed to make a fixture pass.

The remaining expansion group exercises the existing `pet04_truc_thu` companion with `herb04_hoi_xuan`. Ungraded, grade-2, grade-4 and grade-5 feeds each consume two items and two stones, grant the existing five bond and 50 Qi, and leave a valid inventory ledger. Locked, starred, missing-food, missing-second-material and insufficient-currency cases preserve the whole envelope. Mixed favorite stock remains permitted by its manual contract and consumes the ungraded item followed by grade 1, retaining grades 3 and 5. A grade-2 legacy egg is consumed with its quality ledger updated and without a currency debit. Reload, import/preview, backup, unknown fields and operation-receipt behavior remain valid.

The novice group covers required locked herb at the initial gate, required locked `mat01` at level 4, and either required material at level 8. The actual cultivation view disables breakthrough and renders **“Mở khóa nguyên liệu trong Túi đồ”**. Its existing preparation-source controller routes to the bag, without opening an unrelated item source or writing the save. Canonical breakthrough and direct novice spending are both refused with the entire envelope unchanged. Positive level-0→1 and level-8→9 controls consume only their existing requirements, retain manual starred-material permission, and preserve an unrelated lock where present.

These checks use actual rendered controls and canonical controller mutations through real DB transactions. Most fixtures call those controller paths directly; they do not claim a full main-application click journey or natural acquisition timing. The retained boot/create/import/reload tests cover their actual DOM interactions separately.

## Mission countdown, clock warning and AUTO-12

The countdown group renders actual codex markup from saved UTC+7 time. It preserves the raw legacy envelope, accepts a deeply frozen caller and does not read wall-clock time during render. The saved daily boundary shows `00:00:01`, then `23:59:51` after a ten-second canonical advance. The Monday boundary shows one day until daily reset and seven days until weekly reset. Lower-time reconciliation leaves current state unchanged.

Future daily state disables its eight relevant controls while the current weekly controls remain available. Future weekly state disables its six controls while current daily controls remain available. A forged claim in the future bucket is refused with the full envelope unchanged. The current counterpart still grants its existing reward, and arrival at the saved daily period reenables the preserved progress. The UI is checked at 320, 375, 768 and 1366 CSS pixels.

The clock-warning fixture is warmed through the real writer before measurement, then receives a canonical negative-time settlement. It emits the existing warning exactly once during the backward episode, without changing gameplay rewards or timestamps. Full expansion fields remain compared. The actual log view displays the warning at 320 and 375 pixels, and rendering remains read-only.

![Actual clock-warning log at 375 CSS pixels](assets/SITE_R4_R10_CLOCK_WARNING_MOBILE_375.jpg)

AUTO-12 tests four combinations of future and currently claimable daily, weekly, chest and legacy-main progress, online and offline. Each result matches a separately persisted canonical manual claim after only identity and scheduler-field normalization. Future buckets remain untouched. Each successful path has one scheduler action, zero currency debit, a valid backup and an idempotent operation receipt. Two future-only controls grant no reward or success count. The arrival control grants the daily reward once. Actual 7,500ms `settleSlot` cases in both modes grant the existing 140-stone weekly reward once while preserving the future daily state. Same/lower endpoint replay is asserted against current character state; whole-envelope equality is reserved for an operation-ID replay.

## Tống An, assets and cache

The exact forest guide `master.npc.forest.guide` displays `./assets/npc/tong-an-v1.webp` in the actual campaign card. Its intrinsic size is **256×256**, with an 80×80 CSS frame and 78×78 inner image at both 320 and 375 pixels. Its name, guide role and talk action remain visible.

Twelve nested portrait checks pass: exact mapping, separate NPC marker, decode, image readiness, fallback glyph hiding, retained shared role art for another guide, requested-image cache entry, broken-source hiding, compass fallback, no secondary portrait retry, cached redraw, and unchanged character/envelope data. In this run the image was absent from the release cache before this check and present after the requested decode.

![Tống An campaign card at 375 CSS pixels](assets/SITE_R4_R10_TONG_AN_MOBILE_375.jpg)

The fixture explicitly forces eager decode with a bounded wait. Its real cache observations do not certify native viewport-triggered lazy loading. Only three NPCs have exact dedicated portraits; the other 197 retain the existing shared role artwork.

The inherited asset checks still decode **all 377 mapped SVGs**, preserve badges and test broken-source fallback. The candidate PWA has **191 eager entries** and **427 lazy images: 377 SVGs and 50 WebPs**. Identity routes remain excluded from shell caching. The demand-cache and scoped origin-outage checks pass. Every manifest-declared response is hash-checked; this is not an individual image-decode claim for every WebP.

## Retained coverage and exact binding

The suite retains real IndexedDB concurrency, quota abort, migration, backup recovery, future-version fencing, import/export, writer takeover, boot/create/import/reload, offline replay, cultivation and companion time partitions, deployment guards, graded economy and rare AUTO guards, inactive-preset protection, 38-slot Dao configurations, battle loadout guards, owner-equipment vitals, mission boundaries, summon limits and 20-opponent combat. Village and forest narrative checks preserve canonical chapter proofs, rewards and NPC controller behavior. The 16-view responsive matrix covers 320, 375, 768 and 1366 CSS pixels.

The browser fetched and hashed **619 manifest-declared files**. The direct runtime digest covers 620 files because it also includes `release.json`.

| Binding | SHA256 |
|---|---|
| Direct runtime, 620 files | `a5e1059778d8947858b846953437e33b6ef807a165aa7bcb06d06166b1e3f490` |
| Manifest runtime | `82fcded463b3d6b70924b93b56283bfec3c11783c20a320df87ecda39e9e87d4` |
| Executed harness | `eda45aaec7d51fa3cd64c406196043f1a7dbbd178b7f0da32726acc662139b51` |
| Storage helper | `381cd9607ce3e3398d1a0da3aa4391f1bde529746b2751b8ffa4e2eea9c6d986` |
| Raw recovery report | `b6e80c4b293c2c38e7b30044114e97abc9f0977ffda017f9b34e3b2787b5fe73` |

Source observations at `2026-12-11T04:14:41.175Z` and `2026-12-11T04:15:24.309Z` have the same HEAD, runtime digest and both harness hashes. The screenshots are unedited JPEG bytes captured after the completed run and bound to that source and harness in the observation. No runtime or harness edits occurred during execution, and no suite rerun was needed on the recovered candidate.

## Console scope and remaining limits

The error/warn query returned 21 console entries, of which 18 fall inside the recorded execution interval. All 18 originate from browser-extension metadata handling; no non-extension entry was returned in that interval. The empty runner `errors` array records caught test-runner errors. Neither observation claims a global page-error listener.

Responsive checks use same-origin iframe CSS widths rather than physical Android or iOS devices. Safari, Firefox, physical airplane mode, service-worker upgrades between releases and every long-session path remain outside this suite. The offline outage is an intentional server failure limited to the QA prefix. The quota exception is injected, while its IndexedDB transaction and rollback are real.

Provisioned balances, stages and mission progress validate contracts and receipts; they do not establish full natural progression or long-term economy balance. The local candidate is source-bound and verified within this scope. Official Site publication, protected Vercel gameplay, the remaining project backlog and later isolated development batches require their own evidence.
