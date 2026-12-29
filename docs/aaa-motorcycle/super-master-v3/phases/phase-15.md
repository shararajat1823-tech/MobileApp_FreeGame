# Phase 15 — Motorcycle PBR

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 14 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 05; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Author base color, metallic, roughness, normal and AO for paint, rubber, metal, carbon, glass.
2. use clearcoat selectively.
3. compare neutral and race lighting.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Material response changes plausibly with light.
- [ ] no baked highlights or whole-bike tint.
- [ ] verify map dimensions and color spaces.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 05 — Physically convincing motorcycle surfaces
Original coverage: 3, 12, 25B. Goal: real paint, rubber, carbon, glass, leather and metal under changing light.
- Inspect UV sets and choose material slots; author/import physically based maps (base color sRGB, normal/metallic/roughness/AO linear); avoid baking direct lighting into base color. Use ORM packing if engine supports it, validate channel convention. Hero primary maps 4096², smaller trim/secondary; compressed runtime variants.
- Implement paint clearcoat and subtle metallic flakes, natural highlights; metal/brushed exhaust anisotropy approximation where supported; tire roughness and tread/sidewall relief; carbon weave normal/detail; seat leather grain/stitching; windshield/visor transparent/transmission with correct sorting and tint. Physically sensible parameters tuned to reference, no blanket metallic/shiny material.
- Include realistic panel edges, bolts, brake rotor detail, fine wear/micro-scratches and original decals. Keep wear subtle and avoid oversaturation. Use studio HDRI and daylight test rigs; ensure materials respond to moving light/view.
- Layer liveries only on paint/decals, never mechanical parts; define original-number decal UV/offset to avoid z-fighting; precompile/load material variants where appropriate.
Acceptance/test: compare controlled views under white studio and track daylight; paint reflections move naturally, rubber matte, glass transparent without sorting artifacts, metal distinct, 4K crops sharp; six color tests eventually Phase 24; no compression artifacts at typical gameplay distance; record texture budget.
Evidence: material contact sheet, 4K unedited close crops, map dimensions/color spaces, material inventory, actual reflections orbit clip.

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
