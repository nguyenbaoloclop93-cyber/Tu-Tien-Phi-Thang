# R14 lane evidence map

**Snapshot:** checkpoint `3d6acadec1ccdb794aae5a289b6fc5d88e7d38c7`; verified R14 runtime `31bbdcd9f9bb58edbd061fbae5a21cac47c2fcc8`. The follow-up quote fix `9053a4e13226ed223b3d895e690bc6f65b1ec9a6` has targeted Node verification; its added browser assertions are pending in this snapshot.

This document is an independent source and evidence overlay. The root checkpoint remains the execution authority. All 12 lanes remain **IN_PROGRESS**; the semantic review of 400 records is not 400 completed implementations. This map changes no runtime, save, release version or shared checkpoint.

## Verified release evidence

| Scope | Exact source | Evidence | Limits |
| --- | --- | --- | --- |
| R13 | `2c8a455dda7c9c590705b5efe3faf4eecd0487d6` | 1,177 Node; 8,380 generated Worker; 132 real browser; trusted UI audio; six synthetic stress cases | Historical source-bound evidence. CPU and retained-heap comparison remain unavailable. |
| R14 | `31bbdcd9f9bb58edbd061fbae5a21cac47c2fcc8` | 1,205 Node; 8,432 generated Worker; 137 real browser; trusted UI audio | Reports committed at `3d6acad`. Fixtures provision resources and gates. Browser is Chromium; CSS widths are not physical mobile devices. |
| R14.1 quote patch | `9053a4e13226ed223b3d895e690bc6f65b1ec9a6` | 35 targeted Node checks; syntax for 3 changed JS files; diff check | Upper DOM quote assertions were added to the existing group, keeping 137 groups. New browser run is pending. |

The original 137 R14 groups passed, but they did not assert the upper quote rows for saved preparation at minGrade 3/5. The independent audit reproduced that omission and added regression coverage. A passing report remains bounded by its actual assertions. See `r14Node`, `r14Worker`, `r14Browser`, `r14Audio`, and the quote source entries in the source index.

## The 12 lanes and dependencies

Names, ownership, dependencies and acceptance are copied from the committed checkpoint. The dependency cycles L04/L11, L05/L06 and L09/L10 are preserved as coordination constraints; they are not replaced with an invented completion order.

| Lane | Scope | Dependencies | State |
| --- | --- | --- | --- |
| TTPT-L01 | Core Engine | None | IN_PROGRESS |
| TTPT-L02 | Tu luyện và tiến trình | TTPT-L01 | IN_PROGRESS |
| TTPT-L03 | Chiến đấu | TTPT-L01, TTPT-L04 | IN_PROGRESS |
| TTPT-L04 | Cốt truyện và thế giới | TTPT-L11 | IN_PROGRESS |
| TTPT-L05 | Đan đạo và chế tạo | TTPT-L06, TTPT-L08 | IN_PROGRESS |
| TTPT-L06 | Vật phẩm và kinh tế | TTPT-L05 | IN_PROGRESS |
| TTPT-L07 | Linh thú và khôi lỗi | TTPT-L08, TTPT-L11 | IN_PROGRESS |
| TTPT-L08 | Automation và Offline | TTPT-L01, TTPT-L06, TTPT-L11 | IN_PROGRESS |
| TTPT-L09 | Asset Pack | TTPT-L10 | IN_PROGRESS |
| TTPT-L10 | UI/UX | TTPT-L09 | IN_PROGRESS |
| TTPT-L11 | Save, DB3, PWA | TTPT-L04 | IN_PROGRESS |
| TTPT-L12 | QA, CI/CD và phát hành | TTPT-L01, TTPT-L02, TTPT-L03, TTPT-L04, TTPT-L05, TTPT-L06, TTPT-L07, TTPT-L08, TTPT-L09, TTPT-L10, TTPT-L11 | IN_PROGRESS |

### TTPT-L01 — Core Engine

**Existing acceptance:** Maintain real event/skill handlers and deterministic state transitions.

