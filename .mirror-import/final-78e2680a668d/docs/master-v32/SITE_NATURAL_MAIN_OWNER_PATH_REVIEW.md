# Natural main journey — preserved owner-path evidence

The original headless journey completed all 220 main objectives in catalog order
from a fresh normal character, using runtime
`2f0efcc1f8ad90eb732c00c91eaa30b92f24b4c0`. The exact original harness has SHA256
`660abcafe17aaf64570e08c2f90101be79bb65bd36c3ab950849867213c32ee1`; its report has
SHA256 `e620280d4faab2ec8ff14c246abf2ada65227ad667457c58d170fb443653e78b`.
The archived harness, complete synthetic report and console log are preserved in
`evidence/natural-main/OWNER_PATH_HARNESS.txt`, `OWNER_PATH_220_REPORT.json` and
`OWNER_PATH_220_RUN.log`. Later controller work must not relabel this evidence.

## Verified result

Independent read-only review checked the complete harness, the actual owners and
native controller wrappers, plus report consistency. All 220 claim IDs are unique
and exactly follow the catalog order; all 11 chapter endpoints are complete. The
final synthetic character passes the strict reader unchanged and its hash matches
the report and last trace record. The 3,140 trace entries have consistent indices,
timestamps, stages, wins and nonnegative stone balances. Their 1,853 virtual
advance intervals sum to 5,056,274,000 ms. This duration is not a human play or
economy estimate. The run includes 113 wins and one recorded boss loss.

The character starts with the normal origin's 12 stones and one herb. Source
inspection found no resource grants, level overrides, enemy overrides or direct
quest-counter assignments in the harness. Stone trace accounting balances:
12 initial + 9,050 main rewards + 1,232 world-trial rewards + 3,985 advance net
minus 75 ordinary-shop, 2,130 guild and 6,218 breakthrough spending = 5,856 final.
The review did not independently replay all 3,140 state hashes.

## Four limits on the original path

1. The 570 breakthrough calls use the actual recorded engine owner directly,
   without manual prepare, attempt and stabilize controller commands.
2. The 1,853 waits call `advance(..., false)` directly. They do not test
   `settleSlot` selection of offline settlement for a gap over 15 seconds.
3. The 15 guild purchases use real offer/quote/trade guards, but omit the
   `trades.command` revision/receipt wrapper used by the native trade controller.
4. The QA policy chooses the correct ascent option and cheapest eligible guild.
   It does not model user knowledge, navigation, mistakes or pacing.

Accordingly this is a **bounded headless owner-path reachability result**. It is
not real IndexedDB, writer-lease, native UI, full 220 acceptance, economy-balance
or full Master/R4 acceptance. The original comment describing a non-full run is
retained verbatim in its archived bytes; the explicit report scope and this
review describe the actual eleven-chapter result.

## Earlier QA controller failures

`INITIAL_VITALS_ADAPTER_FAILURE.log` preserves the strict-reader diagnostic from
a quick-equip wrapper that omitted `normalizeVitals`. The real adventure
controller already normalizes; the correction changed QA only. A complete
pre-fix harness hash for this earliest diagnostic is not established here.

`CONTROLLER_BEFORE_GUILD_SOURCE.txt` hashes to
`480ab134484208052cc7bcfcc7d67038feb06e28762f51a21a48f9fdaaa29064`, matching
`INITIAL_CONTROLLER_FINDINGS.json`. Its 8,000-action limit came from trying the
ordinary shop for a guild-only gate pill, then continuing to gather. The runtime
guidance already points to the guild market. This is retained as controller
failure evidence, not a game softlock or pacing result.

`evidence/natural-main/OWNER_PATH_220_INDEPENDENT_REVIEW.json` records exact
artifact hashes, verification scope, accounting and limitations.
