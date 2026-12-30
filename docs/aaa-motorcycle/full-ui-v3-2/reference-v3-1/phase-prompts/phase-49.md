# Phase 49 — Countersteering and balance
Visual-first execution companion V3.1 • Proposal, not owner authorization

## When and why
- Status at roadmap creation: NOT STARTED.
- Formal predecessor: Phase 48.
- Additional technical dependencies: 47,48. These are explanatory, not a waiver of the original predecessor requirement.
- Reason for ordering: Steering assist must use grip and weight state rather than arbitrary tilt.
- Next formal phase: 50. Never start it without approval.


## Copyable authorization (send only when eligible)
I explicitly authorize Phase 49 — Countersteering and balance only, after reviewing and accepting all mandatory prerequisite gates. Apply this companion and the full registered original Phase 49 specification. Use the existing `test` branch only. Follow the visual-first quality and zero-failure contracts. Do not start another phase. If prerequisites or permission are missing, report and stop.

## Implementation slices
1. Implement bounded lean and steering response, speed-dependent assist and stabilization.
2. test low/high speed and transitions.

## Phase-specific acceptance
Natural lean response, accessible steering, no input-induced fall in default mode.
In addition, satisfy each mandatory criterion in the registered original phase and the common contract. Do not use a proposed numeric target as an achieved result.

## Required phase-specific proof
Steering input/lean plots, hairpin video and reproducible seeds.

## Original source of truth
- Registered phase: `docs/aaa-motorcycle/super-master-v3/phases/phase-49.md`
- Local unchanged copy: `../reference-v3-original/phases/phase-49.md`
- Original owner 30-phase brief: `../reference-v3-original/reference/ORIGINAL_MASTER_V2.txt`
- Additional requirements: `../03_VISUAL_AND_PLATFORM_STANDARDS.md`, `../04_ZERO_FAILURE_AND_CONTINUITY.md`

## Execution contract — applies to this prompt in full
1. Before editing: fetch and inspect latest `origin/test`; read root/scoped AGENTS.md, CLAUDE.md, PROJECT_MEMORY.md, CURRENT_TASK.md, LIVE_CHECKPOINT.md, HANDOVER.md, PHASE_PROGRESS.md, TECHNICAL_DECISIONS.md, KNOWN_DEFECTS.md, ASSET_LICENSE_MANIFEST.md, previous actual prompts and QA. Inspect `node docs/aaa-motorcycle/qa/verify.mjs --remote` then run it. Confirm owner authorization, prerequisites, no parallel writer, approved TEST workflow and current route/asset identities. If already accepted, do not redo: verify references and stop unless a new gap is authorized.
2. Read the original registered V3 phase file in full plus its technical standards, execution protocol and original V2 appendix. This companion supplements, never weakens, the original. Any discrepancy or earlier phase not accepted is a hold, unless an explicit, recorded owner exception allows only the stated scope. No phase is authorized by this archive itself.
3. Identify actual code, editable asset and runtime paths, ownership, inputs/outputs and integration contracts. Keep game UI/logic in `web/index.html` under repository rules; preserve #velocity-x, Android bridge/offline bundles, signing, saves and other games. Reuse validated work. Define test IDs and expected outputs before edits; capture matched baseline. Work in isolated disposable clone/local stage for risky changes; publish only authorized recoverable paths to `test` following existing safeguards.
4. Implement in small slices. For each slice: inspect references and licenses, implement one coherent change, validate real exports or runtime behavior, inspect negative controls, compare matched evidence, record defects, checkpoint. Do not use placeholder shapes, artificially subdivide, substitute scripted showcase driving, move goalposts, or silently expand scope. No new dependencies, purchases, installations or engine migration without approval.
5. Zero-failure rule: run every applicable mandatory acceptance and regression test; diagnose each failure, fix its actual cause within authorized scope, rerun targeted cases then full suites; repeat while meaningful work remains. Following final correction, three consecutive complete passing regression cycles on the same candidate. Zero failed, skipped or concealed mandatory cases; no weakened assertions, inflated timeouts merely to pass, hidden quality reductions, manipulated clocks, fake captures or false status. Preserve all failed attempts. Expected negative controls and correctly detected future-phase defects are separate from current-phase failures. If mandatory hardware, archive, asset rights or owner scope is unavailable, mark BLOCKED/UNTESTED and stop affected work with exact owner action; never declare unconditional acceptance or automatically advance. No endless blind retries.
6. Use actual game-rendered evidence: identical camera, input seed, resolution, quality, hardware/browser and sample interval. For visual phases supply original/exported wireframes, orthographic and three-quarter views, material crops and actual race views as applicable; for motion supply continuous normal and quarter-speed footage with frame/tick linkage. Technical evidence: per-criterion actual vs expected, units, methods, raw data, hash, device, code/asset SHA. A render or polygon count alone never proves realism. Independent human art review and owner approval remain separate gates. Cloud software rendering, emulation and real physical devices must be labeled separately.
7. After each meaningful implementation and test slice, and before an interruption, update current task, live checkpoint and handover consistently; also update progress, decisions, defects, license manifest and changelog as applicable. Keep exact next action, modified paths, commands/results, blockers and baseline/candidate SHAs. One writer only, fetch before push, no destructive Git, no secrets, no overwrite. Verify remote persistence and fresh-checkout recovery. Large editable sources/evidence in approved durable accessible storage, not a temporary conversation; record SHA-256, size, storage access and reproduction. A local file is not remotely recoverable by default.
8. Run original required suites plus relevant new tests: 1,440 steering cases, zero steering-only falls, 720 positive and 720 negative boost cases, six recovery state progressions, seven diagnostic tests, complete browser/PWA/gameplay and configured shared Node/lint/type/build/Android CI as applicable. Keep Phase 02 outstanding global failures separate; no global zero-failure claim until all global gates pass. Run WebKit/Chromium where required, installed mobile where applicable. Preserve all historical defect assignments.
9. If authorized to publish, require prepublication checks, then use only existing TEST workflow; verify actual deployed build SHA, asset payload, cache/service worker and public gameplay plus Android TEST CI/build. Do not confuse GitHub push and deployed site; no production/store submission. If required postpublish check fails, hold acceptance and follow approved rollback protocol. No unapproved preview or phase transition.
10. Final response starts with simple GitHub TEST / actual TEST website / Android CI / mandatory total / executed / passed / failed / blocked / untested / three consecutive runs / global gate / production / owner acceptance readiness. Include exact denominator and no double counting. Add root causes, changed file register, baseline vs candidate, evidence links, licensing, device limitations, last remote SHA and exact next authorized action. Stop for owner approval.

