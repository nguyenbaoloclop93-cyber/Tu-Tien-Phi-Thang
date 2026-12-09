# G8 QA – V0.4.1-rc.3 · 2026-12-09

**Verdict on original RC3:** `NEEDS_REWORK` (reproduced G8-R01 P1).  
**Verdict on separate G8-R01 hotfix:** `READY_FOR_STAGING_QA`, **NOT RELEASED**.  
**Production:** V0.4.0 STABLE untouched, no Sites deployment, no merge to `main`.

## Exact source and immutable checkpoints

| | Original RC3 | G8-R01 hotfix |
|---|---|---|
| Commit | `6259d390906d7a143fd477010f7f076631d224da` | `910c6dd6ef5025ea6458fd40177227590cd00b40` |
| Branch | `development/v0.4.1-g4` | `development/v0.4.1-g8-receipt-fix` |
| Source ZIP SHA256 | `81241209815bbe164a68a059ef058793d60e9d6e1ab1895638bb4f83f2c1d172` | `a18a45d34c1f1159cda1fe466db01c009385f40441b96e1b7eaab403819fcce8` |
| Node | **122/122 PASS** | **126/126 PASS** |
| Build | **73 assets PASS** | **73 assets PASS** |
| Chromium | **54/54 PASS** | **54/54 PASS** |
| Natural economy | **20/20 complete, 365 days** | **20/20 complete, 365 days** |

### Reproduced P1 defect G8-R01

Original RC3 accepted a malformed stored `offlineRun.report.gain='NaN'` in `readSave`. Subsequent `settleSlot` failed with `Cannot convert NaN to a BigInt`; an otherwise valid backup was not selected. This was reproduced on actual RC3 code. Fix branch validates the offline receipt before use so malformed current data triggers backup recovery. Four new tests cover malformed data, backup recovery, legitimate signed receipts, and future save versions. Save schema remains 5; original RC3 untouched.

### Additional actual QA

- Chromium: synthetic scoped identities, transactional IndexedDB, old saves + backup, two tabs, 15 pages at **320/390/768/1366 px**, transactions, crafting, gear, inventory, ten-opponent combat. **54/54** on both exact codebases.
- Natural 365-day matrix: 5 difficulties × 2 starting builds × 2 seeds; snapshots 7/30/90/180/365; no resource, XP, HP or level grants, and genuine merchant and farm actions. **20/20** both runs with zero errors; stage **22–24** by day 365. This is one scripted strategy and offline cap per day, **not endgame economy proof**.
- Additional local: 24 different seeded runs ×365 days complete; five naturally developed stage-8 crafting sessions with gathered materials: 4 successful pill creations + 1 expected crafting RNG failure; ten 20h offline-cap checks (5 difficulties × farming or cultivation); four historical migration fixtures; 15,000 synthetic combat executions (10,000 normal + 1,000 each boss/elite/safe/adaptive/stones). No errors in stated scope. Strong-hero combat fixtures and funded pace tests do **not** establish balance.
- Tests running in GitHub-hosted Linux/Chromium are actual browser tests, but **synthetic accounts, not true Sites logins**. No physical Android PWA test, no staging upgrade, no independent human QA signoff.

### Evidence, reproducible source

- [G8 baseline GitHub Actions](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48263487237)
- [G8 hotfix GitHub Actions](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48264460762)
- [Hotfix regression CI](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48264460778)
- [Full signed QA report on Drive](https://docs.google.com/document/d/1rGNUIzV7GasxQFa3sD52n-eHM1_T5s4-/edit)
- [35-file evidence ZIP, internal SHA256 manifest](https://drive.google.com/file/d/1sML9k_99cBKB_Xa-SHh6n2QoomdaqQhE/view)
- [Exact hotfix development source ZIP (SHA256 verified)](https://drive.google.com/file/d/1yrg8XPMzVmFgLoXDIk8rmYajTs8Hnj1e/view)
- [Machine release gate](https://drive.google.com/file/d/1guUswAS74lIaMPnGBnEPw4By1CjUR6Vs/view)

### Release gates still open

**Do NOT deploy, merge `main`, or promote STABLE.** Before any staging or production decision: verify real account A → B → A isolation and persistence; perform real V0.4.0 → hotfix upgrade with backup/recovery, physical Android PWA (offline cold start, resume and online), low-end performance, later-game recipes/economy and wider strategies, and obtain independent QA signoff. Confirm the staged build corresponds to hotfix SHA, not faulty original RC3, preserve rollback and owner authorization.

Current result: **internal, reproducible automated QA passes on the G8-R01 hotfix. Formal release approval remains BLOCKED.**
