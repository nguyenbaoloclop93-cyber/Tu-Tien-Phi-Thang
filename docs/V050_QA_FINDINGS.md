# V0.5.0 — QA findings and decisions

All data is synthetic. This document records findings, not release approval.

## Resolved during implementation

- **SECT-P2-001 — cultivation task partial minute**: 59 seconds before acceptance could count toward the required five minutes after acceptance. Independent review reproduced a claim at 241 seconds. Core now records exact cumulative cultivation milliseconds; the regression rejects 241000 and 299999 ms and accepts 300000 ms.
- **SECT-P2-002 — stale version identity in tests**: two inherited tests pinned `0.4.5-beta.1`. Release identity tests now compare runtime with package version and Service Worker release identity. Save version remains fixed at 8.

## In progress

- **FOUNDATION-F-001 — cold boot and heap**: unchanged inherited workload measured baseline V0.4.4 vs first V0.5 candidate. Boot 1768.8→1689.2 ms (4.5% reduction; required 30%); heap 4233276→4467040 bytes (5.5% increase; required 20% reduction). Focused lazy loading of legacy screens/controllers is being implemented; no PASS is claimed.
- **SECT-P2-003 — reader tab controls**: writes were already blocked by writer fencing, but mutation buttons on the new sect screen remained visually enabled for reader tabs. UI receives readonly context and must disable them; browser QA will verify state remains unchanged.

## Diagnostic measurements, before final source freeze

- Offline settlement median: baseline 2.144 ms, candidate 0.816 ms (61.9% reduction).
- Heavy log render median: baseline 21.974 ms, candidate 3.153 ms (85.7% reduction).
- Idle save writes: 9→2 (77.8% reduction).
- These are diagnostic local measurements with the original workloads. Exact candidate SHA and final CI evidence will be recorded after source freeze.
