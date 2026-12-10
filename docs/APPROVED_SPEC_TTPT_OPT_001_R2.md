# TTPT-OPT-001-R2 — V0.4.5 Căn Cơ Vững Đạo

## Authorization and source

The owner approved all fifteen OPT groups, twenty-four automation actions, six strategies, Thiên Đạo UI 2.0, and Gates A–I. Authorized work includes isolated branch, commits, CI, balancing, synthetic testing, checkpoints, source export, Preview, and release to the existing Beta project after all release gates pass and no open P0/P1. No further approval is required within this scope.

Source branch: `development/consolidated-source`, SHA `4db4f86f3261aa415ee85cc86cc56747de86bb94`, tree `8b13283176297d0f3b243f452556585bee6a66df`. Runtime predecessor: `e8d55847901d47d1b8a22caa79dd65c05a338165` (V0.4.4-alpha.1). The difference is release documentation only. Recovered source archive SHA256: `f251f8ddc8e6527bb88df0fa327fd286d3f408fe4c09cc442ba752c241a7b34a`. Working branch: `feature/ttpt-opt-001-v045`.

Beta: `https://tu-tien-phi-thang-beta.vercel.app/`. Existing Hobby project `prj_Uu7iU903bT5wskUKg9UVuWY2YiB4`, team `team_WJHUbpCITz1QXnV9yj41J2Bx`. Verified predecessor deployment `dpl_wgYwiU1x4SZ5tRCpnzsALxMpy3ut`. Keep `main` at `f755eec6d586f13d57df3da1265fd49afa946d04`, keep Sites STABLE unchanged, use synthetic data only, never delete player saves, never introduce paid services.

## Implementation acceptance

| ID | Scope and acceptance |
|---|---|
| OPT-01 | Cultivation source breakdown, ETA, foundation and Dao-heart guidance, explicit breakthrough requirements, excess Qi preserved. |
| OPT-02 | Existing combat engine for manual and automatic play, differentiated Boss mechanics, truthful per-source results, bounded companion power. |
| OPT-03 | Gear filters, comparison, protected batch operations, budgets, equipped/favorite/locked/preset gear excluded from automatic destruction. |
| OPT-04 | Twenty-four real game automation actions with explicit opt-ins and safe defaults. |
| OPT-05 | Shared budget and reserves, natural resource simulations across difficulty/builds, no confiscation of existing assets. |
| OPT-06 | Exact deterministic offline optimization, render coalescing, bounded histories, reduced redundant writes, three graphics modes, reduced motion. |
| OPT-07 | Atomic current/backup saves; validated originals preserved on migration/recovery; quota failures leave previous data intact. |
| OPT-08 | Data manager with export, import preview into a new slot, integrity status and explicit recovery from valid preserved copies. |
| OPT-09 | One writer per character, renewable lease with epoch fencing in the save transaction, safe takeover and fresh reload; other tabs remain read-only. |
| OPT-10 | Thiên Đạo UI 2.0 across existing screen groups, jade/gold hierarchy, mobile layout, keyboard labels, motion/quality controls. |
| OPT-11 | Động Phủ: four realm-gated buildings, ten levels each, bounded bonuses. |
| OPT-12 | Thiên Cơ Tự Vận: unified scheduler, six profiles, targets, previews, counters, error reason and budgets. |
| OPT-13 | Tu Tiên Nhật Ký: bounded daily/weekly/monthly summaries and history from actual events. |
| OPT-14 | Thiên Đạo Cơ Duyên: six deterministic event types, at most three claims per day, no reload reroll or duplicate reward. |
| OPT-15 | Vấn Đạo Tháp: one hundred floors, a Boss/challenge every ten floors, actual battle engine, one-time first-clear rewards. |

Automation actions AUTO-01…24: training; breakthrough; calming; foundation; cultivation pill; HP recovery; MP recovery; hunt; explicitly enabled Boss; exploration; harvest; quest rewards; achievements; codex rewards; enhance; refine; protected salvage; artifact upgrade; beast feed; beast skill; puppet energy; puppet upgrade; formation upgrade; essentials purchase from a whitelist. Profiles: cultivation, combat, savings, companions, balanced, custom.

All spending uses the same budget after reserves. Never automatically buy premium or unknown items. Risky or destructive automation starts disabled. Offline actions obey the same action rules and explicit offline preference, with the existing offline cap. Existing caps remain: resonance 25%, aggregate expansion power 45%, synergy 12%, beast ATK 16% of owner, puppet ATK 24%, guardian absorption 40%.

## Data compatibility

Keep `saveVersion: 8`; new state is optional and additive at `optimization.version: 1`. Accept all supported historical fixtures and reject future save versions without rewriting them. Preserve unknown extension keys and original raw records. Browser database schema may advance independently to fence old writer code; schema migration must be additive and copy-preserving. A code rollback must retain a compatible reader; never downgrade or erase the database to make old code boot.

## Evidence and release gates

| Gate | Evidence required |
|---|---|
| A | Approved scope, source branch/SHA/tree, SHA256 archive, matching Drive checkpoint and live Beta. |
| B | Core unit tests, action validation, deterministic scheduling, feature invariants. |
| C | Integration, actual controls, manual/auto parity, source export/build. |
| D | Migration, legacy/current/future/corrupt saves, quota/crash/concurrency/fencing/import/recovery, no loss or duplicate credit. |
| E | Resource balance, six profiles, no negative/duplicate/infinite rewards, progression day 1/7/30/90/180/365/730/1095. |
| F | Chromium desktop/mobile, PWA/offline/update/accessibility, measured performance vs V0.4.4; explicit limitations for untested physical devices. |
| G | Successful CI on the exact release commit, all critical findings closed, reproducible evidence. |
| H | Exact-SHA Preview READY, synthetic live smoke, compatibility and rollback plan, then authorized Beta release. |
| I | Beta READY, alias/source verification, public assets, live smoke/logs, final checkpoint and archive links. |

Current performance targets after the owner's explicit 2026-12-10 amendment (cold boot 30% → 20%; [approval record](qa/opt-r2-boot-heap/acceptance-adjustment-20261210.json)): cold boot −20%, offline settlement −40%, heavy-screen processing −40%, memory −20%, redundant writes −50%; automated repetitive actions aim for ≥60% fewer clicks. Measure each independently with workload/browser/runtime disclosed; do not turn an unmeasured target into a PASS. Proposed coverage is 450+ Node, 200+ browser, 100+ storage scenarios, 20,000+ transactions and 50+ balance scenarios. Scenario counts must represent meaningful checks, not assertion padding. Existing valid baseline evidence is retained; affected functionality is rerun.

Severity: P0 data loss/critical security or universal startup failure; P1 progression blocker, duplicated resources, unsafe writer behavior or broken required release behavior; P2 nonblocking defect with documented workaround. Unresolved release gates and P0/P1 block Beta. Physical Android/iOS and Safari/Firefox must be marked NOT VERIFIED unless directly tested.
