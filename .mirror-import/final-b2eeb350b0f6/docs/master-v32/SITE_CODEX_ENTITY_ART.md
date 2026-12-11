# Existing portraits in the codex

Task: `SITE-CODEX-ENTITY-ART-01` · base `639bf1bb33b389aabd010ee3496f1664efd57bc2`.

The codex previously rendered generic glyphs even for six catalog entities with existing exact illustrations: Sơn Trư Vương, Thanh Vân Yêu Hoàng, Xích Viêm Ma Hoàng, Thiên Kiếp Hóa Thân, Thanh Vân Linh Hồ and Mộc Ngẫu Cơ Quan. This patch maps the existing enemy, beast and puppet codex categories to the shared art registry. A small frame helper keeps the original emblem, rarity ring and claimed badge, then uses the already installed image load/error/cache lifecycle. Unillustrated entities keep their exact previous glyph output. No image is generated or replaced.

## Verification

The five focused tests reproduce four pre-patch failures and pass after the change. All 41 affected tests pass, including existing item art, skill art, cache and fallback checks. All 1,637 codex records are checked for category identity and unchanged fallback; the 377 item image bindings remain. Thirty-six actual list/detail states for the six targets retain every prior byte after removing only the new image layer and wrapper. Six canonical reward-control comparisons retain the complete character state, rewards, RNG and repeat-claim refusal. Strict Save8/DB3 validation remains. Lint checks 306 JavaScript modules and 1,183 relative imports.

These are Node checks against synthetic initialized characters. Browser image decoding, cached reload, failure fallback, badge visibility and narrow-screen layout are pending integrated R12 verification. The existing codex synchronization policy is unchanged. The component does not certify a complete release or natural gameplay progression.

## Ownership and rollback

Runtime ownership is limited to `dist/ui/art.js` and `dist/ui/master-art.js`; the codex renderer/controller, gameplay directory, catalogs, schema and asset bytes are unchanged. Rollback is removal of this isolated component on the development branch; no production rollback has occurred. Structured QA and immutable pre-change markup fingerprints are retained alongside the code. Raw test-console logs remain transient working evidence and are not included in the commit.
