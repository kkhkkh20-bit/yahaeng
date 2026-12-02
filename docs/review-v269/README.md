# v269 review fixes

The review of deployed v268 found a zero-warrant display that looked fully wanted, excessive mobile radio space, mixed episode numbering, overlapping skill badges, repeated unknown identities and similar room compositions.

- Zero warrants hide the warrant chip; stages 1–5 render exactly their active stars with an accessible state label. Return to zero clears the stars. Actual police/reporting logic is unchanged.
- Compact live radio retains all text at 13 px while removing its portrait/header; mission inspection still shows the full transmission. The camera anchors the player between status and controls and smoothly leads walking direction. Driving and scoped camera lead keep their existing rules.
- Briefing, pause and skill reward headings use the canonical episode sequence. Internal stage IDs, save keys, rewards and progression are unchanged.
- A preparation-only restriction no longer draws a prerequisite lock on the root skill. Actual prerequisite locks remain, with their badges moved outside the icon. Fitted labels/prices have clearer separation and contrast. Unknown case cards say “단서 미확보” rather than repeating “신원 미상”; selection does not reveal hidden evidence.
- All nine story locations receive floor-area compositions using the already purchased atlas. Club dance/reception surfaces, detention circulation/records, shipping inspection, dispatch reading areas and the estate study use their existing furniture footprints. Club and detention furniture variants and wall pieces also use purchased artwork. These are visual compositions, not a new mission layout or new gameplay mechanics.

Validation:

- Eight package/build checks; runtime tile/roof/empty-pixel regressions; 20 physical interaction groups.
- Native 390×844 touch movement, crouching/cover and rear tap knockout: HP 3, KO 1, kills 0, detections 0, no script errors.
- Six mobile viewport sizes from 320×480 through 844×390: no radio/player overlap. The full tutorial transmission is about 35 px high in the 390×844 example and remains available in mission inspection.
- Skill inspection, prerequisites, actual purchase/refund and keyboard focus across five viewport sizes; six radial-control layouts; case evidence/identity gating; VIP choice flows at four viewport sizes.
- Purchased-art coverage and world invariants on all nine story episodes, plus desktop/touch wall/furniture/torch/door lighting.
- The recorded v268 production collision grids and furniture footprints match the final build for all nine episodes (see world-footprints.json). These inspections are fixtures, not claims of nine complete playthroughs. Mobile checks use browser touch emulation, not a physical handset.

Reproduce the visible-state regressions with `tests/rev/t_review_polish.py` (also in the fast suite).
