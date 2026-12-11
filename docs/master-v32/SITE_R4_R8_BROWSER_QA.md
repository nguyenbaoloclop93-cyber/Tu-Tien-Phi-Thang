# Site R4 R8 — real-browser reserve QA

## Result and exact source

**PASS 115/115** on the first R8 browser run. The two new grouped checks contain **22 real IndexedDB reserve scenarios**. These 22 scenarios are not added again to the top-level count. All 113 R7 checks remain. This verifies the local candidate; it does not assert official Site publication.

| Evidence | Observed value |
|---|---|
| Runtime SOURCE_SHA and observed HEAD |`97f9024b0d3d5e7c114d59a06e72f3da686cb3d0`|
| Release |`0.4.27-site-r4-r8`|
| Started / finished UTC |`2026-12-11T03:40:13.906Z` / `2026-12-11T03:40:42.844Z`|
| Browser |Chromium 156, Linux cloud browser |
| Top-level checks |115 PASS, 0 FAIL |
| New reserve scenarios within two checks |22 PASS, 0 FAIL |
| Retained storage/migration scenarios |17 PASS, 0 FAIL |
| Retained dedicated NPC portrait scenarios |11 altar + 11 storyteller PASS |
| Source and harness stability |Start and end hashes identical |

The run used a fresh nonlegacy synthetic account scope and a separate top-level writer tab. Existing player accounts and production saves were not accessed. Detailed results are in [SITE_R4_R8_BROWSER_QA.json](SITE_R4_R8_BROWSER_QA.json); source binding and limits are in [SITE_R4_R8_BROWSER_QA_OBSERVATION.json](SITE_R4_R8_BROWSER_QA_OBSERVATION.json).

## Reserve rejection preserves actual idle progress

The first new group exercised the existing `brew_hpPill` recipe under each of six reserve policies, both online and offline. It used 60,000ms online and 75,000ms offline, corresponding to one minute of the current trade clock. The actual saved candidate was compared with a separately saved control that advanced for the same elapsed interval with no AUTO actions.

| Reserve policy | Online | Offline |
|---|---|---|
| Global currency floor |PASS|PASS|
| Global item floor |PASS|PASS|
| Existing named resource fund |PASS|PASS|
| OPT item reserve |PASS|PASS|
| OPT currency reserve |PASS|PASS|
| OPT 100% currency reserve |PASS|PASS|

The canonical production quote reported that the protected resources were unavailable. In every case, the rejected AUTO attempt added no successful trade queue and its full saved character matched the actual idle advance. Only the synthetic character ID, name and deliberately disabled action list were normalized for that comparison. Clock, RNG, MP, inventory, quality lots, trade serial, trade receipts, XP, market and every other character field remained part of the equality assertion.

Four further offline cases exercise the same guard for **planting, delivery of an order, buying and formation fuel**. They use catalog-derived materials and targets, including a delivery that could earn currency while consuming reserved items. These also matched full saved idle progress.

All 16 comparisons preserve the exact prior primary as backup and reload through the strict reader without selecting a recovery copy. Unknown fields remain present. Replaying the same operation ID does not run its callback and leaves the whole stored envelope unchanged.

A rejected trade draft can still belong to a valid elapsed-time DB transaction. The absence of a new *trade* receipt is distinct from that transaction's operation receipt; the tests and report keep those meanings separate.

## Exact surplus, fund release and replay

The second group tests successful behavior as well as refusal.

| Scenario | Observed result |
|---|---|
| Exact unreserved surplus, online |One queued recipe, fee 2, two `herb04_tu_linh` consumed; reserved floors retained |
| Exact unreserved surplus, offline |Same canonical fee and input debit |
| Named fund released while AUTO remains disabled, online |No queue before or after fund release; enabling AUTO then pays once |
| Named fund released while AUTO remains disabled, offline |Same behavior through actual `settleSlot` on resume |
| Explicit manual queue command with full AUTO reserve |Existing manual contract retained; exact fee/input debit and one trade receipt |
| Free harvesting with wallet and existing stack reserved |Normal yield credited; no currency debit or AUTO spending |

The surplus fixtures protect all currency and selected input except the exact amount needed for one recipe. Both modes debit the existing fee of **2 stones** and the existing required inputs, then save a valid queue with a correct backup. An operation-ID replay leaves the envelope unchanged. Replaying the same elapsed endpoint leaves current character state unchanged and charges no new fee.