**Ownership:** `dist/game/combat.js`, `dist/game/pham-gioi/cultivation-records.js`, `dist/game/site-master/skill-contract.js`.

**Scoped evidence:**

- R14 adds one canonical breakthrough receipt wrapper around the original payment, RNG and realm-grant owner.
- Actual IndexedDB checks exercised late commit rollback, receipt retry, stale writer refusal and replay without a second payment or RNG draw.

**Remaining acceptance:**

- These scoped receipt contracts do not certify every Core Engine semantic record or all 400 features.
- R14.1 changes only quote presentation; its new browser assertions require a report bound to the new source.

Evidence IDs: `r14Receipts`, `r14Node`, `r14Browser`.

### TTPT-L02 — Tu luyện và tiến trình

**Existing acceptance:** Preserve Beta cultivation oracle and validated acquisition rules.

**Ownership:** `dist/game/dao-play.js`, `dist/game/site-master/stat-runtime.js`.

**Scoped evidence:**

- R4-01-07 prepare, attempt and result acknowledgment work through canonical engine actions and real UI controllers for novice, minor and gate success/failure cases.
- Known receipt version 1 preserves Save V8 and existing Beta breakthrough behavior.

**Remaining acceptance:**

- R14.1 fixes the reproduced prepared-grade quote display mismatch; source 9053a4e has 35 targeted Node checks but its added DOM assertions were not yet run at this audit snapshot.
- Result acknowledgment does not implement or certify the separately policy-blocked R4-01-09 stabilization mechanics.
- Natural acquisition, full progression and broader balance acceptance remain separate.

Evidence IDs: `r14Receipts`, `r14Node`, `r14Browser`.

### TTPT-L03 — Chiến đấu

**Existing acceptance:** 20-hostile cap, affordability/payment equality, preserved old battles and no duplicate settlement.

**Ownership:** `dist/game/combat.js`, `dist/game/site-master/battle-unlocks.js`, `dist/game/site-master/skill-combat.js`.

**Scoped evidence:**

- Existing cap of 20 hostiles, AoE and once-only settlement remain exercised by regression.
- R13 six synthetic stress cases (1/10/20 hostiles, 30/60 seconds) have source-bound timing and zero cap breaches. The R13 skill FX observer has quality/balanced/economy budgets 32/16/0.

**Remaining acceptance:**

- R13 timing is historical evidence for its frozen source, not a fresh performance measurement of later candidates.
- Process CPU and matched retained-heap baseline comparison are not established.
- Canonical combat event/audio work is owned by the separate R15 batch and is not claimed complete here.

Evidence IDs: `r13Browser`, `r13Stress`, `r14Browser`.

### TTPT-L04 — Cốt truyện và thế giới

**Existing acceptance:** 220 main handlers; new .20 endpoints; keep old earned rights and all IDs/receipts.

**Ownership:** `dist/game/missions.js`, `dist/game/site-master/campaign.js`, `dist/game/site-master/chapter-policy.js`, `dist/game/site-master/story.js`.

**Scoped evidence:**

- All 220 existing main quests have authored narrative; the later eight chapters preserve the first 60 authored texts.
- The narrative batches preserve all 550 quest mechanics and all 200 NPC records. Canonical reward paths for the eight later chapters persist through real IndexedDB.
- The .20 main endpoints are current. Browser mobile narrative checks sample each later chapter main05 first-NPC card at CSS widths 320/375.

**Remaining acceptance:**

- The 330 side quests are not certified as independently authored by the 220-main narrative work.
- Provisioned reward fixtures do not prove natural progression through all 220 main quests, long-term economy or every narrative card at every viewport.
- No Tiên Giới unlock or new branching/reward policy is inferred from the authored prose.

Evidence IDs: `storyManifest`, `storyAltarQA`, `r13Browser`, `r14Browser`.

### TTPT-L05 — Đan đạo và chế tạo

**Existing acceptance:** AUTO cannot debit favorite or q4/q5 lots; manual actions retain explicit behavior.

**Ownership:** `dist/game/trades/time.js`.

**Scoped evidence:**

