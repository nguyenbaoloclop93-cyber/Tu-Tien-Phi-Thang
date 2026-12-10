# V0.4.5 Beta — Căn Cơ Vững Đạo

**Status: released; Gate A–I PASS within documented coverage.**

- Public Beta: [https://tu-tien-phi-thang-beta.vercel.app/](https://tu-tien-phi-thang-beta.vercel.app/)
- Version: `0.4.5-beta.1`; saveVersion **8**.
- Ready at approximately **14:13:16, 10/12/2026 (Asia/Ho_Chi_Minh)**.
- Release source: `a69dd2daa50a2fb6d41175583e40cd285f788cd6`.
- Deployment: `dpl_2TxbW8q15xcKbtjhcf5Msb4rE8vR` (production target inside the approved Beta project).
- Source branch: `feature/ttpt-opt-001-v045`.
- Documentation parent: `600957df02dfc9f4baec8342d53d1ea0c60cda4b`. Documentation commits do not alter the tested/released runtime source.
- Compiled client SHA256: `c0b653cd9caaadf9110528c03264a476f3f8f36fe30f806e5fac3e92f651ff73`.
- Checkpoint finalized: 2026-12-10T14:20:04+07:00.

## What reached Beta

The approved TTPT-OPT-001-R2 release includes the V0.4.5 foundation and Thiên Đạo UI 2.0, Thiên Cơ's24 automation controls and6 strategies, Động phủ, Kỳ ngộ,100-floor Vấn Đạo Tháp and Tu hành ký. Source implementation and broader test evidence remain linked through the root checkpoint. Live smoke opened all five new sections successfully; it does not independently re-prove every game mechanic.

## Release procedure and provenance

Accepted Preview: `dpl_Q88EkuqYNgQBGrjDFnJayoLrN6Ns`, source `a69dd2daa50a2fb6d41175583e40cd285f788cd6`. Direct promotion was rejected with422 because the provider only promotes production-target deployments. Following the provider's documented response, the release was created with this exact Preview deployment ID, `withLatestCommit:false` and `target:production`. The resulting Beta deployment reports the exact approved source. The public alias resolves to that deployment.

All **147/147 public files** were fetched as full unauthenticated HTTPS responses with ordinary TLS validation. Every byte count and SHA256 matches the original verified CI compiled manifest. An independent review checked the exact path set, MIME types, source, alias and protected state. The provider's aggregate canonical-source build hash differs due to build input normalization; identity is established by Git source plus matching compiled client and every served public file, not by claiming those aggregate canonical hashes are identical.

## Validation

| Evidence | Result |
|---|---|
| Exact-source [CI48474147331](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48474147331) |10/10 jobs success |
| Canonical Node checks |662 PASS |
| Compiled catalog / boundary |53 /12 PASS |
| Browser suite |310 PASS, including134 storage checks |
| Strict IndexedDB transactions |20,000 verified commits |
| Natural simulation |60 cases ×1,095 days |
| Offline cases |24 PASS |
| Performance goals |6/6 PASS |
| Live public deployment |147/147 exact file matches |
| Live UI smoke |15 observed assertions PASS |
| Actual UI downloads |3 JSON files parsed; expected synthetic identity/save8/current+backup |

Startup decreased **36.2425%** against the user-approved20% goal; retained JS heap decreased **23.2795%** against20%. Other measured improvements: offline77.1619%, heavy screen97.4714%, storage writes75%, clicks92.2222%. These are defined-workload measurements, not a guarantee for every physical device.

Live smoke used only `QA V045 Beta 20261210` with a synthetic seed. Manual save, current/backup health, reload persistence, all five new screens and three real export downloads passed. The read-only recovery page on Beta recognized this synthetic character and exported its raw envelope. The captured browser console contained only unrelated browser-extension metadata errors, with no game-origin error observed. Provider error/fatal logs returned no entries between07:13:16Z and07:18:16Z; this is a bounded observation and does not cover all future client sessions.

## Receiving the PWA update

If an already-open tab still displays V0.4.4, close every game tab and any open game PWA window, then reopen the public Beta URL. During live verification, old guest tabs held the waiting service worker; closing them normally activated V0.4.5. **Do not clear browser data to update.**

The settings screen confirmed its offline resources were ready. The existing access policy still requires a network connection when opening a fresh session to verify sign-in; an already-open session can continue offline.

## Data protection and recovery

saveVersion remains8; IndexedDB schema3 is additive. Current, backup, preserved originals, revision and receipts retain the established protections. No real player data was edited or deleted in release verification.

Compatible recovery deployment: `dpl_91pJHMeLpQPdDF755Kp8SexZafVN`, source-bound read-only bundle. It is READY and its live bootstrap/worker identity was verified. Unchanged local recovery evidence covers22 assertions across DB2/3/4,12 actual UI exports, unknown fields and large values. This deployment is an **export-only recovery reader**, not resumed gameplay. Do not point upgraded DB3 users back to the old V0.4.4 DB2 engine. In an incident, close existing gameplay tabs before activating the compatible recovery deployment, preserve exports, then deploy a compatible forward fix.

## Preserved boundaries and remaining coverage

`main`, `development/consolidated-source`, the V0.5.0 branch and Sites STABLE were not modified. Automatic Git deployment remains disabled. Project SSO/password/trusted-IP policy and Node version match the pre-release snapshot. V0.5.0 **Khai Tông Lập Phái** remains separate and unreleased.

No known open P0/P1 remains in this release scope. Tracked limitations: natural-simulation pacing does not prove every endgame path; Android/iOS physical devices and Safari/Firefox were not directly tested; Drive mirror is pending after an earlier approval-review rejection. Git is the persisted release record. No paid service was added, and no continuous monitoring automation was created.

## Evidence

- [Root checkpoint](../../../CHECKPOINT.json)
- [Provider receipts, alias and log window](beta-provider-receipts.json)
- [147 public asset results](beta-public-assets.json)
- [Live UI smoke](beta-live-smoke.json)
- [Three downloaded JSON exports](beta-export-validation.json)
- [Independent postrelease review](postrelease-independent-review.json)
- [Pre-release protection snapshot](project-protection-before-release.json)
- [Preview and recovery preflight](PREFLIGHT.md)
