# Phase 05 — Native 4K and presets

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 04 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 03; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Measure actual drawing buffer and intermediate targets.
2. implement quality tiers and hysteretic resolution control.
3. keep HUD native.
4. expose feature flags and texture residency.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] 3840x2160 every sample in native mode.
- [ ] no upscale claim.
- [ ] record 60s per tier and full-effect versus film-off results.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 03 — Genuine 4K rendering and scalable quality
Original coverage: 2, 12, 19. Goal: sharp real detail, not upscaled pixels or postprocess tricks.
- Implement configurable Ultra (native 2160p/4K where supported), High (1440p target), Medium (1080p), Low (720p/adaptive). Distinguish output resolution, internal render target dimensions, device pixel ratio, MSAA/TAA/FXAA option per engine capabilities, and UI resolution. Add GPU cap and max texture size checks.
- Implement dynamic resolution with rolling frame-time window and hysteresis, e.g. adjustment at most once every 2 seconds; steady frame rate budget 16.67ms or 33.33ms. Keep native 4K benchmark mode fixed for honest capture, avoid abrupt quality oscillation.
- Use appropriately compressed 4K hero texture maps with mipmaps, anisotropy up to 16x where supported, HDR environment lighting and independent tone mapping; optional AO/reflections/contact shadows/DOF/motion blur with controls and reduced-motion mode. Avoid blur on HUD and helmets in motion. Add actual internal resolution display in debug panel.
- Profile with high-frequency asphalt, decals, tire tread and visor at near/mid/far. Use original diagnostic texture charts until final art ready; repeat with actual assets before Gate V.
Acceptance/test: actual drawbuffer/render target reports 3840x2160 in fixed Ultra on capable test device; capture image at that resolution and inspect 100% crop, no upscale; high/medium/low report real dimensions; verify resized/orientation modes, AA artifacts and stable controller. If no capable device, mark native 4K untested; report texture dimensions separately.
Evidence: per-preset captures including close crops, render dimensions, 60s frame-time logs, GPU caps and texture format/memory.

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