- Canonical crafted-lot debit, reserves and quality/lock protections from R11/R12 remain exercised by real IndexedDB regression.
- Manual permissions are preserved; automatic protection of favorite and q4/q5 materials remains bounded by each existing owner.

**Remaining acceptance:**

- Passing the selected material and reserve paths does not certify every alchemy/recipe policy or whole economy balance.
- Do not redo historical material-debit defects without a current reproducible failure.

Evidence IDs: `materialDebitsQA`, `r14Browser`, `r14Node`.

### TTPT-L06 — Vật phẩm và kinh tế

**Existing acceptance:** Keep1257item IDs,992GEAR,38slots, balances and quantity guards.

**Ownership:** `dist/game/bag.js`, `dist/game/equipment.js`, `dist/game/items.js`, `dist/game/site-master/owner-equipment.js`.

**Scoped evidence:**

- The checkpoint preserves 1,257 item IDs, 992 gear templates and 38 equipment slots.
- Real DB regression covers canonical grade/mark lots, quantity guards, protected debits and receipt observations.

**Remaining acceptance:**

- No new economic formula or item ID is authorized by this evidence overlay.
- Long-term acquisition and economy acceptance remain open; aggregate test counts are not a substitute.

Evidence IDs: `checkpoint`, `itemAssetsQA`, `materialDebitsQA`, `r14Browser`.

### TTPT-L07 — Linh thú và khôi lỗi

**Existing acceptance:** Equal energy for equal elapsed time across frame partitions, reload and ledger modes.

**Ownership:** `dist/game/companions.js`, `dist/game/pham-gioi/companion-ledger.js`.

**Scoped evidence:**

- Puppet energy and pet Qi parity across whole, split and offline elapsed time are exercised in real IndexedDB.
- Companion material controls, expanded feeding and legacy egg consumption retain valid crafted lots; battle restrictions abort writes.

**Remaining acceptance:**

- Puppet production assignment remains blocked by missing assignment/unlock, rate/resource and lifecycle policy (R4-09-16).
- Existing energy and feeding parity does not establish that missing production feature.

Evidence IDs: `r14Browser`, `r14Node`, `materialDebitsQA`.

### TTPT-L08 — Automation và Offline

**Existing acceptance:** Replay does not grant progress/rewards and offline partitions retain deterministic results.

**Ownership:** `dist/game/settle.js`, `dist/game/site-master/campaign.js`.

**Scoped evidence:**

- Canonical automatic attempts at one timestamp receive distinct receipt IDs. Whole and split advance fixtures compare the full save after normalizing only fixture owner identity.
- Real DB stale manual preparations, transaction retries and offline settlement do not repeat payment or rewards. Existing UTC+7 cycles, AUTO budgets and writer ownership remain in the regression scope.

**Remaining acceptance:**

- Prepared fixtures and offline interval tests do not prove every automation interaction over natural long-term play.
- Do not infer audio or glow replay during offline recovery; effects observe the current committed result only.

Evidence IDs: `r14Receipts`, `r14Browser`, `r14Node`.

### TTPT-L09 — Asset Pack

**Existing acceptance:** 377original SVG hashes/FKs, fallback, old44WebP unchanged, on-demandcache.

**Ownership:** `dist/assets/items/`, `dist/ui/item-asset-map.js`, `dist/ui/master-art.js`.

**Scoped evidence:**

- The original 377 SVG item assets are integrated with source hashes/FKs and fallback; checkpoint source ZIP SHA256 is 7c426dd4f48d5acd1850bccff06a199ccf9ad6feef64d256e9d48873dce195e0.
- The old 44 WebP set remains preserved and six subsequent portraits bring the current checkpoint total to 50 WebP.
- R4-19-16 observes new committed breakthrough success with a maximum of one glow; actual DOM scenarios cover quality/balanced and disabled/suppressed modes.

**Remaining acceptance:**

- No icon regeneration or R17 rewrite is needed for the already integrated 377 SVG assets.
- This evidence does not certify all requested visual/audio assets, acoustic quality or R15 combat audio.

Evidence IDs: `checkpoint`, `itemAssetsQA`, `r14FX`, `r14Browser`.

