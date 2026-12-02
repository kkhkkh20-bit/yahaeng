# v272 interface finish

Direction: keep the approved 야행 wordmark, existing Seoul rooftop art and circular prerequisite tree. Use one warm ivory departure action, an ink secondary surface, restrained steel rules and a consistent Korean type hierarchy across the title, briefing, skills, organization, settings, pause, dialogue and field HUD.

The campaign now owns the filled title action; free mode is a shorter secondary row. Original bevelled SVG frames are replaced by 26 authored states with small fixed corner cuts. Settings, map and skill sections use fewer nested frames. Briefing objectives read as compact rows while the full map and departure action stay visible. Skill graph structure, 27 nodes and 24 prerequisite edges remain; large PC views get clearer 52px nodes and 14px labels. Learned, available, locked, hover and pressed states remain distinct. Pause gains its own heading; equipment chips no longer show through menu overlays. HUD positions and touch orbit geometry retain their existing behavior.

Body and control text uses the existing IBM Plex Sans KR regular/semibold files. Display headings use the existing Black Han Sans subset; the new pause heading is included so it cannot silently mix fallback glyphs. The subset tool verifies the exact 야행 wordmark outlines are unchanged. Existing character art, world art, map geometry, gameplay/save rules and v271 render-demand/cache behavior are retained.

## Source and provenance

- `src/interface-finish.css`: shared finish and responsive constraints; included by the normal build.
- `tools/art/build_interface_frames.py`: deterministic original SVG authoring source, no external or generated raster material.
- `src/art/hud/frames/interface-v272.json`: palette, authoring and states.
- `tools/subset_title_font.py`: bounded display labels from the existing OFL font.
- Images here are browser captures of actual production CSS. Screens with mission/skill fixtures and frozen RAF document presentation, not mission completion. Before/after review captures for four sizes live under `build/interface-v272/`.

## Review and verification

Visually inspected title, briefing, locked/earned skills, organization, settings, HUD, pause and dialogue. Sizes: 1440×900 PC, 390×844 portrait, 320×568 small phone and 844×390 landscape; title layout additionally checked at 390×640, 568×320 and 320×480. Repaired the narrow briefing button label and short-landscape dialogue/briefing overflow found during review.

- Eight build/package ownership checks.
- Front-end first/returning-save layout checks: all displayed menu actions are reachable, at least 44px high and within the viewport.
- `t_brief_one_page`: eight mission sheets at five sizes, full map and actions without page scroll; intel focus/Escape/Space, checkpoint and native departure.
- `t_skill_tree_finish`: original graph, touch targets, state/effect/cost, prerequisites, focus trapping, purchase and refund at five sizes.
- `t_settings_finish`: native range keys, mute, stored settings, actual font faces, scrolling, controls and pause/menu returns at five sizes.
- `t_dialogue_proportions`: normal/ink tones at six sizes; stable typing bounds, portrait/text/footer alignment, scroll without advance, deliberate tap/Space, portrait-free notes.
- Touch geometry, warrant/camera/episode/knowledge presentation, native mobile flow, interface/fallback font boot and v271 paused-world/cache stability regressions pass.

This is an interface release, not new art for the game world or a claim of physical-phone performance improvement.

The final packaged release passes all 13 checked HTML/script/font/version hashes, native keyboard/touch movement, objective inspection pause/resume, menu/restart and actual custom-font verification.
