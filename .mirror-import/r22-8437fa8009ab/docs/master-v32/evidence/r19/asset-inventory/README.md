# R19 asset identity and binding evidence

SOURCE `3e2439111e1a1b553eff0924642a6793af61d1c9`; comparison runtime SOURCE `935d38f8d66cffc48350d21699ec318f304dde7d`, inventory committed at `f1fc8031bb65d58fd5480cfa0f99ed8b55a018e1`.

Fresh imports verify 3,591 logical bindings and 213 owner files. All 431 images (377 SVG, 52 WebP, 2 PNG) and two fonts match the previous source exactly. The single new owner is the village dialogue module; automation and campaign catalog changed. No art path or displayed label changed. NPC catalog content changes reflect only the four reviewed dialogue arrays.

The complete inventory is the gzip file; DURABLE_ARTIFACT_MAP.json binds its compressed and uncompressed bytes, the summary and reproduction scripts. The preserved R15 XML/pixel decode evidence is reused only after matching every image path, size and SHA-256. No new browser decoding, HTTP/cache validation, physical-device observation or entire Asset Pack acceptance is claimed.

Reproduce with `node audit-runtime.mjs <checkout> 3e2439111e1a1b553eff0924642a6793af61d1c9 <new-output-directory> 935d38f8d66cffc48350d21699ec318f304dde7d`. The source checkout must match the frozen runtime and include the committed historical evidence. The two scripts retain the previous audit logic; only release labels and exact previous-source locators changed. Existing output files are preserved.