### TTPT-L10 — UI/UX

**Existing acceptance:** Boot/import/reload, mobile320/375 and widerlayouts, artworkfallback and no state mutations fromviews.

**Ownership:** `dist/app.js`, `dist/master-assets.css`, `dist/ui/`, `dist/ui/codex-views.js`.

**Scoped evidence:**

- R14 has 137 source-bound browser groups, including three-step controls at CSS widths 320/375 and bounded, replay-safe glow.
- Trusted browser clicks exercise the opt-in UI WebAudio API and stored preferences; acoustic output was not measured.

**Remaining acceptance:**

- Prepared minGrade 3/5 exposed a quote-display omission despite the original 137 passing groups. The added same-group DOM assertions are pending on R14.1.
- Responsive iframe widths do not certify physical Android/iOS devices or all application routes.
- The isolated view/controller tests are not a natural full-app click journey.

Evidence IDs: `r14Browser`, `r14Audio`, `r14FX`.

### TTPT-L11 — Save, DB3, PWA

**Existing acceptance:** Save8/DB3/OPT6 retained; archive raw envelope atomically forstory1→2; future fences; no reset.

**Ownership:** `dist/game/site-master/chapter-policy.js`, `dist/game/storage.js`, `dist/sw.js`.

**Scoped evidence:**

- Save V8, IndexedDB 3 and OPT6 remain unchanged. Optional dao.breakthroughs version 1 has strict bounds and monotonic identities.
- Actual DB future-primary refusal does not fall back to an older backup; unknown receipt/import fields remain preserved, and injected late quota failure rolls back both character and receipt stores.
- R14 generated Worker report contains 8,432 local checks. Browser PWA checks have their documented synthetic failure boundary.

**Remaining acceptance:**

- Generated Worker checks do not verify live identity providers or deployment.
- Physical airplane mode, cross-release service-worker upgrade, Safari and Firefox are not established by the Chromium dashboard.
- No production player data was accessed or rewritten by this audit.

Evidence IDs: `checkpoint`, `r14Receipts`, `r14Browser`, `r14Worker`.

### TTPT-L12 — QA, CI/CD và phát hành

**Existing acceptance:** Exact source/hash/mandatorytests/browser/target permissions and compatible rollback beforepublication.

**Ownership:** `qa/site-r4-browser.mjs`, `scripts/prepare-site-release.mjs`, `scripts/verify-site-worker.mjs`.

**Scoped evidence:**

- Frozen R14 31bbdcd has 1,205 Node tests, 8,432 generated Worker checks and 137 actual browser groups, plus trusted UI audio. Reports are committed in 3d6acad.
- The checkpoint records native development push and private R13 deployment; authenticated live Preview verification remains pending at that checkpoint.

**Remaining acceptance:**

- R14.1 needs its own frozen-source verification for the quote fix and new DOM assertions.
- Historical GitHub CI at 240208315 is successful but does not cover the current native candidate; exact-source GitHub transfer/CI remains pending in this snapshot.
- Official Site is not deployed in this checkpoint. The configured native main publication authority is protected; do not infer promotion from local tests or private Preview deployment.
- Full Ultimate A-F source and all-400 acceptance remain unestablished.

Evidence IDs: `checkpoint`, `r14Node`, `r14Worker`, `r14Browser`, `r14Audio`.

## Semantic 400 and Ultimate namespace boundary

The historical semantic index has exactly 400 records. Its `COMPLETED` status means the semantic audit was completed; `full_acceptance_certified_by_these_audits` is zero. The current scoped deltas do not rewrite those classifications.

| Historical classification | Records |
| --- | ---: |
| BLOCKED_MISSING_POLICY | 35 |
| CONFLICT_REQUIRES_RECONCILIATION | 14 |
| NOT_ESTABLISHED_IN_REVIEWED_RUNTIME | 41 |
| PARTIAL_RELATED_BEHAVIOR | 170 |
| SUPPORTED_EXISTING_CONTRACT | 130 |
| TEMPLATE_CONTENT_WITH_REAL_RUNTIME | 5 |
| UNVERIFIED_ACCEPTANCE_DETAIL | 5 |

