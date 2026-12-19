# v270 runtime/cache refactor

Baseline: main b124842 (deployed v269). Gameplay rules, collision maps, purchased art and UI layout are unchanged.

Map tiles, prefetch, roofs and floor-cache ownership moved out of `30_state.js` into `render/map_cache.js`. `runtime/canvas_cache.js` provides an independently tested byte/count LRU with explicit backing-store disposal. Every production floor invalidation and static-light composite invalidation now uses its common disposal path, including delayed art, lighting changes and checkpoint restoration. Scene changes release the preceding map/underground tiles, floors, roofs, facade and roof-prop canvases, and clear the old roof/facade owner lists.

On a coarse-pointer device the visited-floor cache has an 8-image / 8,388,608-pixel (32 MiB estimated RGBA) budget. Desktop uses 16 images / 64 MiB. A single image larger than its budget remains drawable and is evicted when another image replaces it. The active floor reuses its canvas. Retired lazy maps cannot rebake a discarded image.

Ambient chat candidates are sorted only after cooldown/active-chat eligibility is known. A frozen v269 reference confirms identical pair, cooldown and RNG ordering in 60 seeded multi-floor/security scenarios. Store signs use their actual board/glow extents for culling rather than the building width as a radius in both axes; one-floor upper glow and tall projecting signs remain visible.

## Measurement and limits

Headless system Chromium, 390×844 touch emulation, DPR 1, fixed seed 81723, 449 free-city actors, 3.5-second warmup and an 8-second sample with CDP CPU profiling:

| Metric | v269 | Refactored |
|---|---:|---:|
| Update median | 3.6 ms | 3.4 ms |
| Update p95 | 7.1 ms | 6.2 ms |
| Render median | 5.8 ms | 5.8 ms |
| Render p95 | 12.9 ms | 13.5 ms |
| Longest render | 100.6 ms | 49.7 ms |
| Observed frames | 451 | 465 |
| Entry to running free city | 4.88 s | 4.51 s |

These short samples vary with asynchronous sprite preparation and idle warming. They show no material median rendering gain; they are not physical-handset FPS or memory measurements, and do not establish a reliable reduction in the worst stall.

The stronger result is controlled cache ownership: after requesting the same 12 building-floor images, live floor backing stores fell from 12,745,728 to 8,644,608 estimated RGBA bytes (12 to 8 images). On the next real stage start, the test-held references to old floors/roofs still had allocated dimensions in v269; all had zero dimensions after the refactor. Holding references intentionally makes explicit disposal observable. These are canvas dimension estimates, not an OS/GPU memory trace.

## Verification

- Eight build/package checks; module ownership and runtime order.
- Generic canvas LRU/count/bytes/replacement/oversize/clear tests; map, floor, roof, facade and per-floor lighting disposal; gameplay-state isolation.
- Existing visible-tile/prefetch and empty-pixel regressions; 2,470 furniture boundary cases; 20 physical interaction groups.
- Native browser scene transitions, bounded visited floors and warm-floor identity.
- PC/touch checkpoint/replay flow, nine-episode purchased-art/world invariants, delayed atlas repaint and standalone purchased-prop contracts.
- PC/touch wall/furniture/torch/door lighting, floor height cues, and v269 warrant/mobile/case/episode UI regressions.

Run `node tests/integration/canvas_cache.cjs`, `node tests/integration/ambient_chats.cjs`, `node tests/integration/sign_culling.cjs`, or the normal fast runner. `tests/rev/t_render_cache_lifecycle.py` exercises real browser ownership. For a new comparable sample after building, run `python3 tools/profile_runtime.py --label current --cpu-profile`; JSON and an optional CPU profile go to `build/runtime-profile/`.
