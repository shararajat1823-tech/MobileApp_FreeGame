# Live checkpoint

Phase: 07
Checkpoint: 07-P20
State: 07-P · NOT READY · Lance race integration and rider repair
Next action: Review the TEST preview with the owner. Recover the exact original A source or agree on a separately approved replacement. Resolve posture, multiplayer timing and shared regression findings before claiming full verification.
Last confirmed remote SHA: 8fdc0c8363c8b4e859d88380e179b481a0b89bd7

**07-P20** · Lance is playable on TEST at 7a9e7a0. Twelve of sixteen groups passed. P4, R08 and R09 failed, R01 remains blocked. No phase acceptance. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Owner permits a labelled TEST-only preview of the locked bike with disclosed open checks after playable verification, plus the single shared WebKit layout fix. The zero-failure acceptance rule, 00-R1, 02-R and other holds still apply. No phase acceptance, Phase 08 or production work.

The owner-authorized visual preview is available at [Moto Apex TEST](https://gameweplay.com/test/#velocity-x). The playable commit is [7a9e7a05](https://github.com/shararajat1823-tech/MobileApp_FreeGame/commit/7a9e7a05b224b0f4b99fb70000ee5a0e002b5228). Later QA commits do not replace the TEST build. Existing production and unmodified motorcycle source bytes were verified independently. [Deployment and staged checks](qa/phase-07/07P-public.json) · [regression commands and error tails](qa/phase-07/07P-road-runs.json) · [rider comparison](qa/phase-07/07P-road-rider.json) · [matched captures](qa/phase-07/07P-road-media.json) · [timing](qa/phase-07/07P-road-perf.json) · [public movie and room repeats](qa/phase-07/07P-road-recheck.json).

| Group | Result | Observations |
|---|---|---|
| P1 | PASS | Maximum penetration 256.01465 → 6.36221 mm. No readings over 10 mm across 8,570 ticks in 17 scenarios. |
| P2 | PASS | 0 → 30 moving finger joints, 54-joint skeleton. |
| P3 | PASS | Worst per-scenario palm p95 5.55 and 6.50 mm. Proxy intrusion up to 9.009 mm on the right during approach and 5.941 mm at the lever. Review H40's lower 5.691 mm grip result before accepting the posture tradeoff. These skin and proxy measurements do not imply visually perfect glove anatomy. |
| P4 | FAIL | Reduced peak running step angle 0.420 → 0.297 rad and maximum spine bend at the grip 111.24° → 59.35° compared with H40. Planted drift 120.84 → 5.526 mm versus the initial baseline. Six recoveries returned. The lift, rapid shuffle, high leg swing and seated intersections remain visible. |
| P5 | PASS | 972 frames sampled at five ticks per frame, 24 fps and quarter speed. Contact, overlap and digit files from all three final runs match the capture checks byte for byte. This covers motion evidence only. |
| P6 | PASS | Measured desktop performance below. No physical device validation. |
| R01 | BLOCKED | The original source with SHA-256 f8f463b9b09940268c2dfcae58bb76430d0c2168e9eb2250121eab8e7f1b3270 is unavailable. See 07-P17 for the three repeated exports and measured geometry differences. The approved 07-O asset stays in use. |
| R02–04 | PASS | TEST-only asset, stock fallback, hardware motion, launch, acceleration, cockpit, braking, repeat loading, desktop and touch control checks. |
| R05 | PASS | Quay ordinary and TEST. Each single failure, double outage and Retry passed. Both banks of six colours checked. |
| R06 | PASS | Each registered studio run and the public TEST inspection succeeded, including the original counts, exit and saved build. |
| R07 | PASS | Version separation, offline, file loading, cached pack and public reload. |
| R08 | FAIL | 1,440 steering cases, zero steering falls, 720 active and 720 negative boost cases in every final pass. Room trial B timed out after the fall at tests/web/velocity-room.test.cjs line 95 while waiting for the third participant to reattach and move. Preserve that result even with successful reruns. |
| R09 | FAIL | In A the shared Chrome suite missed the chess entry animation at line 1195. B and C passed that suite. B/C audio residuals were 0.0481 / 0.3804 and 0.0468 / 0.3753, above the 10% limit. A passed. The WebKit resize fix passed every run. A/B/C then observed a trailing newline in another game's Play label at gameplay-interactions.test.js line 394. These shared checks remain outside the approved game edits. Neither assertion nor timeout has changed. |
| R10 | PASS | Published and independently verified preview bytes, race, public studio, cache, fresh-clone recovery, production fingerprint and Android CI. Limited to the explicit preview exception. |

Registered command totals, distinct from the 16 groups, were 21/23, 20/23 and 21/23 for A/B/C. The earlier sequential pre-layout run passed 22/23. All 7 diagnostic units passed per run. Tests run concurrently can interact with timing, which does not prove the root cause. No hidden retries or global clearance. SAVE-01, historical evidence reproduction and other 02-R gaps remain open.

Measurements used Chrome 159.0.8154.113 and Three.js r160 on Apple M5 with the same 1792×1007 drawing buffer, four riders and Skyline GP. Each arm includes 5 seconds of warm-up, then 3,600 frames in 60 s. Mean FPS 60.0024 → 60.0025, p95 interval 16.8 → 16.7 ms, p99 16.8 ms in both. Median draw calls 91 → 137, submitted triangles 292,652 → 324,762, JS heap 46.66 → 62.69 MB. GPU p95 11.53 → 11.60 ms, submission p95 1.7 → 1.9 ms and physics p95 0.2 ms in both. In separate instrumented replays the mean player pose cost rose from 4.67 to 10.66 µs. Contact pair cost was approximately 0.11 µs per call in both. A single sample per arm cannot establish a general performance trend. Device hardware tests and sustained thermal measurements remain unavailable.

The initial compare CLI rejected --lance-only on import because measure.cjs parsed another program's duration. Moved its argument handling inside the existing direct invocation guard. Kept duration, motion and input assertions unchanged. Negative duration still rejected, seven diagnostic units passed. Commands from the candidate root were node tools/bike-audit/vela/compare.cjs OUT/benchmark --lance-only and node tools/bike-audit/vela/cost.cjs OUT/cpu. No game bytes changed.

Three sequential reruns of the unmodified velocity-room.test.cjs on the TEST files passed reconnect, recovery, rematch and finish. This narrows the failure to the parallel evidence without proving a timing cause. Public recording repeated in isolation with 794 timestamped samples over 13.216 seconds, 1440×900, 175 km/h peak, encoded on a 60 Hz timeline and decoded. Offline gallery loaded both videos and eight screenshots at 1280, 390 and 320 px. External media stays outside Git.

Totals across the registered 16 groups are 15 exercised, 12 passed, 3 failed (P4, R08, R09), 1 blocked (R01) and 0 untested. Zero complete passing runs. QA-only changes to tools/bike-audit/measure.cjs, the eight memory records, this report and the three linked results files. No changes to the deployment, the locked game files or the source asset. Restore the original Blender source if recovered. Treat a new canonical source as a separate owner decision. The current preview is explicitly authorized with open tests. Do not accept the phase, advance to Phase 08 or release to production.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