The complete original Ultimate A–F registry has not been recovered from the bounded corpus. The only repository-backed batch labels are:

| Recovered label | Bounded implementation | Commit |
| --- | --- | --- |
| A01.01 | Foundation consumers: physique, constitution, perception, agility | `a0e82bcfd845783438761fa5ce92bbac333ec800` |
| A01.02 | Defense channels: crit_resist, crit_reduction, pierce_resist | `d08d1b98f2dfee10eb03e5ad32f8321a53517c23` |
| A01.03 | Shared mana, mana regeneration and cooldown consumers | `693331cf7b78aaaf4db019cc38bd7ada1a55f5cb` |

These three rows verify their bounded consumer implementations. Parent A01 acquisition, interaction/balance and the complete Ultimate A–F acceptance are not established. No total Ultimate task count or exact A–F→400 mapping is invented. Ultimate A–F, Master20, semantic A–E, the 12 execution lanes, gates A–I and old release batch letters are distinct namespaces.

Policy examples that remain blocked include R4-02-01 affinity mapping/acquisition, R4-05-16 pity outcome and opt-in policy, and R4-09-16 puppet production assignment/rate/lifecycle. A result acknowledgment in R14 does not fill the missing R4-01-09 stabilization gameplay policy. Sources: `semantic400`, `ultimateCrosswalk`, `missingPolicy`.

## Historical crosswalk corrections

The older crosswalk remains preserved. These are temporal corrections for interpreting it:

| Historical topic | Current scoped evidence |
| --- | --- |
| MASTER-R17 | 220 authored main texts; .20 endpoints; real DB rewards; mobile main05 samples. Natural progression remains open. |
| MASTER-R18 | 377 original SVG integrated; original 44 WebP preserved, current checkpoint total 50 WebP. |
| MASTER-R20 | R13 1177; frozen R14 1205. Each count belongs to its own report/source. |
| R13 lane wording | Use the exact source-bound reports and newer 3d6acad checkpoint. Do not rerun completed R13 work solely because an older phrase remained. |

Do not repeat already proved narrative, asset or historical material-debit work because an older row says pending. Reopen a completed bounded task only for a current repro or a distinct missing acceptance.

## R4-20-19 comparative benchmark remains open

The exact reviewed contract requires the same device, seed and route, a verified V050 baseline, boot improvement of at least 30% and retained JS heap reduction of at least 20% where inherited. It depends on R4-20-18. The acceptance explicitly says a missing exact baseline means **NOT_VERIFIED**. Source: `semantic11to20`.

The bounded local search found no version 0.5.0 match in package/release/data version sources. The known recovery Git repository is version 0.4.10 at `b419eeafe8fe79085551e7f57facff80d1c249dc`; the two module-trace predecessor commits were not available there. The discovered unpacked R17 directories are not Git repositories and have not been established as a V050 reference. This is a local evidence limit, not a claim that no remote baseline exists.

The existing six-case R13 stress report measures synthetic rAF cadence and synchronous wall time over 270 seconds. It has no process CPU counter, no controlled retained-heap measurement, no matched V050 baseline and no verified physical mobile reference device. rAF timing is not GPU FPS; shared/quantized `performance.memory` is not retained heap or RSS. The two source-trace commits `783f1c89a9573d199acda247ab352e025121b693` and `752fbf90a3311b277dba637ae391ad3c1696ada7` are module/path traces, not certified performance baselines.

Keep R4-20-19 **NOT_VERIFIED**. Repeating the same stress run cannot establish the missing comparison. UI automation remains CUA-only; no raw Chromium/Playwright launch was used for this audit.

## Executed bounded follow-up: prepared-grade quote

A valid gate character at stage 8 / level 60 had pill lots at grades 1, 3 and 5. After canonical Prepare at minGrade 3 or 5 and a strict save reload, the attempt used grade 3/5 while the upper screen still showed the default grade 1 quote: **85%** and pill contribution **5**. The actual prepared quote was **95%**, with contribution **15/25**, and its receipt spent grade **3/5**.

