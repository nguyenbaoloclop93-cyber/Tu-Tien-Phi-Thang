# R15 verified checkpoint

Frozen source `4dbaa685191e9fa0aad9d9a439d90fb469590cf2`; runtime `f3c696ed1dcc5b703329784385a0bdb2e879de57ad30c1102aa3dff8d1e4ed27`.

1236/1236 Node, 8445 Worker checks and 141/141 actual Chromium groups passed. Browser run used the exclusive synthetic scope `6ba07712bb7084ff` with a separate top-level writer peer; runtime, HEAD and all harness hashes remained unchanged. The four added groups verify canonical root/cast ownership, whole/split IndexedDB parity, late transaction rollback and retry/dedup, legacy completed items, import ownership and future-primary refusal.

Native development readback is this frozen source. Protected native main remains `89f45f209d249941141a7fed73ecb0fa2028c831`. Private R14.1 is deployed; private R15 upgrade is pending. GitHub fullsource transfer/CI is still in progress.

The UI audio module and its harness are byte-identical to R14.1; that earlier trusted-gesture report is retained under its original source. No new R15 trusted-audio run or combat mixer is claimed. No acoustic/device/performance or full400 acceptance is inferred. No player data was accessed.

Evidence: `SITE_R15_NODE_QA.json`, `SITE_R15_NODE_QA.log`, `SITE_R15_WORKER_QA.json`, `SITE_R4_R15_BROWSER_QA.json`, and preserved first-run failure/targeted regression reports.
