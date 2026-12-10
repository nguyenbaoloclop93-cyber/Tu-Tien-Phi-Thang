# First v0.5.0 CI candidate — historical evidence

Source: `51e18433ce1133161c857c9fceeb9bfa6931fe79`.

[Run 48460961515](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48460961515) is retained as the first exact-source attempt. It is not a release acceptance run.

The Node suite and reproducible source build passed. All 305 archived files match the remote Git tree by blob SHA. Performance provenance passed, but cold boot and JS heap did not meet their required reductions. The complete measured output is retained in `performance-gate.json`.

G8 exposed a QA synchronization defect after a successful V3 advancement and reload. Playwright 1.56.1 tests the truthiness of the returned Promise before it resolves; an async predicate that resolves to false can finish the wait without polling again. A targeted real-browser reproduction confirmed that behavior. A Node-side polling helper was verified locally without changing runtime, predicates, assertions, timeouts or performance workloads. G8 95, OPT 186, sect 51, recovery 41 and action-efficiency 23 checks passed with Playwright 1.56.1. The separate helper proof passed 8 checks. The affected browser suites and final cleanup still require the next exact-source run.

The interim receipt records job results and explicitly separates reported PASS from final acceptance. Economy simulations do not use this browser wait mechanism. Pending matrix jobs are not presented as completed evidence.

No Preview, Beta, main or STABLE update was made from this attempt.
