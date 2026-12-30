# Phase 02 · Technical closure review

30 December 2026 · TEST only · Owner requested a closure review before deciding whether to accept Phase 02. [Registered brief](../../super-master-v3/phases/phase-02.md) · [technical standards](../../super-master-v3/standards/TECHNICAL_STANDARDS.md) · [execution protocol](../../super-master-v3/standards/EXECUTION_PROTOCOL.md) · [original authorization scope](SCOPE.md) · [02-E report](REPORT.md) · [prior receipt](https://github.com/shararajat1823-tech/MobileApp_FreeGame/blob/991773f5a8a65d9045920ee065af302a1a74fa55/docs/aaa-motorcycle/qa/REMOTE_RECEIPT.md).

## 02-F · Scope, prior evidence and negative control

No phase acceptance, Phase 03, product repair, dependency installation, environment-policy change or production deployment is authorized. Keep [00-R1](../../TECHNICAL_DECISIONS.md) and all historical evidence. Review measurements, correct only Phase 02 verification defects and return separate diagnostic and product assessments.

Recovered clean test at 991773f5a8a65d9045920ee065af302a1a74fa55. Permanent verifier confirmed checkpoint 07e5864bbe4e28a6d6ed9fc1c828a3ce23843d8f. Rechecked all 89 package entries, 609 archived file hashes, changed paths and unchanged product. [02-E Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52647888019) and [receipt Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52648033166) both succeeded. The four original diagnostic unit tests and frozen evidence verifier passed. Their coverage needed further review.

| ID | Before change | Required result at closure |
|---|---|---|
| A-01 | FAIL. In memory, replace tick 2 bone 12 local quaternion in a copy of drive.json by [0,0,0,0], then [1,0,0,0] without changing bindDeltaRad. The old check accepted both and returned maximum zero. No archive file altered. | Validate actual local rotations, re-derive angles, reject inconsistent or absent fields and distinguish static from moving digits. |
| A-02 | FAIL in the validation rule. Deduplicating the entire phase list accepts a backwards transition such as 0,1,0,2,3,4. | Check consecutive transitions, both seeded actors and the entire return interval. Reject a regressing test sequence. |
| R1 | Signed surface readings, contact, drift and crossing flags need independent checks and limits. | Reconcile raw rows and repeat relevant runtime measurements. Keep proxy readings separate from certified contact or load. |
| R2 | Original tests report blocked lint, types and direct file navigation. | Confirm exact tooling and policy, run approved controls, classify residual risk. |
| R3 | Open observations require explicit ownership and independent regression checks. | Map each to a registered phase, document actual versus target and divide implementation, product, environment and future work. Verify history and stop for review. |

The first two findings concern acceptance guards. Neither mutation is evidence of corrupt original data. All gameplay diagnoses remain open.

## 02-G · Implementation corrections and fresh evidence

**30 December 2026.** The prior implementation verdict on false passes is superseded. Recovered a clean, full-history checkout of 02-F at `2c7aa00b83b6c4f8ab08cee54ea9b55085ec3eb6` (base of these local QA edits). The permanent remote verifier, V3 manifest and all 89 hashes passed. Read the 02-E checkpoint, [implementation report and matrix](REPORT.md), receipt and subsequent docs-only diff. GitHub push runs for 02-E, its receipt and [02-F](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52649820629) returned Android CI success. These are builds and unit tests, with no installed-device test.

### Reproduction of the two validation failures

| ID | Control at 02-E | Corrected behavior in 02-G | Result |
|---|---|---|---|
| A-01 | At tick 2, drive bone index 12, zero and 180° quaternions with the original zero delta both yielded maximum 0 | Same in-memory mutations rejected as non-unit and bind-angle mismatch. Capture rejects invalid rotations before normalization. Export validates XYZW against a separate bind clone and compares each joint to its first drive sample across fixtures. Tests include movement, a static non-bind pose, sign inversion, absent and scaled values | PASS |
| A-02 | A phase-1 sample changed to 0 before 2 in impact-left still produced the old deduplicated list for both player and AI | Both mutations rejected. Capture and export share the chronological check for phase, stage, one fall, continuous ticks and ≥120 final Riding samples per seeded actor. Tests include a break in the middle, absent stage, second fall and short tail | PASS |

Use the nearest-sign chord angle `4 asin(|q ± reference| / 2)` in radians for unit quaternions. The 1e−7 rad consistency tolerance accounts for acos roundoff. Static screening remains 1e−4 rad. Across 420,444 joint records, each of the 30 digits had **0 rad** maximum displacement from its first sample and 0 rad by the independent bind comparison. The legacy acos maximum was 2.9802322387695312e−8 rad. Offsets from bind and change over time are separate outputs. [Measured bind locals](bind-local.json) use [the original bone indices](model.json). The new probe exports these too. Only the exact legacy model digest may use the saved reference in raw verification.

### R1 · Actual rerun

Linux x86-64, two CPUs, Node 24.22.3, installed Playwright 1.58.2 (02-E used 1.62.1), Chromium 156.0.8078.79, Three r160, ANGLE Mesa llvmpipe LLVM 19.1.7. No installs. Same four seeds, Low preset, film off, 768×432 buffer, DPR 1, fixed Skyline GP fixtures and 520-step countdown as [02-E](PROBES.md). With and without sensors, 7,786 common player and first-AI telemetry ticks matched. Every scenario summary field shared with 02-E and every mechanical scenario summary matched. Control equality concerns state only.

| Fixture | Ticks | Player return tick / continuous riding ticks | Seeded AI return / riding | Peak depth mm | Positive / scanned |
|---|---:|---|---|---:|---:|
| drive | 480 | No fall | No impact seed | 44.573 | 10/10 |
| sharp | 312 | No fall | No impact seed | 64.311 | 7/7 |
| impact-left | 1,406 | 1287 / 120 | 825 / 582 | 253.941 | 13/40 |
| impact-right | 1,406 | 1287 / 120 | 825 / 582 | 256.015 | 13/40 |
| wall-right | 901 | 782 / 120 | Single actor | 188.552 | 16/33 |
| wall-left | 901 | 782 / 120 | Single actor | 190.702 | 16/33 |
| rear | 1,405 | 825 / 581 | 1286 / 120 | 139.620 | 23/40 |
| lateral | 975 | 856 / 120 | 856 / 120 | 180.392 | 16/34 |

**50/50 reproducible files matched** the [02-E manifest](media.sha256) byte for byte. Eight sets each contain control JSON, observed JSON, row CSV, bone CSV, mechanical JSON and mechanical CSV. The other two files are handling.csv and contract/contract.json. The full archive was unavailable here. The [dated 609/609 receipt](https://github.com/shararajat1823-tech/MobileApp_FreeGame/blob/991773f5a8a65d9045920ee065af302a1a74fa55/docs/aaa-motorcycle/qa/REMOTE_RECEIPT.md) is historical. No claim of reacquiring the ZIP, its footage or durable owner storage. New raw outputs are local only. Source metadata names the checkout parent. Generated model and summary include additional fields. The frozen files stay intact.

### R2 · Reproduction commands and results

Run from the root with a fresh disposable OUT. Browser jobs were sequential. For the direct file command expect a policy block on this host. Run subsequent checks independently. Do not modify Chromium policy.

```sh
OUT=$(mktemp -d)
D=tools/bike-audit/diagnostics
npm run lint
npm run typecheck
node --test --test-reporter=spec tests/web/{arcade.test.cjs,pwa-contract.test.js,firebase-peer.test.mjs,voice-codec.test.mjs,arrow-engine.test.js,brick-engine.test.js,climb-engine.test.js}
node "$D/checks.test.cjs"
export MOTO_LOW=1 MOTO_SLOW_UI=1
node -r "./$D/linux.cjs" docs/aaa-motorcycle/qa/phase-01/offline.cjs "$OUT/filecheck"
node -r "./$D/linux.cjs" "$D/contract.cjs" "$OUT/contract"
MOTO_APEX_CSV="$OUT/handling.csv" node -r "./$D/linux.cjs" tests/web/velocity-handling.test.cjs
node -r "./$D/linux.cjs" "$D/diagnose.cjs" "$OUT/ticks"
node "$D/export.cjs" "$OUT/ticks"
node -r "./$D/linux.cjs" "$D/mechanics.cjs" "$OUT/mechanical"
MOTO_LOW=0 node -r "./$D/linux.cjs" "$D/ordinary.cjs" "$OUT/ordinary"
node "$D/verify.cjs" --raw "$OUT"
```

- PASS for both existing package scripts (ESLint 9.39.1 for the three configured files, TypeScript 5.9.3 for arcade.js). These scripts do not lint or type-check the diagnostic tools. Seven diagnostic unit tests passed. All seven shared Node file entries passed. Arcade exports a helper, so loading that file alone does not exercise the full arcade UI.
- PASS for 1,440 unique circuit/tune/speed/direction/boost cases, zero falls, 720/720 requested with positive delivery and 720/720 controls without delivery. All ten track finish assertions passed. This establishes the existing boost and steering contract within the fixture.
- PASS for [ordinary session](ordinary.json), SHA-256 `8f85d77d78f5843805c8c455d85db9e4b5389a82da06c4de0284ff5408d2fe1c`. Original document, default preset without save reseeding, speed above 5 on HUD, paint 416501 and a separate miniPlay sentinel retained across navigation through 2048, Snake, Tic Tac Toe and Moto Apex. No audit, probe, trial or mechanical globals in these checks.
- BLOCKED for direct file navigation at offline.cjs:41 before page execution. Chromium returned `net::ERR_BLOCKED_BY_ADMINISTRATOR` at `file:///…/index.html#velocity-x`. PASS for the separate [disconnected HTTP-origin contract](contract.json) with 50 bundled files, nine embedded images, touch, simultaneous steering and boost, braking, pause/resume, paint, nine gates, one game-13 result and one exit. Native Android transport, file-origin storage and cold process restart remain unproven.

Without --raw the verifier checks frozen summaries only. With --raw it reads the rerun directory or an extracted 02-E archive, verifies digests and checks actual pose and recovery records. Keep the archived files read-only. Use the exporter only on a fresh capture with measured bind data.

## 02-H · Diagnostic accuracy and ownership

**30 December 2026.** Recovered [02-G](https://github.com/shararajat1823-tech/MobileApp_FreeGame/commit/9545a6422abe2a049a380aaf5516437b4043e548) in a separate full GitHub clone on this machine. The permanent remote verifier, seven unit tests and --raw over the same newly generated evidence passed there. [Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52652137828) succeeded. No production changes.

R3 ownership is in the [existing register](../../KNOWN_DEFECTS.md). Reviewed the mission sections of all 80 registered files and the relevant acceptance gates. The mapping uses the current briefs, including [hands](../../super-master-v3/phases/phase-21.md), [contact](../../super-master-v3/phases/phase-27.md), [walking](../../super-master-v3/phases/phase-31.md), [sliding](../../super-master-v3/phases/phase-54.md), [rise](../../super-master-v3/phases/phase-55.md) and [full return](../../super-master-v3/phases/phase-58.md). Later responsibilities are assignments only.

| Question | Finding and interpretation |
|---|---|
| Posed skin | [Probe](../../../../tools/bike-audit/diagnostics/probe.cjs) calls getVertexPosition and applies the actual skin world matrix after matrix updates. It evaluated 97,122,564 player vertex samples. Dominant weights identify regions, not anatomical boundaries. AI coverage is telemetry and state progression only. |
| Ground sign and depth | Barycentric interpolation of actual world-space asphalt triangles with seam wrapping. Gap = 1000 × (vertex Y − asphalt Y) mm, depth = max(0, −gap). Every tick had zero missing road samples and a full-road downward ray on the minimum within 0.01 mm. This is vertical distance, not road-normal distance or continuous collision detection. 1,319 of 7,786 ticks exceeded 10 mm across disjoint trials. See [per-case p95, duration and vertices](MEASUREMENTS.md). |
| Finger motion | Bind clone uses skeleton.pose, same bone order, local XYZW. Independent sign-invariant measurements and injected failures are in 02-G. World movement of the hand does not count as digit articulation. |
| Contact | Wrist/ankle-to-target solve, nearest hand/boot vertex to nominal IK point and nearest grouped vertex to inferred rigid site are distinct. See the three sets of readings in M-02-H/B. None measures physical contact area or load. Off-bike offsets cannot certify grip. |
| Crossing | [Mechanics](../../../../tools/bike-audit/diagnostics/mechanics.cjs) tests 33,458 unique skin edges against three rigid assemblies, excluding hits within 1 µm of segment ends. Recounted stage entries, multiples of 60 and tick 148 against raw crossing availability. 114 positive of 237, including 17/17 riding scans. Along-edge distance is not penetration depth. No trusted contact masks or watertight volume classification. Do not classify all hits as unintended or dismiss them as intended. Reverse-only, enclosed and coplanar cases can escape detection. |
| Foot drift | Group rows by fixture, side and non-null PlantTick. Take max DriftMm per group. 55/73 exceeded 20 mm. Runtime tracks a fixed material vertex in XZ while the lowest sole point remains within ±20 mm of the road in walking phase 2. The lowest vertex can change, a planted foot is unconfirmed, and absence of a window gives no clearance. |
| Deformation | 32,998 unique bind edges ≥2 mm, eight joint groups, absolute fractional change over 30% as a flag only. All groups had coverage, checks reject missing strain. Independent human review still required. |
| Timing | 120 Hz manual simulation suppresses numerical rasterization. Sampled video is 10 frames per simulated second. [Wall timing](EVIDENCE.md) uses actual intervals on a separate run. Short Low Linux llvmpipe windows and both failed 60 s tests remain CPU-rendered evidence. No conversion of ticks or footage into GPU FPS. |
| Default isolation | [Ordinary test](../../../../tools/bike-audit/diagnostics/ordinary.cjs) uses the uninstrumented document and probes for globals before and during play and after route navigation. No changed product bytes since the accepted baseline. The control arm has the shared replay clock, whereas the ordinary smoke has no clock changes. |

Risk limits remain explicit. In particular, repair and certification of loaded contact, animation realism, licensed assets and physical device performance are outside diagnostic implementation.
