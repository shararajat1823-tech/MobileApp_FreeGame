# Owner review and release gates

## Review sequence for each visual change
Open the actual TEST route only after authorized deployment. For isolated preview, inspect actual renderer captures clearly labeled staged/isolated; do not mistake them for live game. Ask for same camera and lighting before/after. Mark each item APPROVED, NEEDS REFINEMENT or NOT REVIEWED. A pending review is not a failed automated test; a confirmed visual defect blocks its relevant visual acceptance. Record frame/time, screenshot path, what looks wrong, expected change and what must be preserved. Require independent art/animation specialist review for final hero gates. Do not approve a phase solely because Codex says it passed.

| Review | What to look for | Phase gates |
|---|---|---|
| Bike | Lance nose/tail, realistic proportions, metal/rubber/glass/carbon, chain/suspension, cockpit, no clipping | 07,17 |
| Human | natural adult proportions, face/hands, fit of suit/helmet/gloves, believable seated posture and joint deformation | 28 |
| Movement | weight transfer, acceleration, lean both sides, fingers, walking, mount, no abrupt snaps | 45 |
| Recovery | full sequence, support, safe rejoin, independent fall, no routine teleport or road penetration | 58 |
| Background | layered scenery, original track, asphalt/curbs, greenery, mountains, day/night, consistent material/shadows | 60–65 |
| Game experience | studio, track selection, HUD, controls, camera, starting grid, finish, podium, replay | 77 |
| Hardware | desktop GPU and physical iOS/Android, stable sustained FPS, touch, heat, offline, restart, lifecycle | 78–80 |

## Formal gate chain
V = Phase 17 bike, 28 rider and 45 animation acceptance. M = Phase 58 dynamics/recovery (and Phase 59 boost before track). R = Phase 77 complete hero race. P = 78–80 expansion/optimization/independent QA/verified TEST. No expansion before V/M/R. Do not waive historic 02-R or other mandatory outstanding checks. All tests zero failures, three complete passing cycles, owner approval per phase; preview tests do not close formal gates.

## Release readiness (after Phase 80)
Phase 80 is TEST only. A separate owner-authorized release plan must check current App Store/Google Play requirements using official documentation at release time, not stale rules. Website: actual production mapping, rollout/rollback, assets/cache/HTTPS and smoke tests. Android: test signed bundle/APK, target SDK policy, native bridge/offline, install/upgrade and data preservation, store listing/privacy/data safety and required tests. iOS: select and validate host independently, app identifiers, signing, native lifecycle/controls, App Store privacy/accessibility/metadata and review requirements, device tests and TestFlight when authorized. Confirm rights for every shipped asset, music and motion, data handling, accessibility and safety. No credentials in repo or evidence. No production deploy or store submission without explicit separate approval and passing platform checks.

## Practical owner actions now
Locate original approved Lance `studies/A/Vela.blend` and original Phase 02 archive; authorize durable storage if needed. Provide access to physical Android TEST build and iPhone when appropriate; no device claims from touch simulation. One writer at a time, source/evidence hash verified before account change. Review the current 07-P candidate first, not an unrelated phase. Do not assume Pro provides more compute on local hardware or unlimited allowance.