The expanded existing Node case failed before the runtime fix with `Displayed chance must match the prepared lot, not the eligible lower-grade lot` (0 passed / 1 failed). The one-line view fix uses `advanceInfo(c, c.dao.breakthroughs?.prepared?.minGrade ?? 1)` for the full displayed quote. It does not alter payment, RNG, mechanics, IDs, save schema or reward ownership. The targeted suite passed **35/35**, and all three changed JavaScript files passed syntax checks.

The browser harness adds two subcases to the existing three-step group: persist Prepare at grade 3/5, reread actual IndexedDB and a peer document, inspect the actual upper `dd` rows, require no render mutation, then invoke the real Attempt controller and verify its selected grade while the grade 1 lot remains unchanged. The group total remains **137**. This new browser coverage is pending at this snapshot; the historical 137 report does not cover the new assertions.

Priority is P1 for inaccurate confirmation information. No data-loss claim or new P0 was established by this bounded review. Root owns the frozen R14.1 verification and next release step. R15 canonical combat audio remains assigned to its separate agent.

## Save and publication boundary

Save V8, IndexedDB 3, OPT6, native main, GitHub main, Beta and player data remain protected. The JSON companion records the exact checkpoint values; this doc-only audit did not access or rewrite production player data.

At checkpoint `3d6acad`, native development had been pushed through frozen R14. Private R13 Preview deployment had succeeded, while authenticated live Preview verification required the owner sign-in. R14 private Preview upgrade and exact-source GitHub CI were pending; the official Site had not been deployed. Historical CI at `240208315a878c18853387952482828ec32c2082` does not cover the later native candidate. Release work may advance after this snapshot; use the current root checkpoint and exact-source receipts, not these historical statuses, before claiming publication.

## Source index

Each SHA256 below was calculated from the named file at its exact Git commit. The JSON companion also preserves all copied lane definitions, structured remaining acceptance and the focused repro.

