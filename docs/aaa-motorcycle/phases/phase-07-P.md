# GAMEWEPLAY — MOTO APEX
# PHASE 07-P — RIDER CONTACT AND FINGER ARTICULATION REMEDIATION

## 1. Explicit owner authorization

I authorize the correction of both confirmed rider defects:

- Rider road penetration, currently reaching approximately 256 mm.
- Finger articulation, currently 0 out of 30 finger joints actively moving.

This is a limited sequencing exception for these two repairs and their necessary supporting changes.

Preserve the selected Vela Lance motorcycle.

Do not start Phase 08, migrate engines or automatically accept any previous phase.

## 2. Recover previous instructions

Before implementation:

- Recover the latest GitHub test branch.
- Verify checkpoint 07-O and inspect all subsequent commits.
- Review all previous Phase 07 prompts and owner feedback.
- Read AGENTS.md, CLAUDE.md and permanent project memory.
- Review the complete 07-N and 07-O reports.
- Review LANCE.md, KNOWN_DEFECTS.md, CURRENT_TASK.md, LIVE_CHECKPOINT.md and HANDOVER.md.
- Review all relevant Super Master V3.0 human rigging, inverse kinematics, collision and recovery specifications.
- Review the permanent zero-failure quality gate.

Preserve all historical measurements and evidence.

Do not repeat verified work unnecessarily.

## 3. Preserve the selected motorcycle

Retain the approved Vela Lance design, including:

- Sharp front fairing.
- Angular headlights.
- Aerodynamic intake surfaces.
- Pointed rear tail.
- Three vertical rear lights.
- Existing tank and body proportions.
- Wheels and suspension.
- Existing materials and customization.

Do not redesign the motorcycle to hide human alignment or collision defects.

## 4. Fix rider road penetration

Investigate the actual root cause of the original and mirrored crash penetration failures.

Inspect:

- Skinned human geometry.
- Skeleton transforms.
- Bone hierarchy.
- Rider root transforms.
- Ground collision representation.
- Collision shapes.
- Animation pose transitions.
- Ragdoll behavior.
- Simulation timestep.
- Ground-contact constraints.
- Recovery state transitions.

Implement anatomically and physically appropriate corrections within the authorized scope.

Measure actual evaluated skin geometry rather than relying exclusively on bone positions.

Ensure:

- Calves do not penetrate the asphalt.
- Knees do not penetrate the road.
- Boots and toes maintain valid clearance.
- Hands, elbows, shoulders and hips respect ground contact.
- Body movement remains natural.
- The rider does not visibly float above the road.
- Collision correction does not cause sudden teleportation.
- Joint movement remains anatomically plausible.
- Existing crash recovery behavior remains functional.

Do not solve penetration by artificially raising the complete rider or motorcycle.

## 5. Ground collision acceptance target

Reduce maximum unintended rider road penetration to 10 mm or less across all mandatory tested scenarios.

Test:

- Original front-left crash.
- Mirrored front-right crash.
- Left and right wall impacts.
- High-speed impacts.
- Low-speed impacts.
- Sliding and settling.
- Getting up.
- Walking toward the motorcycle.
- Lifting and remounting.
- Ordinary riding.
- Sharp left and right turns.
- Acceleration and braking.

Reproduce all existing 17 diagnostic scenarios and 8,570 simulation ticks using the registered measurement methods.

Add further edge cases wherever necessary.

Preserve the original baseline and provide actual before-and-after measurements.

## 6. Implement natural finger articulation

Inspect all existing 30 finger joints in the current 54-bone human skeleton.

Implement anatomically appropriate individual finger movement for both hands.

Support:

- Natural handlebar grip.
- Finger flexion.
- Thumb opposition.
- Brake lever interaction.
- Clutch lever interaction where applicable.
- Throttle rotation.
- Grip release.
- Hand repositioning.
- Regripping.
- Motorcycle lifting and remounting where supported by the current recovery system.

Use individual joint rotations and appropriate constraints.

Do not animate all fingers identically merely to satisfy a movement counter.

Do not exaggerate movement to prove articulation.

Fingers holding a stable grip should remain naturally stable.

## 7. Realistic hand contact

Validate actual hand and motorcycle surface contact.

Measure:

- Palm-to-grip anchor error.
- Finger-to-grip surface distance.
- Thumb position.
- Wrist orientation.
- Elbow reach.
- Hand-to-handlebar intersections.
- Lever contact.
- Contact during steering.
- Contact during leaning.
- Contact during acceleration and braking.

Use actual skinned vertices and surface measurements where supported.

Target:

- All 30 finger joints capable of appropriate articulation.
- Palm anchor error at p95 of 10 mm or less.
- Actual contact-surface error within the registered applicable tolerance.
- No unnatural finger stretching.
- No reversed anatomical joints.
- No obvious unintended handlebar penetration.
- No detached or floating hands.

Do not confuse accurate wrist bone targets with genuine hand contact.

## 8. Preserve rider posture

Inspect the existing riding pose while implementing these repairs.

Maintain natural:

- Pelvis-to-seat alignment.
- Spine curvature.
- Shoulder positioning.
- Elbow angles.
- Wrist alignment.
- Knee position.
- Boot-to-footpeg placement.

Correct only necessary contact and posture defects within the authorized scope.

Do not prematurely replace the complete human mesh, skeleton or animation architecture.

Document limitations requiring future professional human asset development.

## 9. Actual visual evidence

Provide genuine game-rendered before-and-after recordings and screenshots.

Include:

- Front, rear and side rider views.
- Left-hand close-up.
- Right-hand close-up.
- Handlebar grip.
- Brake and throttle interaction.
- Sharp cornering.
- Original crash.
- Mirrored crash.
- Ground contact.
- Getting up and recovery.
- Normal-speed gameplay.
- Quarter-speed diagnostic playback.
- Skeleton overlays.
- Collision and contact overlays.

Use identical cameras and test conditions for comparison.

Do not use AI-generated promotional images as testing evidence.

## 10. Mandatory zero-failure quality gate

Do not stop after the first correction or testing attempt.

Continuously repeat:

Implement → Test → Identify failures → Investigate root causes → Correct → Retest → Run complete regression suites.

Continue until every mandatory test within the authorized scope passes.

Required results:

- Mandatory test pass rate: 100%.
- Failed mandatory cases: 0.
- Newly introduced regressions: 0.
- Skipped mandatory cases: 0.
- Concealed failures: 0.
- Fabricated results: 0.

After the final correction, execute the complete applicable regression suites at least three consecutive times.

All three consecutive runs must pass.

Preserve all earlier failed attempts.

Do not remove tests, weaken assertions, manipulate diagnostic measurements, increase tolerances without approval or reduce visual quality merely to pass tests.

If a genuine blocker prevents further work, preserve a verified checkpoint and identify the exact required owner action.

Do not claim unconditional completion with failed, blocked or untested mandatory cases.

## 11. Mandatory regression coverage

Preserve and verify:

- All 1,440 steering regression cases.
- Zero steering-only falls.
- All 720 positive boost cases.
- All 720 negative boost controls.
- All six crash recovery sequences.
- All seven diagnostic unit tests.
- Complete browser regression suites.
- Existing motorcycle preview checks R01–R10.
- Offline functionality.
- Multiplayer.
- Existing game routes.
- Saved progress.
- Android CI.
- Configured lint and type checking.
- Independent GitHub recovery.

Recheck existing rider-bike intersection and foot-sliding measurements.

Preserve every unresolved historical Phase 02 finding, including SAVE-01 and historical evidence reproduction.

Do not claim that the complete project has zero failed cases until its separate global verification gate passes.

## 12. Performance verification

Compare the previous and corrected implementation under identical hardware and rendering conditions.

Measure:

- Average FPS.
- Frame-time percentiles.
- Animation processing cost.
- Collision processing cost.
- Simulation performance.
- Draw calls.
- Runtime geometry.
- Memory.

Avoid uncontrolled per-frame allocations and unnecessary expensive collision calculations.

Test physical iPhone and Android devices where available.

Do not represent desktop browser simulation as actual mobile performance.

## 13. Continuous GitHub checkpoints

Use the existing test branch only.

Save small, recoverable checkpoints after each meaningful correction and verification cycle.

Update:

- PROJECT_MEMORY.md
- CURRENT_TASK.md
- LIVE_CHECKPOINT.md
- HANDOVER.md
- KNOWN_DEFECTS.md
- TECHNICAL_DECISIONS.md
- PHASE_PROGRESS.md
- CHANGELOG.md
- Applicable QA reports and measurement files.

Record exact root causes, modified files, commands, evidence, remaining work and verified remote commit SHAs.

Follow the permanent one-writer rule.

## 14. Deploy verified corrections to TEST

After all mandatory repair and preview regression tests pass:

- Publish through the existing approved TEST deployment workflow.
- Verify the actual TEST website release.
- Confirm the Vela Lance motorcycle remains active.
- Verify the corrected rider behavior on the deployed game.
- Verify the service worker and asset cache.
- Verify the Android TEST build.
- Confirm production remains unchanged.

Do not confuse a GitHub push with a successful website deployment.

Do not publish a candidate containing failed mandatory repair tests.

## 15. Mandatory simple completion report

Begin your final response with:

- GitHub TEST:
- Actual TEST website:
- Android CI:
- Rider road penetration before:
- Rider road penetration after:
- Finger articulation before:
- Finger articulation after:
- Mandatory repair tests:
- Executed:
- Passed:
- Failed:
- Blocked:
- Untested:
- Consecutive complete passing runs:
- Overall project verification status:
- Production: UNCHANGED
- Phase 07 acceptance readiness:

Provide actual gameplay videos, close-up screenshots, raw measurements, root causes, GitHub evidence links and latest verified checkpoint.

## 16. Stop conditions

Do not start Phase 08.

Do not modify unrelated games.

Do not purchase assets or migrate engines.

Do not deploy to production.

Do not automatically accept Phase 02 or deferred Phases 03–06.

Stop after completing the authorized rider corrections and verified TEST preview, or after identifying a genuine blocker requiring owner action.

Await my explicit review and approval.