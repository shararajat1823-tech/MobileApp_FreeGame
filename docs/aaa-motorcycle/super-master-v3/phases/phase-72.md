# Phase 72 — Track selection previews

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 71 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 24,25; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Generate overhead map, sectors, elevation and flyover from actual track geometry.
2. genuine loading progress and skip controls.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Preview matches playable route/checkpoints.
- [ ] no fake progress.
- [ ] selected track and weather persist.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 24 — Customization and expand production assets
Original coverage: 3–5, 9, 25B–D, 26. Goal: actual variety with unchanged quality; only after hero Gate V/M.
- Target five distinct original/licensed designs: lightweight sport, middleweight supersport, liter-class superbike, race prototype, endurance racer. Each model geometry, silhouette, engine sound/torque curve, weight/wheelbase/handling differentiated; same standards Phase 04–10. Reuse pipeline/rig contracts, not duplicate code. For every bike validate anchors, suspension, ride, exhaust orientation, grip, lift both sides and mount height.
- At least six liveries each: racing red/white, electric blue/white, satin black/carbon, emerald green/black, orange/black, pearl white/silver. Use paint slots, proper UV decals and original numbers; no unauthorized logos, do not tint glass/metal/rubber. Share maps/material variants efficiently. Consistent in showroom, game, replay and podium.
- Add multiple distinct anatomically plausible rigs/body appearances/equipment, helmet/visor/suit/gloves/boots, retarget and validate contacts per body/bike. Visor closing, glove adjustment and helmet fitting authored clips; face only with suitable licensed rig.
- Expand to five distinct original tracks when core passes: GP, mountain, coastal, city closed circuit, desert; unique layouts, elevation, sectors, grid, runoff, barriers, surface, scenery, braking zones and strategy. Track preview from actual map, racing-line trace, elevation and flyover; no recolored copies. Validate laps/checkpoints/pathing/weather.
- Persist selection using stable asset IDs/version, compatibility checks/error fallback not silent default. Pairwise matrix for bikes/riders/liveries/tracks, full critical coverage each bike geometry, all liveries preview/race and all tracks complete lap. Report counts versus target, missing assets as blocked.
Acceptance/test: five genuinely distinct models target, 30 liveries target, multiple riders, five truly distinct playable tracks target; evidence for every model and livery in showroom/race, every track lap, each exhaust and lift/mount, assisted sharp turns, actual handling data; gate remains blocked/partial if missing quality assets. Hero art must not regress.
Evidence: asset matrix with counts/license/geometry and tests, 360° views, lap per track, contact/boost tests per bike, retention/variant stats.

Phase 25 — Premium motorsport UI, HUD and controls
Original coverage: 16–18, 25A–H, 28–29. Goal: responsive original game interface using live simulation data.
- Design original commercial motorsport look: purposeful typography, restrained dark/neutral palette with livery accents, clear information hierarchy, consistent spacing, subtle transitions, no generic cards/emoji or imitation proprietary UI. Actual garage and track previews; menus for bike/rider/track, race setup, difficulty, graphics/audio/control settings, pause/restart/results; preserve existing website shell/nav/auth.
- HUD live speed (km/h, convert m/s), tachometer RPM, gear, current/total lap, position/competitor count, timer, best and sector, race progress/minimap, boost ready/active/energy/cooldown/unavailable, final lap notification. Use race snapshot/event stream, no fake stats/animations. HUD updates smooth but not inaccurate; alert contrast readable with all weather.
- InputRouter normalized analog steering/throttle/brake/boost; keyboard remapping, gamepad deadzone/calibration where supported, touch pointer IDs and pointer capture for simultaneous multi-touch inputs, adjustable sensitivity and optional tilt with permission. Handle pointercancel, focus loss/disconnect, orientation and safe areas. Prevent accidental scroll/zoom/text select only game surface; preserve accessibility of settings and nav. Reduce motion setting.
- Test common phone portrait/landscape, tablet, desktop ultrawide and 4K; keep touch targets ~44px minimum recommended, HUD legible and controls accessible; menu skip responsive. No UI block when loading/asset errors.
Acceptance/test: actual speed/gear/lap/boost recorded versus HUD values, no fake win; simultaneous steer/throttle/brake/boost touch, keyboard reversal, gamepad where available, focus loss releases actions and pause policy, no scrolling while racing; screenshots on representative breakpoints, no overlaps/clipping; do not regress other games.
Evidence: real UI captures at sizes, control multichannel recording, HUD snapshot/event parity tests, accessibility checks.

## Applicable permanent standards
Read `standards/TECHNICAL_STANDARDS.md` in full, especially the geometry, contact, physics, device and licensing gates applicable to this phase. Record exact measured values rather than asserting target compliance.

## Mandatory execution protocol (applies to every phase)
1. Recover context: read root/scoped AGENTS.md, CLAUDE.md, existing PROJECT_MEMORY, TECHNICAL_DECISIONS, CURRENT_TASK, LIVE_CHECKPOINT, HANDOVER, KNOWN_DEFECTS, prior phase briefs and QA. Review actual changes since the last accepted phase. Verify test branch, origin, clean checkout and remote alignment; run `node docs/aaa-motorcycle/qa/verify.mjs --remote` after reviewing it. Stop on conflict or absent explicit authorization. Never repeat verified work unnecessarily.
2. Identify actual implementation paths and existing interfaces before editing. Keep game UI and logic in `web/index.html` per repository rules; logical module names are responsibilities, not permission to split files. Preserve #velocity-x, bridge, saves, signing, offline Android bundles and unrelated games. Use a scoped reversible change; no new dependencies, installations, purchases or engine migration without approval.
3. Capture baseline using the relevant fixed seeds, camera, device, quality and input traces. Define test IDs and expected outcomes before implementation. Record asset source, license, scale, version and hashes. If a required tool, asset or device is missing, report exact blocker and do not substitute fake final art.
4. Implement only the authorized phase and its smallest safe slices. Save checkpoint after each separable change and meaningful test, before risky operations or interruption. Keep CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER fields consistent; update progress, changelog, decisions and defects. Stage named paths, inspect diff and secrets, fetch again, push only authorized test changes, verify remote SHA and receipt. Never force push or overwrite another session.
5. Run actual game and applicable existing build/lint/test commands discovered from repository. Compare baseline and candidate under identical conditions. For motion capture uninterrupted normal and quarter-speed footage or timestamped frame sequences; include player/AI where relevant. For art capture neutral studio orthographics, wireframe, closeups and race views. Inspect actual output, correct defects, rerun. No concept image, compilation or polygon count alone passes a visual gate.
6. Report per criterion PASS/FAIL/BLOCKED/UNTESTED (N/A only justified), implementation state, exact commands, expected/actual, raw measurements, evidence paths/checksums, device/browser, build SHA, regressions, changed files, remaining defects and next action. Separate local, pushed, deployed TEST and owner accepted states. Stop at phase end even if all checks pass. No next phase without explicit owner approval.

## Deliverables and stop
Save a phase QA report under the existing QA structure, with a criterion-by-criterion table, evidence index, changed paths, license delta, benchmark delta, checkpoint ID and verified remote SHA. Update existing project memory rather than creating a competing tracker. Stop for owner approval. If blocked, identify the exact missing input and safe next action; do not advance automatically.
