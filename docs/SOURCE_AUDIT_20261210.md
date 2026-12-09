# Source provenance audit — Tu Tiên Phi Thăng

Checked 2026-12-10 Asia/Saigon. Read-only remote audit; no deploy or ref mutation.

## Verified remote refs

| Branch | HEAD |
|---|---|
| development/consolidated-source | caddce14d41f2504c23c9812c8611a7399cf057c |
| feature/ttpt-ux-002-xianlu | caddce14d41f2504c23c9812c8611a7399cf057c |
| main | f755eec6d586f13d57df3da1265fd49afa946d04 |
| qa/gateh-qi-v6-integration | 384453c6e5d645ac8150d268e1c4c964fff48e99 |
| qa/gateh-v040-migration | ca4e070237a17d5565d366364f8078d75e21cd6c |
| qa/qi-accumulation-v2 | 88398bc135b3f3297f56778510d7c965d8a29f37 |
| development/v0.4.3 | b604b344ef3c3fbf7158ca92001278a7b5ce1cee |
| beta/player-release | 0eae390dbb4fddbf664d31cc1cadb64f706b2738 |
| beta/vercel-standalone | e5e2f7c1788add4ac3c799edc8188aabecdcf983 |
| qa/v0.4.1-rc.3 | 3aad5e67e9ec140b6945cf1a0bf43b7ced8badb9 |
| development/sandbox-v1 | d7aecdafd6a5805a74ddcd7be81891284949fae3 |
| feature/ascension-gates | 9b5e9e6419ec1dfe11f3b0b38e6f8a0758f71f8c |
| development/v0.4.1-g4 | 6259d390906d7a143fd477010f7f076631d224da |
| development/v0.4.1-g8-receipt-fix | 910c6dd6ef5025ea6458fd40177227590cd00b40 |

## Independent CI

- UX002 runtime 705001944bda91bcf81da02585a3b5bf220b6f30: [Player Beta CI48348277010](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48348277010) completed success.
- Consolidation base caddce14: no push workflow run; docs-only receipt after runtime7050019. Do not attribute old CI to future consolidation code.
- Gate H integration384453c6: [Player Beta CI48356015931](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48356015931) and [G8 QA48356016405](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48356016405) completed success.
- EXP001V2 88398bc: Player CI48327466213 + G8 CI48327466539 completed success.

## Live deployment

Vercel lookup of public beta returned dpl_HytgNojn1EmcbedpWoRKigUx7sxs, READY, source705001944bda91bcf81da02585a3b5bf220b6f30, branch feature/ttpt-ux-002-xianlu. Beta target=production is project-beta only; no change to STABLE. Receipt confirms save7, V6 carry*100 once; V6 rollback reader must not be applied to V7 data.

## Files to consolidate and exclude

- GateH integration contains unique synthetic actual-STABLE fixtures, tests/gateh-real-stable040.test.js, qa/gateh-browser.mjs and historic reports. Preserve/adapt expectations to V7 rather than downgrade runtime. Merge runner imports, not entire older runner.
- Existing UX002 already contains tests/release-balance.test.js exactly same Git blob SHA2cdccc4ae8077a55a2aece8e5528e6459237a7e7 as sandbox branch. No merge needed.
- Sandbox runtime injection in dist/app.js/session.js/start.js and dist/game/sandbox.js is development-only. Player Beta CI explicitly excludes it; retain historic branch/ref until separately archived. Do not merge developer tool into player runtime.
- qa/v0.4.1-rc.3 contains historic QA_G8_RELEASE_DECISION.md and qa/G8_RELEASE_GATE.json absent from base; preserve as history if branch is later removed. Existing browser/economy runners are newer.
- main diverges only old CI file28lines; current base already has newer CI1379bytes. Do not merge main.
- V0.4.3 is 2commits ahead, files only docs/APPROVED_SPEC_V043.md (7lines) and docs/CHECKPOINT_V043.json (42lines). No runtime code. Exclude as instructed.
- beta/player-release, beta/vercel-standalone, development/v0.4.1-g4, development/v0.4.1-g8-receipt-fix, feature/ascension-gates and qa/qi-accumulation-v2 are ancestors; retain protected beta/rollback refs.

## Workflow cleanup

- Base Player Beta CI does not run on development/consolidated-source yet. Add new branch trigger for full QA.
- Existing ci.yml archives under obsolete V0.4.1-rc.3 label; replace with version/source-aware naming.
- import-g4.yml is historical one-off contents:write workflow. Current development branch does not trigger it; can remove from consolidation after recording historic blob866dca02627fb839d31edf98995f710895603b9f.
- Base lacks vercel.json. Add deploymentEnabled:false (as GateH branch) before pushing changes, respecting no-deploy.

## Local snapshot provenance

Remote base tree caddce14 had187entries including172blobs; no AGENTS.md. Local old UX002 extract had137files corresponding to tracked blobs:28exact,109with only one extra terminal newline,35missing documents/workflows, zero other differences. Full expected tree saved source-tree.json. Root has rebuilt exact172blob base in consolidated workspace.

## Approved expansion state

Current repo documents include APPROVED_SPEC_TTPT_EXP_001_V2.md and APPROVED_SPEC_TTPT_UX_002.md only. No EXP002R2 spec or runtime exists at base. Runtime version0.4.2-beta.1/save7. R2 must be materialized from user's approved conversation scope and implemented; cannot claim V0.4.4 complete on this source.