| Evidence ID | Path | Git commit | SHA256 |
| --- | --- | --- | --- |
| `checkpoint` | `docs/master-v32/RESUME_MASTER_CHECKPOINT.json` | `3d6acadec1ccdb794aae5a289b6fc5d88e7d38c7` | `262492b2fda099a142b46c5323b9e71952f4760ff1a4043943cb9ce61857216e` |
| `semantic400` | `docs/master-v32/R4_SEMANTIC_400_INDEX.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `202233074c770d26b8914a23e05ef2a014c6132a1d86f0237b07b060fe0309c6` |
| `ultimateCrosswalk` | `docs/master-v32/evidence/ULTIMATE_AF_CROSSWALK.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `ae2d008a32841413fa3c2c5480b6d4c2d3e22a37797ddc357337bab5f48b6e80` |
| `semantic11to20` | `docs/master-v32/evidence/R4_SEMANTIC_11_20_R3.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `59d26f129d484973cb77476916a425995008b50dba3a2aed67d2c2f412e0d7c5` |
| `missingPolicy` | `docs/master-v32/evidence/R4_MISSING_GAMEPLAY_POLICIES.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `3c97dcd4815bda057955cc6ca09cdf347919940db75c6af5f02e035f557a1321` |
| `storyManifest` | `docs/master-v32/STORY_MAIN_TEXT_MANIFEST.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `1fa9af5295282b2c154ed265a27ee91a7d11766df17cbc0d291db20ce0896291` |
| `storyAltarQA` | `docs/master-v32/SITE_ALTAR_STORY_QA.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `519d34acdf22554f2d750569dc99038fd1f4e61d9342e77c2e421e3f4d45c1cd` |
| `itemAssetsQA` | `docs/master-v32/SITE_ITEM_ASSETS_QA.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `addf5929015eaa21e9d331670900ac7e9a95dcb4d3de48c0668e6dabd3fbf5c2` |
| `materialDebitsQA` | `docs/master-v32/SITE_REMAINING_MATERIAL_DEBITS_QA.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `da0e217d719b046e8c9d92d401a7b4533e3c0682cbe96429d2eba146390f1a1c` |
| `r13Node` | `docs/master-v32/SITE_R13_NODE_QA.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `14af492bcfd02d4e8497ce3bbb8dec3c760fe963b0cbfb308070fb48d2c1d8ac` |
| `r13Worker` | `docs/master-v32/SITE_R13_WORKER_QA.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `675d954df8d933e51cb2fb1b74237efcd3d6ebae1f88826508cf0adaf76f6855` |
| `r13Browser` | `docs/master-v32/SITE_R4_R13_BROWSER_QA.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `972680721cf50db13a2f7362d9d6768056e6bbbce372e28d6504b3efdc999532` |
| `r13Audio` | `docs/master-v32/SITE_UI_AUDIO_R13_BROWSER_QA.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `fbfb2d307480dde63e10ffd298d677496aabaa7907386dbffe4855962e3aecca` |
| `r13Stress` | `docs/master-v32/SITE_R13_COMBAT_STRESS_QA.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `bd460bed6c090cab9e6626dcd724dc0321658242d731fb48c094cbd93df0218d` |
| `r14Receipts` | `docs/master-v32/SITE_BREAKTHROUGH_RECEIPTS_R14_QA.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `501012f93ae4b900fa0be24b0bd4433106f7299ffaccaf3cf4a0583c10d8fe47` |
| `r14FX` | `docs/master-v32/SITE_BREAKTHROUGH_EFFECTS_R14_QA.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `9c9d118785a27a63feeed7f3f120d5e825ce2030cc324fc2ba8f9b2a5bb1b032` |
| `r14Harness` | `docs/master-v32/SITE_R14_BROWSER_HARNESS_QA.json` | `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3` | `9b5690ec430f15692e19ff71756d3f928fe727001542c702d3a721b8e798cd4b` |
| `r14Node` | `docs/master-v32/SITE_R14_NODE_QA.json` | `31bbdcd9f9bb58edbd061fbae5a21cac47c2fcc8` | `a1e67c5059b990bd69356ddfee4cf67da885f55746d87fbdf7ca39c4f3266629` |
| `r14Worker` | `docs/master-v32/SITE_R14_WORKER_QA.json` | `31bbdcd9f9bb58edbd061fbae5a21cac47c2fcc8` | `17b6d260d96f91addf734cc7808b373ea69dbf4a8f539e1f42b1bf102b2bab2e` |
| `r14Browser` | `docs/master-v32/SITE_R4_R14_BROWSER_QA.json` | `3d6acadec1ccdb794aae5a289b6fc5d88e7d38c7` | `5793015d4f89bec795ad5612f241ff312d9b26973c139a2b7cd7f781e21827b5` |
| `r14Audio` | `docs/master-v32/SITE_UI_AUDIO_R14_BROWSER_QA.json` | `3d6acadec1ccdb794aae5a289b6fc5d88e7d38c7` | `07417b505d46c69194d530fb1d61de3baa2e57353c42bb9098db35000a42c31d` |
| `quoteViewFix` | `dist/ui/cultivate-view.js` | `9053a4e13226ed223b3d895e690bc6f65b1ec9a6` | `9d060e372562f2667397d4e80d2cf92f993eba229ffba7d143e733b00ba9b4ac` |
| `quoteNodeRegression` | `tests/breakthrough-receipts.test.js` | `9053a4e13226ed223b3d895e690bc6f65b1ec9a6` | `728c3bd3d9df6850ebf9bf35434c832076a4c289aa8c961c3ea95c0a282f5940` |
| `quoteBrowserRegression` | `qa/r14-breakthrough-browser.js` | `9053a4e13226ed223b3d895e690bc6f65b1ec9a6` | `cee1d59357f7906412e7cca847995c12e2e573f1ab437d6a23d16d8faca64e93` |

## Document verification

The map has exactly 12 checkpoint lane IDs, all dependency IDs resolve, all lane states remain IN_PROGRESS, and the historical semantic classifications total 400. All source file bytes are bound to Git objects. No runtime suite or browser run was repeated for this document-only overlay.
