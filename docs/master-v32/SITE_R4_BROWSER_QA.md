# Site R4 browser QA — 0.4.27-site-r4-r1

## Result and source

**PASS: 88/88 top-level browser checks, with all 17 nested real IndexedDB migration scenarios passing.** No page errors were reported by the runner. Execution used a fresh synthetic account scope, a separate top-level writer peer tab, and the actual Site candidate runtime. Existing player namespaces were not read or reset.

- SOURCE_SHA: `c51fe5c211334f3ef6fe8a102e3bbd89ad88ff7b`.
- Execution: `2026-12-11T02:03:12.175Z`–`2026-12-11T02:04:46.619Z` (09:03:12–09:04:46 on 11 December 2026, UTC+7).
- Browser: cloud Chromium156 onLinux through CUA, serving the local Site QA host.
- Runtime sourceStart and sourceEnd both recorded the same sourceSHA and609-file digest `9e9a790ce7649b4f120a6b208df7859f5df7d258f7c8f84dead999b6fb08e8ee`.
- Browser HTTP verified all 608 files declared by the final manifest, including exact byte counts and SHA256 values. Manifest runtime digest: `07329e1d96116cb1f158d0db53bbfd99b6007603904e0ecbed289ef436cf6215`. The direct609-file digest also includes `release.json`, which does not list itself in its declared 608-file manifest.
- QA harness SHA256: `a232a6ce3a5013659cf287347b50aca012a1adbd9139d31a1e7d2c96b5ada213`.
- Storage helper SHA256: `381cd9607ce3e3398d1a0da3aa4391f1bde529746b2751b8ffa4e2eea9c6d986`.

## Verified behavior

| Area | Evidence |
|---|---|
| SaveV8 / DB3 | Real IndexedDB stores, concurrent20writes, atomic quota rollback and retry, duplicate operation receipts, stale revision refusal, backup recovery, future-version write refusal, raw import archive and unknown fields. |
| Multiple tabs | Two top-level documents; live writer conflict, takeover epoch1→2, stale writer fence. |
| Story migration | Version1→2 runs inside real IndexedDB transactions; exact pre-upgrade envelope is archived once, failed commit leaves primary/backup/receipts unchanged, replay is idempotent. Existing .04 entitlement remains. New .04 needs canonical campaign .20; provisioned .20 claim commits and pays once. |
| UI import and reload | Game boots and creates a synthetic character. Actual DOM preview imports a new slot, retains the original, and preserves raw source. Reload retains selected character and previous claim. |
| Responsive layout | All16routes at320,375,768,1366CSSpixels, totaling 64checks. Twenty battle controls render at all four widths without horizontal document overflow. |
| Assets | All377 mappedSVGs decode. Overlay badge and failed-source glyph fallback remain. Existing NPCguideWebP is256×256 intrinsically in64pxcard and retains fallback. Bag modal and cached reopen verified at320/375. |
| PWA |186eager shell paths;377SVG+44WebP lazy paths; identity endpoint excluded from cache. An untouchedSVG enters cache only after demand. Simulated prefix-specific origin failure serves cached modules, locks fresh navigation, and retains the synthetic save. |
| Runtime bytes | Every608 declared runtime asset matches browser HTTP size and SHA256, and release identity matches 0.4.27-site-r4-r1. |

## Baseline preserved and harness corrections

The initial run remains in `SITE_R4_BROWSER_BASELINE_01.json`:84 PASS / 4 FAIL. It is not relabeled as passing. No runtime changes were made between that run and the final 88 PASS result.

1. The storage helper button existed before its module attached a listener. The live frame remained “Not started”. A readiness marker now follows listener registration; the parent waits for that marker. The final run completed all 17 scenarios.
2. The fork import selector and text differed from Site. The harness now uses Site’s `importConfirm` action and “Xem trước bản nhập” title. The rerun exercised preview and actual persistence successfully.
3. Reload readiness could match the old document. The harness now awaits the iframe load event installed before reload, then checks the new document and route. The320overview check and all other route widths passed.
4. Site battle cells are `.master-enemy-cell`, confirmed in live DOM with twenty `masterEnemyDetail` controls. The corrected selector verified all twenty at four widths.

The final runner also captures actual URL, heading, modal actions and migration helper state on failure. Runtime source was frozen throughout. These QA-only changes are tracked separately by their hashes.

## Limits and release status

The 64 responsive checks use iframe CSS viewports; physical Android/iOS, Safari and Firefox were not tested. Quota failure is intentionally injected, while the transaction and rollback are real. The outage is an intentional server-side connection failure limited to the synthetic QA prefix; physical airplane mode and service-worker upgrades across released versions remain unverified. Story prerequisites and twenty-enemy battles use provisioned fixtures and do not prove natural progression or long-term economy balance.

The console snapshot returned 40 extension metadata errors and no non-extension warning/error entries. This describes only returned entries. The runner’s own page-error collection was empty.

This result applies to source c51 and does not claim that the official Site was published. Protected Vercel Preview gameplay and separate newer portrait/puppet changes are outside this run. Full-project gates remain subject to the authoritative backlog and release checks.

## Evidence files

- `SITE_R4_BROWSER_QA.json`: complete structured 88-check report and 17 nested scenarios.
- `SITE_R4_BROWSER_QA_OBSERVATION.json`: execution provenance, source binding, hashes, baseline corrections and limits.
- `SITE_R4_BROWSER_BASELINE_01.json`: unchanged84 PASS / 4 FAIL baseline.
