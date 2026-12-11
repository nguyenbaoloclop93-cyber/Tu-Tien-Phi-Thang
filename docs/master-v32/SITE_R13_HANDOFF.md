# Site R13 implementation handoff — browser acceptance blocked

## Frozen source and implemented scope

Source `b6100cf2c5bf95fffecf2caa92ecc6b344f27126` integrates four reviewed components: account/character map pins, twenty authored existing Vạn Thú Cốc main quests, the original Hydra portrait, and historical queue material lots. Runtime implementation precedes the R12 evidence-only merge; no R12 production or stress proof is reassigned to R13.

The release is `0.4.27-site-r4-r13`. All 1,156 Node tests pass, lint covers 326 modules and 1,214 imports, build verifies 1,302 references and packages 627 runtime files, and 8,289 local generated-Worker checks pass. The 134-group browser harness is frozen at SHA-256 `7103fad6b0531f019cb8bfadee5045711293a3de57855e06ab65062d6c4ed05d`. Node fixture preflight is 5/5; this is not actual browser or IndexedDB evidence.

## Actual browser blocker

The supported managed Preview returned a page for source `458681ee4b5ba2012dd72f4cb8c0fadeeae7bf4a`, with a different harness, 638 runtime files and 137 expected groups. A run occurred before the mismatch was recognized. Its 125 passed / 12 failed groups belong to that served source: they are neither an R13 pass nor evidence of an R13 runtime failure. Sanitized expected/observed bindings and hashes of the preserved raw evidence are recorded in `evidence/r13/R13_PREVIEW_BINDING_SANITIZED.json`; raw synthetic state and screenshot remain outside Git.

Supported diagnostics confirmed the configured absolute R13 dev script, stopped daemon, no local QA process and connection refusal after stop. The source mismatch cause remains undetermined. No database or cache was cleared, no alternate port/server or proxy was used, and no production destination changed. Browser acceptance is **BLOCKED / NOT_VERIFIED**. A later run requires evidence of supported recovery, exact live source/harness/runtime binding and a fresh synthetic namespace before clicking Run.

## Integrity and remaining acceptance

Save version 8, DB3, optimization version 6, old IDs and all 550 quest mechanical records are retained. The new twenty texts bring authored existing main texts to 80; editorial acceptance for 470 other quest records is still uncertified. The original 377 SVGs and all previous 429 physical images are unchanged; Hydra adds one WebP, making 430 physical images. These counts are not a claim of complete unique artwork or complete narrative acceptance.

The semantic index retains the immutable 400-record audit and now tracks 31 scoped implementation deltas. The four R13 deltas are integrated and locally tested, but remain blocked on actual browser acceptance. Missing historical policy/crosswalk, natural long-term balance and full performance acceptance remain open.

## Protected targets and fallback

Nothing is published. Native `main` remains `89f45f209d249941141a7fed73ecb0fa2028c831`, the existing Site remains version 13, and GitHub main, Beta and STABLE remain protected. No GitHub CI result is assigned to the native Site checkout, which has no configured remote CI.

The verified fallback remains R12: functional source `db0c07c5b408b8e5ef7af0ae5f424b360879821c`, corrected stress source `6b29c76c45fd0a9fb4760f4abde6d8e579cdaeb2`, evidence head `bd7b0cded408c92f1cfe9956dbd312f220d623d2`. Its 130/130 functional browser groups and six scoped stress measurements remain historical proofs of those exact sources.

## Independent next work

Continue audio QA preparation and the confirmed AUTO-02 Qi-reserve correction in isolated worktrees. Reconcile the advertised parallel development branches before importing overlapping changes. Do not publish until required browser/source gates and the protected destination conflict are resolved.
