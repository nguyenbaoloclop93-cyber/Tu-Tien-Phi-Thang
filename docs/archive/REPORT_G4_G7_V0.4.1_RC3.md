# Tu Tiên Phi Thăng — G4–G7 Implementation Report
**Version:** V0.4.1-rc.3 (DEVELOPMENT CANDIDATE, NOT RELEASED)
**Repository:** private `nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang`
**Branch:** `development/v0.4.1-g4`
**Baseline:** G4 PARTIAL checkpoint (SHA256 `4867398c4eaca590854e09408952f09654ebf032be3c59d45b1e7f226c4fc4e0`); source built from G3 RC2 commit `ade484ecd1ab83bf6433bf20324eb5547b3e880f`.
**Stable untouched:** V0.4.0. **Deployment:** NONE. **Merge to main:** NONE.
**Data schema:** saveVersion 5 unchanged; existing identity + IndexedDB migrations retained.

## Engineering changes and actual evidence
| Group | Result | GitHub commit | Verification |
|---|---|---|---|
| G4 | Seven gate-pill ingredient indexes fixed in incoming G4 checkpoint; breakthrough formulas available from guild without random lore prerequisite; profession, rank, tool, material, cost, enqueue/claim-once and merchant quote tests | `d10a3345`, `23ce5c90` | Node 114/114, CI [success](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48260489911). Natural economy progression remains unverified. |
| G5 | One persistent offline receipt per account transaction, crash resume, one consolidated log, no double credit for same timestamp | `b1bbbc89` | Node 117/117, 8-hour comparison + crash + simultaneous settlement, CI [success](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48261094518). |
| G6 | Stunned/frozen healer/support bonus actions disabled; group action guard rises 300–1200 without removing 90-second fight timeout; authentic Boss phase tested once | `6765eb1a`, `8d0945d9` | Node 122/122 after Boss test; CI [success](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48261718879). |
| G7 | RC3 version labels, cache key, 6 display speed choices with realm unlock; saveVersion unchanged; updated handover | `854bfdc4`, `9c690bc1` | UI/unit checks, CI [success](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48261424603). |

**Latest local run:** 122/122 Node tests pass; 0 fail, 0 skip. `npm run build`: 73 game assets.
**Additional scripts executed:** `scripts/field-economy.mjs` (66 one-hour stage-injected field cases); `scripts/hunt-stress.mjs` (10,000 synthetic strong-character combats in normal mode); `scripts/realm-pace.mjs` (144 simulations with supplied pills and funds). These scripts are developer *fixtures*, not evidence of full natural progression.

## Outstanding QA / release gates
- G4: full no-grant character progression, profession leveling, tool crafting and every realm gate's true material income **NOT VERIFIED**; revised recipe source is a gameplay design change.
- G5: real IndexedDB multi-tab and crash/reload on browser, malicious/corrupt receipt handling, physical PWA **NOT VERIFIED**; Node transaction tests passed only in memory-backed harness.
- G6: mobile frame performance and long boss-battle economy **NOT VERIFIED**; 10,000 fights use synthetic strong characters.
- G7: browser dimensions 320/390/768/1366, live displayed speed, real accounts A→B→A and physical PWA **NOT VERIFIED**.
- G8 independent QA, real Sites staging identity, migration of two real profiles, 7/30/90/180/365-day natural economy simulations **NOT DONE**.
- RV2-04 soft cap proposal is **not approved**. Existing hard cap ×0.40–×2.25 remains.
- GitHub Actions results are developer regression verification, NOT independent QA.
- Do not tag RELEASE, merge `main`, change Drive `CURRENT.json` STABLE pointer, or deploy Sites before explicit owner approval and QA evidence.

## Source snapshot
GitHub Actions on the development branch builds the source and Worker, then publishes a private 30-day artifact `TTPT-V0.4.1-rc.3-source-and-build` with ZIP + SHA256. The archived source follows the exact triggering commit, not a guessed Drive folder.
