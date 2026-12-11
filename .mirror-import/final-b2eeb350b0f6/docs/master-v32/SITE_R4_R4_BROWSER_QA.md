# Site R4 r4 — browser validation

## Result and source binding

**PASS: 106/106 top-level browser checks.** The suite retained all 98 prior checks and added eight checks for Master cultivation records, reserved equipment, Dao build application, mission periods and full summon queues. All 17 nested IndexedDB migration scenarios and 11 checks for each dedicated NPC portrait also passed.

Execution: **10:02:12–10:04:56 on 11 December 2026, UTC+7**, corresponding to `2026-12-11T03:02:12.357Z`–`2026-12-11T03:04:56.144Z`. The run used cloud Chromium 156 through supported CUA and the Sites preview host, with a fresh synthetic account and a separate top-level writer peer. No existing player namespace was opened or reset.

| Identity | Verified value |
|---|---|
| Runtime SOURCE_SHA | `82b8fcff64d3471c345629e52e1b2ed14b33722a` |
| Observed QA HEAD at start and end | `58f191ead516a5c2e262a9afb75da5976365b968` |
| Release | `0.4.27-site-r4-r4` |
| Direct runtime digest, 612 files | `73393161c2cce054fa3371653b937872accf3a1428eddaece85220c8b9f6919e` |
| Manifest runtime digest | `8d86b08c294c0fc2d9282dff367410a639d901dda6789223a214712953059e25` |
| Browser HTTP comparison | All 611 declared files matched exact size and SHA256. |
| Executed QA harness | `e6cefe61e331a4a2364a24a4b15e185b55b808f8c1b5f183631f3900920d27c7` |
| Storage helper | `381cd9607ce3e3398d1a0da3aa4391f1bde529746b2751b8ffa4e2eea9c6d986` |

The QA commit changes only the harness and evidence. The complete `dist/` diff from runtime commit 82b8 to QA commit 58f191 is empty. The report records the actual observed HEAD 58f191; byte equality binds that run to runtime source82b8. It does not relabel the execution as having happened at the older HEAD. The direct digest includes `release.json`, which accounts for its one-file difference from the manifest. Runtime, harness and storage-helper hashes were identical before and after the run.

## Eight new browser checks

### Master critical-cultivation records

Both `qi_crit` and `qi_crit_mult` modifiers were settled through real IndexedDB online and offline. A single 2,123 ms advance matched nine persisted partitions ending at 1, 137, 377, 500, 623, 999, 1000, 1457 and 2123 ms. Each slice was read after commit, remained valid under Save V8 / DB3 / OPT6, and retained the preceding primary as its backup. The observed signatures were `master:25:50` and `master:5:70`; three critical rolls were recorded in each case. Replaying the final operation receipt made no write.

A second case imported an envelope at 137 ms with signature `master:25:70`. Its exact raw source was archived, unknown fields survived and the original slot stayed unchanged during import. Modifiers expired at 377 and 623 ms; partitioned continuation matched the original whole advance. A noncanonical `master:05:70` write was rejected without changing the envelope or consuming its operation receipt. Retrying that receipt with a valid advance succeeded once, and later replay did not write again.

### Saved equipment and atomic Dao application

The actual legacy bag controller refused both single-item disposal and a confirmation made stale by adding the item to an inactive Dao preset. Sell and salvage refusals left current, backup and revision unchanged. Removing the final synthetic preset reference allowed normal disposal; rewards remained exactly four stones or one salvage material. Replay did not duplicate the reward, while another reserved item stayed present.

The legacy forge controller rejected a saved donor and omitted it from its rendered selection. A previously prepared owner-inheritance quote also refused a donor subsequently reserved by an inactive build. Both failures preserved the full stored envelope. Ordinary fusion still worked. After explicitly removing the final saved reference, inheritance moved the donor's +5 enhancement once, charged the normal cost and preserved receipt behavior.

The Dao controller's real confirmation HTML and native FormData saved and applied all **38 existing equipment slots**. The backup matched the prior primary, unknown build metadata survived, and each valid confirmation produced one receipt. Replaying it did not add another receipt. A historical missing UID and a later preset rename each invalidated a pending confirmation before any write; the form button was reenabled after refusal. Restoring the synthetic gear allowed a fresh valid application. Resources and RNG stayed unchanged.

These checks exercise canonical UI handlers and transaction paths with real IndexedDB; they do not claim a complete main-app click journey for every equipment operation.

### UTC+7 mission periods

Real persisted settlement crossed both the local midnight and Monday-week boundaries. One 60-second settlement matched sixty 1-second transactions with a read after every commit. Crossing midnight left 30 cultivation seconds in the new daily bucket and 60 in the same weekly bucket. Crossing Monday left 30 seconds in both new buckets. Character Qi and RNG matched across partitions, and repeating the same interval did not add another reward.