---
## Full original V3 phase specification (verbatim text, also preserved separately)

# Phase 49 — Countersteering and balance

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 48 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 10,14; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Implement speed-sensitive steering and lean targets, low-speed upright support and bounded countersteering.
2. keep physics authoritative.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Full-lock and slalom at multiple speeds.
- [ ] no roll/yaw snap.
- [ ] steering response remains controllable.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 10 — Motorcycle physics and handling
Original coverage: 6, 19, 28. Goal: heavy, grounded, responsive motion; no direct mesh teleport.
- Evaluate existing physics implementation and compatible solver (e.g. Rapier/Havok only if justified). Choose fixed timestep (proposed 1/60 s, crash/suspension substeps if needed), interpolation and bounded catch-up; suspend clock on pause/background, avoid huge dt.
- Calibrate mass/inertia/wheelbase/COM, engine torque curve by RPM/throttle, gear ratios/final drive/clutch launch, drag (½ρCdA v²), rolling resistance, front/rear braking force, suspension springs/dampers, geometry. Use units documented by Phase 01 and per-bike configuration. Gravity ~9.81 m/s² in meter scale. Apply forces via contact positions and integrate pose rather than translating mesh.
- Estimate normal loads using weight transfer, spring travel and contact normals; model longitudinal/lateral slip, surface friction, combined traction constraint (e.g. friction ellipse), progressive saturation. Use physically informed countersteer/lean target arctan(v²κ/g) for basic steady flat-road corner approximation, adjusted for grip/bank and filtered by lean-rate/steering limits. At low speed use upright assisted balance and responsive geometry, no divide-by-zero; at high speed limit curvature.
- Distinguish assist intervention from genuine crash cause. Controlled brake/torque moderation for exceeding grip, no steering-only falls. Use collision layers static track, bikes, riders, triggers; continuous collision detection for fast bodies where needed; engine/render separation.
- Instrument speed/RPM, acceleration, gear, front/rear normal forces, slip, steer, lean, compression, torque, assist, collision impulses and crash cause. Tune with straight accel/braking distances, coastdown, constant-radius corner and bumps. Refresh Phase 08/09 with real live signals.
Acceptance/test: frame-rate consistency across 30/60/120 render FPS (same seeded input; proposed final position/speed variation <1% when same physics schedule), acceleration/braking/coasting plausible and no negative/NaN values; no tunneling through representative barrier, no wildly oscillating suspension, lean responds to radius/speed. Record measured parameters not arbitrary stats. Validate animation live.
Evidence: physics config and equations/limitations, trace graphs, straight/corner recordings, solver costs and regression tests.

Phase 14 — Sharp turns with assisted balance
Original coverage: 6, 28 (overrides all earlier conflicting handling). Goal: zero falls solely from steering in default mode.
- Implement speed-sensitive curvature commands, smoothed input, lean/steer rate limits, automatic upright low-speed balance, grip-aware target and countersteer where supported. Use current available grip (combined longitudinal/lateral) to limit requested curvature and torque.
- If requested acceleration/curvature exceeds traction, smoothly reduce drive torque, apply controlled braking where appropriate, broaden turn radius and recover throttle on exit; no sudden yaw, teleport or rigid rotation. Maintain responsiveness and direction reversal. Never treat steering magnitude or fixed lean threshold alone as crash trigger. Separate optional hardcore mode explicitly selected and documented.
- Preserve boost visuals and controls, cap delivered torque within limits; ensure braking remains functional. Use same physical limits for AI planning. Log cause category for any fall: external collision, distinct genuine hazard, validated hard-mode instability, etc.
- Revalidate rider anticipation, hip/knee/spine lean and contact; camera horizon remains readable.
Acceptance/test: proposed 20 repeated sequences per device/control path covering full left/right lock, repeated hairpins/U-turn, S curves, reversal, corner braking, curbs and all speeds; boost on/off; repeat across all bikes/tracks as added. Required zero steering-only falls in default mode (not zero crashes from real impacts). Verify severe collision can still crash. Inspect footage, telemetry speed/lean/slip/assist/causes, no instability.
Evidence: automated scenario logs + actual keyboard/touch footage (gamepad if supported), cause taxonomy, assist tuning comparison.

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
