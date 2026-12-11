# Original Vạn Thú Chi Vương portrait

Task `ASSET-SITE-HYDRA-001`, base `db0c07c5b408b8e5ef7af0ae5f424b360879821c`.

The existing Vạn Thú Cốc boss `hydra` had only the shared water glyph. One original illustration now supplies its exact portrait: three serpent heads over the marsh, with venom and frost matching the existing enemy description. The source was generated with the built-in image tool and kept unchanged at 1254 × 1254 pixels. Its full prompt and file hashes are recorded. The runtime image is a 256 × 256 WebP, 23,088 bytes, encoded at quality86/method6. Root and the asset reviewer inspected both original and runtime images. Actual32/64pixel UI inspection remains a browser gate.

Only the exact enemy portrait map and this new image change runtime presentation. The existing fallback water glyph stays available during load or errors. The current R12 renderers carry the image into the selected fighter, focused active fighter, enemy grid/details and codex frame; no duplicate render path or action is introduced. There are now five dedicated enemy portraits and seven entity portraits used by the codex. This does not imply that the remaining 295 enemies have dedicated art.

## Verification

Five new tests and seventeen related existing tests pass, twenty-two in total. The tests retain all 300 enemy contracts,55area contracts,550quest mechanical records and200NPCrecords. All299other enemy art bindings remain exact. All429previous images—including377SVG and50WebP—retain their file hashes.

Twelve actual-render cases cover selected/active/grid/detail views at1/2/20opponents. Six more cover unseen/seen/claimed codex list/details. Removing only the new hydra image layer recovers every previous HTML byte and complete character state. The canonical codex claim retains its existing reward, RNG and replay refusal. Provisioned fixtures verify presentation and controller behavior; they do not certify naturally earned progression or balance.

The original historical baseline files are unchanged. Existing tests are extended for exactly one new preferred image; all other identities and old portraits remain checked. Runtime integration must refresh release hashes and the service worker's lazy asset list, update the explicit WebP count50→51, then run browser decoding, fallback, cache and mobile checks on a frozen source. No production publication has occurred.