A legacy UTC-labelled save adopted local day 14 December and week 51 without losing daily, weekly, chest or permanent claims. Reads, import preview and all three codex tabs left the raw save unchanged. Import archived the exact source in a new slot without adopting it merely by reading. The first explicit adoption retained the old primary as backup, preserved unknown fields and replayed without another write. Four attempted duplicate claims at a lower timestamp were rejected.

A synthetic future policy `utc+7/future` refused reads, preview, writes and import. The valid older backup was not selected as a downgrade; current, backup, archives and slot count stayed unchanged.

### Full summon queue

The browser learned and equipped the catalog skill `master.skill.character.019`, then used the actual combat scheduler to create its first summon. Eight entries were provisioned from that real template and saved. At full capacity, another scheduled action retained eight summons and did not pay summon MP, secondary resources, cooldown or XP, or grant the skill's shield. The normal fallback still executed and matched a control character's MP, enemy damage and RNG. The current save round-tripped through the real reader, its backup matched the preceding state, and operation-receipt replay made no write. The test did not replace combat hooks with no-ops.

## Preserved first run and UI-readiness correction

`SITE_R4_R4_BROWSER_BASELINE_01.json` preserves the first run: **105 PASS / 1 FAIL** at runtime HEAD 82b8 with harness 7c15085d. The failed check waited for the story claim in IndexedDB and immediately asserted the corresponding control was absent. The generic baseline assertion had no label.

Two narrow diagnostics read the original synthetic character with 22 stones, the persisted claim and exactly one `+10` reward log. A fresh character with the same defaults went from 12 to 22 stones; the original raw row stayed unchanged. Both diagnostics completed the UI redraw before their assertion, so **they did not reproduce the transient ordering**.

Source inspection shows that the claim controller commits before requesting the main-content repaint, and `refresh()` schedules that repaint with `requestAnimationFrame`. A committed DB read therefore does not itself establish UI readiness. The QA-only correction adds a bounded wait for every matching claim control to disappear, retaining the exact 10-stone assertion, the persisted claim and final DOM assertion. It also labels both assertions for future failures. No gameplay code or reward requirement changed. The final full 106-check run then passed.

## Regression coverage and limits

The inherited checks still verify Save V8 / DB3 transaction atomicity, quota rollback, migrations and exact raw archives, unsupported-format refusal, JSON import/export, real UI creation and reload, two-tab writer fencing, offline idempotence, .04/.20 story entitlement, graded food, rare automatic-input rules, companion carry and deployment guards, and a provisioned twenty-opponent battle.

All 16 routes passed at 320, 375, 768 and 1366 CSS pixels. Tề Chứng Đạo and Kỷ Vọng portraits loaded, restored their fallback after intentional failures and reappeared on cached redraw without mutating saved data. All 377 mapped SVGs decoded; overlays and broken-image fallback remained visible. PWA cache checks found 187 eager paths and 423 lazy paths, including 377 SVGs and 46 WebPs. An untouched SVG entered cache on demand; the identity endpoint stayed outside cache. During a connection failure restricted to this QA prefix, cached modules remained available, a fresh navigation required login verification and the save remained intact.

The suite's caught-runner-error array was empty. The browser returned 62 warning/error entries in total, 18 inside this run's time interval; all 18 were browser-extension metadata errors. No non-extension warning/error was returned for that interval. This is limited to the returned console evidence, not a claim of a global page-error listener.

Responsive widths are iframe CSS viewports, not physical Android/iOS devices. Safari, Firefox, physical airplane mode and service-worker upgrades between published releases remain unverified. The quota exception is injected while its transaction rollback is real. Provisioned fixtures verify contracts, not natural progression or long-term economy balance. Two dedicated portraits do not establish dedicated artwork for all 200 NPCs.

**This is scoped R4 candidate QA, not an official Site release or completion of the full approved backlog.** Additional R5 components remain separate work and require their own integrated validation. Historical R1, R2, R3 and the initial R4 failure evidence are preserved.

## Evidence

- `SITE_R4_R4_BROWSER_QA.json`: full 106-check result and nested evidence.
- `SITE_R4_R4_BROWSER_QA_OBSERVATION.json`: execution provenance, immutable source binding and artifact hashes.
- `SITE_R4_R4_BROWSER_BASELINE_01.json`: unchanged 105/1 first run.
- `SITE_R4_R4_STORY_UI_DIAGNOSTIC.json`: original ledger observations, both narrow probes, source-based inference and exact harness correction.
