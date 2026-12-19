# v271: bounded roof props and demand rendering while paused

Fixes the two v270 review findings. Roof-prop images now use a byte/count LRU with explicit backing-store disposal: 16 MiB / 24 images for coarse pointers and 32 MiB / 48 images for desktop. As with the floor pool, one necessary oversized image can exceed the budget until another image replaces it. Eviction clears the building reference, and base-roof eviction, atlas refresh and scene replacement all use the same removal path. `renderCacheInfo().roofProps` reports entries, pixels, estimated RGBA bytes and budgets.

Paused worlds settle one frame, then preserve it until their scene, viewport, zoom, floor/map invalidation or a world image's load/error changes. World images use a small event-listener factory that preserves their existing atlas callbacks; dynamic NPC sources use the same factory. Resuming returns to normal rendering with the usual bounded simulation steps. Dialogue, tactical inspection and normal play retain their active frame cadence. RAF still services lightweight UI/events; this change removes repeated world drawing, not all paused JavaScript work.

## Controlled reproduction

System Chromium, 390×844 touch emulation, DPR 1. `before.json` is the preceding local v270 review; `after.json` repeats its first 90 free-city building prop renders. This fixture calls production rendering helpers rather than walking a character across 90 buildings. RGBA bytes are canvas width × height × 4 estimates, not physical GPU/process memory.

| Metric | v270 | v271 |
|---|---:|---:|
| Roof props after 30 buildings | 21,989,376 B / 32 images | 16,275,456 B / 24 images |
| Roof props after 60 buildings | 37,195,776 B / 60 images | 13,510,656 B / 24 images |
| Roof props after 90 buildings | 62,115,840 B / 90 images | 15,916,032 B / 19 images |
| World draws in a settled 3-second pause | 174 | 0 |
| World draws in a settled 3-second skill overlay | 181 | 0 |

Discarded props rebuild on revisit and the next draw reuses them. Scene replacement zeroes every test-held old prop canvas. Resizing a paused view and dispatching the production office-atlas load event each redraw once, then settle at zero repeated draws without advancing game time or the camera. The atlas check exercises its actual event handlers; it is not a new network download. Resume produced 47 drawn frames in the short sample and advanced game time normally. No physical-handset FPS, battery or thermal claim is made.

## Verification

- Eight build/package checks; module ownership and shared release/preview document.
- Canvas byte/count LRU, explicit removal, roof-prop ownership and base-roof disposal; render-demand coalescing, scene/pause/resume transitions and preserved image callbacks.
- Existing visible-tile/prefetch, 2,470 furniture-boundary, sprite-source, sign-culling and 60 seeded ambient-chat scenarios; 20 physical-interaction groups.
- Browser: new render-stability reproduction; existing render-cache lifecycle, PC/touch checkpoint replay, delayed art, purchased props, surface lighting, review HUD/skills, mobile flow and city-exterior/fallback checks.
- Packaged release: all 13 checked HTML/script/font/version hashes match; native desktop keyboard and touch movement, objective inspection pause/resume, title/restart and custom UI font pass.
