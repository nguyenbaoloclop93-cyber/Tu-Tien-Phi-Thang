# TTPT-UX-002 — Verified beta release

- Version: **0.4.2-beta.1 — Tiên Lộ Tân Sinh**.
- Status: **BETA_RELEASED / QA_PASS_WITH_LIMITATIONS**.
- Release source: `705001944bda91bcf81da02585a3b5bf220b6f30`.
- Public beta: https://tu-tien-phi-thang-beta.vercel.app/
- Vercel deployment: `dpl_HytgNojn1EmcbedpWoRKigUx7sxs`, READY at 2026-12-09T23:25:52+07:00.
- CI: https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48348277010 — SUCCESS; 168 Node tests, 71 Chromium checks, 20 guided natural progression scenarios of 365 days, and two 1,095-day runs completing 600 levels.
- Post-release: 13/13 HTTPS assets returned 200 and exact source SHA-256 parity at 23:27:28+07:00; public browser smoke PASS; no matching server error/fatal logs during the recorded short window.
- Machine-readable receipt: [CHECKPOINT_TTPT_UX_002.json](CHECKPOINT_TTPT_UX_002.json).

## Private handover copies

- [Release report](https://docs.google.com/document/d/1SaduY_9UjNr2u1BcnIOOz2WT1t5fpHqS/edit?usp=drivesdk&ouid=111712437498666404276&rtpof=true&sd=true)
- [Release checkpoint](https://drive.google.com/file/d/1WdpvMhp5qABhcuxINLKdeQ46YoaEaPbl/view?usp=drivesdk)
- [Complete QA evidence bundle](https://drive.google.com/file/d/1a6lG0rezhnQW8rz5SJPiU9qspZLyFEAH/view?usp=drivesdk)

These copies are owner-only. The previous 00_CONTROL folder has anyone-with-link write access; it was not used for private release metadata.

## Data and acceptance limits

V6 saves migrate to V7 by scaling fractional carry by 100 exactly once. Existing IDs, Qi, stones, inventory, DAO, trades and in-flight battles are preserved by tested migration. Physical Android acceptance and long-run device FPS/RAM/battery remain NOT_VERIFIED. Server logs cannot establish that every client is error-free.

Rollback code target is `dpl_E2xkWqTK1GugLeKkFfv5h5TxTJJw` / `88398bc135b3f3297f56778510d7c965d8a29f37`. Its V6 reader cannot read V7 saves; preserve V7 data before any authorized rollback.

This receipt commit changes documentation only. All CI and runtime evidence above refers to the immutable release source SHA, not this later documentation commit. `main` remains `f755eec6d586f13d57df3da1265fd49afa946d04`; ChatGPT Sites STABLE was not changed.
