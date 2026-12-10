# Final exact-source CI evidence — V0.5.0 candidate

Source: `4ccf96d5e8a4ab217036884f056464a06aff50f4`.

[Run 48462834195](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48462834195) completed with **16 successful jobs and one failed performance job**. Overall CI is **failure**. No Preview or Beta was deployed.

- Node 674/674, reproducible maintained assets and all 311 archived source blob hashes passed.
- Six browser jobs passed 392 gameplay checks plus eight separately reported harness checks.
- All 60 natural OPT cases completed 1,095 days; all 24 offline cases passed. CI verifier and independent downloaded-file verification agree on 67 files and 60 inline/standalone identities.
- Sect/legacy/EXP workloads passed within the scopes in `economy-review.json`. Natural matrix PASS does not imply all policies reach the final realm.
- Performance provenance and four of six targets passed. Cold boot and retained JS heap did not meet requirements. No workload/threshold was relaxed.

`ci-run.json` records actual job status/times and all 17 artifact digests. `config-provenance.json` explains configuration hash scopes. Source, browser, economy and performance reports remain distinct.

The `auto04-local` folder is an archived supplemental proof executed after source CI, on runtime bytes matched before/after to that source. Its five cases/77 assertions are **local**, with `ciExecuted:false`; they are not included in the CI browser count. The combined offline matrix's AUTO-04 counter remains zero in its original report.

`live-target-final.json` and `beta-public-final.json` record the unchanged existing Beta/main at handover. The recovery plan is a read/export preservation path and has no actual recovery deployment ID. A docs-only receipt commit after the tested source records these outcomes; it does not change the tested game runtime.