The pause/resume fixtures first keep AUTO disabled while time advances. They remove an existing named fund through its canonical mutation and advance again with AUTO still disabled. Only after explicit re-enabling does one canonical debit occur. The offline resume uses the actual `settleSlot` path, and its repeated endpoint leaves current state unchanged. The online case uses explicit online `advance` inside `editSlot`, so it is not mislabeled from a settlement call that would select offline mode based on elapsed time.

The manual case invokes the existing explicit `queue` command through `settleSlot`; it is not described as a full main-app click journey. Its reserved balance is unavailable to AUTO, while the existing manual command still charges exactly its fee and inputs. The internal trade receipt prevents a repeated command from charging again. This assertion concerns current character equality, not a blanket unchanged-envelope-revision claim.

The free-harvest control demonstrates that the shared guard permits a valid credit-only action. Save V8, DB3, unknown extension fields and exact backups remain valid throughout these cases.

## Retained coverage, assets and cache

The inherited suite continues to cover real IndexedDB concurrency, quota aborts, migrations, backup recovery, future-version fencing, import/export, writer takeover, actual game DOM boot/create/import/reload, cultivation and companion time partitions, deployment guards, graded materials, rare AUTO rules, saved-preset gear, 38-slot Dao configurations, battle loadout guards, owner equipment vitals, mission calendar boundaries, summon limits and 20-opponent combat.

Both village and forest narrative checks remain, including canonical chapter-end proofs and real NPC control paths. The UI matrix still covers 16 views at 320, 375, 768 and 1366 CSS pixels. Prior NPC, boss and area image checks, modal redraw, 377 SVG decodes, overlays and failure fallbacks remain active.

R8 reports **191 eager entries** and **426 lazy images: 377 SVGs + 49 WebPs**, under cache `tu-tien-shell-0.4.27-site-r4-r8`. Identity endpoints remain excluded. Actual demand-cache checks and the scoped origin-outage test pass. The retained image fixtures explicitly set eager loading for bounded browser decode where documented; they do not certify automatic native lazy scheduling from viewport position.

## Source binding

The browser fetched and hashed all **618 manifest-declared files**. The direct source digest covers 619 files because it also includes `release.json`.

| Binding | SHA256 |
|---|---|
| Direct runtime 619 files |`d7b19690ca1fdde20df14c511177f19bc7db6787e3b0fb6ae08d84b81ee97e0f`|
| Manifest runtime |`201b2e083eab70a68ffe4c3432321ea4086587a2a57d72bb5acbefc7d64bd76d`|
| Executed harness |`095f35c538ba7382f963dca6e2f17bee142586d352a1164aaf37654028f74ab7`|
| Storage helper |`381cd9607ce3e3398d1a0da3aa4391f1bde529746b2751b8ffa4e2eea9c6d986`|
| Raw R8 report |`3b007b28fc911c72ff30bfc46afb22ba3749aea9bb0c043669cf4c6a71879bee`|

Source observations at `2026-12-11T03:40:13.901Z` and `2026-12-11T03:40:42.986Z` retain the same HEAD, runtime digest and both harness hashes. No runtime or harness was changed during the run. Prior R1–R7 raw reports match their committed bytes; their hashes are preserved in the observation.

## Console scope and practical limits

The console query requested error/warn entries with a 500-entry limit. It returned 43 entries total; 18 fall in the recorded interval, all 18 from browser-extension metadata handling. No non-extension entry was returned for that interval. This is limited to returned console entries. The empty runner `errors` array records caught runner errors and is not a global page-error listener.

Fixtures provision the existing recipe, jobs, unlocks and resource balances. The selected five AUTO debit actions test the shared reserve path; they do not certify every recipe, every market or long-term economic balance. The 22 new scenarios use real DB transactions and canonical gameplay functions, with the explicit manual command path called by QA rather than a complete application click sequence.

Responsive checks use same-origin iframe CSS widths, not physical Android/iOS devices. Safari/Firefox, physical airplane mode, service-worker upgrades across releases and every long-session path remain outside this suite. The origin outage is a deliberate server-side failure scoped to the QA prefix; the quota exception is injected, while its IndexedDB abort is real.

This is source-bound candidate evidence for `97f9024b`. Official Site publication, protected Vercel gameplay, later development batches and full-project acceptance require their own evidence.
