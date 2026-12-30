# Phase 02 · Technical closure review

## Current verdict · 02-R · 30 December 2026

- GitHub test branch status: UPDATED. See the [recovery receipt](../REMOTE_RECEIPT.md) and commit history.
- Actual TEST website deployment status: UNCHANGED. Android CI: PASS for 02-Q, the last diagnostic change.
- Total mandatory test cases: 1,507. Executed: 1,503. Passed: 1,501. Failed: 2. Blocked: 1. Untested: 3.
- Regression test results: both browser suites passed three consecutive pairs. The complete mandatory gate failed on score persistence and exact evidence reproduction. Zero all-green cycles.
- Production status: UNCHANGED. Phase approval readiness: NOT READY.

**Scope and evidence.** Supersedes the 02-O verdict only for the newly verified configurations. See [accelerated runs](#02-r--accelerated-regression-review), [Windows attempts](windows.json), [earlier attempts](regressions.json), [owner assignments](../../KNOWN_DEFECTS.md), [remote verification](../REMOTE_RECEIPT.md). Count each unit once using [the original method](#counting-and-acceptance). Supplementary probes, negative controls and repetitions never add passes. Historical failures remain visible.

| Unique checks | Outcome |
|---|---|
| 1,440 steering rows | PASS, including 720 positive and 720 negative boost cases, no steering-only falls |
| Six seeded crash returns | PASS for state order and sustained return only |
| Seven diagnostics, 37 shared entries across seven files, lint and typecheck | PASS |
| Ordinary routes, disconnected bridge stub, Android CI, independent recovery | PASS within documented bounds |
| Exact raw evidence comparison | FAIL · Windows device and trace hashes differ from the frozen environment |
| Browser offline process restart | PASS |
| Shared best across tabs | FAIL · SAVE-01 |
| Both full browser suites | PASS on the matched Windows host |
| Matched GPU host and file-based launch | PASS in desktop Chrome |
| Original archive | BLOCKED pending access to the matching ZIP |
| Installed Android offline WebView, real bridge, forced termination and restart | UNTESTED pending an authorized device with TEST installed |

**Hold.** Preserve all 75 original tracking rows and owners. No gameplay, model, engine or release changes. Do not advance. The following 02-O figures are historical.

## Historical status at 02-O

## Phase 02 regression remediation · 02-O

- GitHub test branch status: UPDATED. Final SHA in the remote receipt and Git history.
- Actual TEST website deployment status: UNCHANGED.
- Android CI: PASS for the test corrections at 02-M and the stability checkpoint 02-N. See the receipt for later runs.
- Total mandatory test cases: 1,507 counted verification units in this review.
- Total tests executed: 1,501.
- Passed test cases: 1,498.
- Failed test cases: 3.
- Blocked test cases: 3.
- Untested test cases: 3.
- Regression test results: FAIL. PWA and gameplay interactions did not finish successfully. A two-tab save integrity case also failed.
- Consecutive successful regression runs: 0 of 3 required pairs.
- Production status: UNCHANGED.
- Phase approval readiness: NOT READY. No Phase 03.

**30 December 2026.** This status supersedes the earlier delivery and review recommendations. See [the investigation](#regression-remediation), [local attempt ledger](regressions.json), [register](../../KNOWN_DEFECTS.md), [permanent gate](../../PROJECT_MEMORY.md#zero-failure-gate-for-all-80-phases) and [remote receipt](../REMOTE_RECEIPT.md). Phase 02 stays open.

### Counting and acceptance

Count unique verification units once. Runs and retries remain in the history. The 1,440 handling rows already include both boost groups. A browser suite is one mandatory gate even if it stops at its first failing assertion. Downstream checks are unreached, never treated as individual passes. Counts do not estimate unexecuted nested assertions. CI is one build gate per revision, counted once for the reviewed changes. Supplementary probes, expected negative rejections and open product findings are separate. The three blocked items include the requested hardware and archive checks, even though they depend on availability.

| Verification unit | Count | Result |
|---|---:|---|
| Steering, including 720 positive and 720 negative boost cases | 1,440 | PASS. No steering-only falls |
| Seeded crash returns, ordered and sustained | 6 | PASS for state progression only |
| Diagnostic units | 7 | PASS |
| Shared Node runner entries across seven files | 37 | PASS. Includes the arcade helper file load |
| Configured lint and typecheck | 2 | PASS, only configured files |
| Raw evidence comparison, ordinary routes and saves, disconnected HTTP bridge stub, Android CI, independent recovery | 5 | PASS in the documented configurations |
| Offline Chromium process restart with a pre-existing record | 1 | PASS. Browser profile only |
| Cross-tab shared best score | 1 | FAIL. SAVE-01, separate product repair required |
| PWA browser and gameplay interactions | 2 | FAIL. No full-suite success |
| Actual file launch, matched hardware-GPU run, original archive recheck | 3 | BLOCKED |
| Installed Android WebView offline session, real bridge calls, save after forced process termination | 3 | UNTESTED |

**Assessment A.** The registered measurement and isolation checks remain reproduced. The diagnostic changes passed within the tested scope. The fourth checklist item fails because the browser suites stopped, a cross-tab save check failed and native coverage remains incomplete. The fifth lacks current access to the complete archive and owner review. No waiver.

**Assessment B.** Product quality remains below target. None of the future-phase defects were repaired. All 75 original rows including their owners are intact. A return to Riding does not establish realistic animation. No release or progression approval.


## Historical review through 02-I

30 December 2026 · TEST only · Owner requested a closure review before deciding whether to accept Phase 02. [Registered brief](../../super-master-v3/phases/phase-02.md) · [technical standards](../../super-master-v3/standards/TECHNICAL_STANDARDS.md) · [execution protocol](../../super-master-v3/standards/EXECUTION_PROTOCOL.md) · [original authorization scope](SCOPE.md) · [02-E report](REPORT.md) · [prior receipt](https://github.com/shararajat1823-tech/MobileApp_FreeGame/blob/991773f5a8a65d9045920ee065af302a1a74fa55/docs/aaa-motorcycle/qa/REMOTE_RECEIPT.md).

**Historical decision — [02-I final acceptance review](#02-i--final-acceptance-review). HOLD.** The following sections preserve 02-F through 02-H evidence.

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

## 02-I · Final acceptance review

30 December 2026 · test only · **HOLD for owner decision.** The [02-E matrix](REPORT.md) is historical. This assessment incorporates 02-F negative controls, [02-G](https://github.com/shararajat1823-tech/MobileApp_FreeGame/commit/9545a6422abe2a049a380aaf5516437b4043e548) and [02-H](https://github.com/shararajat1823-tech/MobileApp_FreeGame/commit/e1d4f99b3c4add82485f868577122b9d3ebfecc4). See [receipt](../REMOTE_RECEIPT.md) for the verified checkpoint identity.

**Authority.** Reviewed the recorded 02-A [authorization and D1–D6 plan](SCOPE.md), [owner context](../../CONVERSATION_CONTEXT.md), [directive](../../SUPER_MASTER_DIRECTIVE.md), registered Phase 02, permanent standards, execution protocol, baseline and 02-E through 02-H. The verbatim original authorization message was unavailable in this session, repository history and GitHub issue search. The registration template is not evidence of a separate grant. The owner's current closure request authorizes this bounded review and guard corrections. Confirm completeness of the recorded scope before acceptance if the original message included additional tests.

### Assessment A — Diagnostic implementation quality

The two demonstrated diagnostic implementation failures have been corrected and retested. The diagnostic toolset is fit for reproducing the specified measurements within the limits below. **HOLD. Checklist 4 has failed browser regressions and unresolved native checks. Checklist 5 needs owner review and evidence confirmation.** Status applies to the exact criterion, not to a future quality gate.

| Registered checklist item or required slice | Status | Expected and observed evidence |
|---|---|---|
| Prerequisite | PASS | Accepted 01-E technical baseline and dated 02-A scope, full Git history and intact V3 package. See SCOPE and 02-G. |
| Mission 1a · skinned calf/toe probes | PASS | Both sides and whole player mesh, zero missed road samples, ray agreement. See 02-H. |
| Mission 1b · palm and peg probes | PASS | Both nominal hand and boot offsets, solved joints and inferred rigid sites exported separately. Anatomical contact, load and support remain uncertified. |
| Mission 1c · digit-local rotation | PASS | 30/30 labelled, actual local quaternions compared to bind and first pose, malformed and moving controls exercised. |
| Mission 1d · deformation | PASS | Bind-relative strain and counts, eight joint regions, step discontinuities and candidate drift. No art verdict from strain. |
| Mission 2 · simulation samples | PASS | Eight paired series, 7,786 contiguous ticks at 1/120 s. Independent 237-scan mechanical schedule disclosed. |
| Mission 3 · CSV and JSON | PASS | Per-fixture rows, 420,444 ordered pose records, separate mechanical exports. [Units and null semantics](PROBES.md). All 48 corresponding control/data files matched. |
| Checklist 1a / D1 · M-01 | PASS | Reproduced 253.940877 mm at 1.358333 s, vertex 8798. Matched both wall cases. All eight still exceed the game clearance flag. |
| Checklist 1b / D2 · M-02 | PASS | Reproduced 30 static joints with 0 rad change over time. This is still a grip failure. |
| D3 · geometry and mechanics | PASS | 12,474/21,039 rider and 186,202/245,754 bike vertices/triangles. Hubs, wheelbase, fork, lean, scalar load and rigid crossings rerun. Unsupported articulation channels stay null. |
| D1–D3 · six recovery fixtures | PASS | Ordered phases 0–4 and stages through Riding, six players and four co-seeded AI. See 02-G for exact return ticks. No support or realism certification. |
| Checklist 2 / D4 · disabled by default | PASS | Unchanged web/app trees, opt-in QA-only scripts, ordinary navigation smoke with no hook globals. |
| Checklist 3 / D4 · no false pass | PASS within tested contract | Replaced both invalid assumptions. Seven tests, real-row mutations rejected, full raw rerun passed. Summary-only mode explicitly identifies its narrower coverage. Missing device, contact and owner evidence stays open. |
| Checklist 4 / D6 · existing route | PASS | Unmodified #velocity-x launches and HUD advances. Navigation back after other games succeeds. |
| 4 · race and controls | PASS | Steering, brake, pause/resume, boost and finish assertions passed. 1,440 unique steering cases, zero falls. No physical controller certification. |
| 4 · saved progress | PASS in browser | Paint and unrelated score marker retained through document navigations. In-session result flow also passed. Native persistence covered separately. |
| 4 · Android build and unit tests | PASS at diagnostic revision | 02-E, its receipt, 02-F and 02-G push runs verified independently. Later documentation CI recorded separately. |
| 4 · offline bridge contract | PASS in simulation | Disconnected bundled-file allowlist on intercepted HTTP origin and bridge stub. One game-13 result and one exit. |
| 4 · actual file origin | BLOCKED | Managed browser stopped file navigation before game code. No file-scheme success. |
| 4 · installed WebView, real bridge and post-termination save | UNTESTED | No physical Android device or installed package session. The native portion of this regression is unverified. |
| 4 · unrelated games | PASS focused | Shared Node files, ordinary routes, voice and room checks passed. Other evidence below. |
| 4 · PWA regression | FAIL | Default Quay menu timeout, Linux offline speed timeout. Subsequent full offline/update assertions UNTESTED in these runs. |
| 4 · full interaction regression | FAIL | Default Moto Apex layout timeout. All 14 Android-emulation and desktop layouts passed on Linux retry, which later failed the Snakes & Ladders timer. Remaining downstream assertions UNTESTED in these runs. |
| 4 · production, identifiers and unrelated product unchanged | PASS | No changed runtime, signing, distribution, dependency, workflow or other game paths. Only existing test branch advanced. |
| D6 · local lint | PASS | Project ESLint command exited 0. Scope in 02-G. |
| D6 · local types | PASS | Project TypeScript command exited 0. Scope in 02-G. |
| D6 · remote integrity | PASS through 02-H | Verified remote tips and ancestry, separate checkout at 02-G, identical product and recovered raw checks. Final recovery recorded separately. |
| Checklist 5 / D5 · matched before/after | PASS | 7,786 controls matched, 258/258 overlapping visual states historically matched with two additional frames excluded. No shipped benchmark delta. |
| D5 · capture and overlays | PASS at 02-E | 260 pairs, normal and quarter-speed playback, wireframe and grip views recorded in [EVIDENCE](EVIDENCE.md) and [frames](frames.json). Fresh full-media verification below. |
| D5 · timing instrumentation | PASS | Real elapsed intervals, CPU, draw, resource, heap and buffer metrics present. GPU queries unavailable. The software runs themselves failed the product targets. |
| 5 · raw evidence delivered and indexed | PASS at 02-E | Archive integrity historically verified, 609 entries. Current numerical replay matched 50/50 selected hashes. Original pixels are external. |
| 5 · independent access to complete retained archive | BLOCKED | Delivery receipt exists, durable approved copy not accessible here. Request owner retention confirmation. |
| 5 · individual statuses, defects and handoff | PASS | This matrix, [register](../../KNOWN_DEFECTS.md), checkpoint records and separate remote receipt distinguish observation, acceptance and release. |
| 5 · explicit owner acceptance | BLOCKED | Await owner decision. No automatic progression. |

### Assessment B — Overall game quality

**FAIL against permanent quality objectives. NOT READY for release.** The verified regression baseline includes steering, boost and six state progressions. It still exhibits below-road skin, static fingers, grouped mechanical motion, scripted recovery, readability and material defects. The crossing, hand/boot, deformation and possible sliding observations require inspection. Physical device quality, native transport, sustained hardware budgets, independent realism and production rights remain open. The diagnostic fixes change no game quality metric.

### Four separate classes and effect on acceptance

1. **A — Diagnostic implementation.** A-01 and A-02 are the only demonstrated validator failures. Corrected and retested at 02-G. No known failed diagnostic slice remains.
2. **B — Existing game defects.** See B in the [traceability matrix](../../KNOWN_DEFECTS.md) for the eight depth failures, 30 joint IDs, other measured faults and qualified warnings. The two broader browser suites also failed on this unchanged product. QA-01-Q/V/T block a clean regression verdict in checklist 4. The measured game defects block the relevant product gates. Their detection is required in 02. They must remain open through separately authorized repair and retest.
3. **C — Environment and evidence.** See the table below and C in the register. Missing verification cannot be scored as passed. Local lint and type blockers are resolved.
4. **D — Future requirements.** D-CON, D-COL, D-ART, D-STRESS and D-PLAT require later contact authoring, physical calibration, independent review, sustained testing and platform qualification. They are not conditions for implementing the probes. They remain requirements at their named gates.

| C gap | Available alternative evidence | Risk and decision |
|---|---|---|
| QA-01-F · file policy and absent hardware | Same bytes, signed TEST build workflow, browser stub, ordinary saves and route smoke | File URI permissions, asset loading, native result/exit transport or saves after process death could still fail. Blocks unconditional checklist 4. Repeat offline.cjs on an authorized file-capable host and exercise the installed TEST build offline through cold restart. If deferred, obtain explicit owner acceptance of diagnostic scope only. |
| QA-01-Z · no original ZIP in this workspace | Historical 609-entry receipt and exact numerical comparisons | Media loss would prevent exact visual replay. Confirm owner retention in approved storage and verify the ZIP and internal manifest before claiming current independent evidence access. |
| QA-01-G/A/I/P · no timer results, phones or physical pad | Software timing, emulated controls, earlier M5 and GT 610 observations | No inference about sustained physical GPUs, thermals, controls, memory or mobile experience. Blocks platform certification. Does not invalidate the measurement implementation. |
| L-01-A/M/B · missing source rights and cleared production sample | Runtime credits, Blender 4.3.2 installed, prior inventory | Editable source, motion and redistribution remain unproven. Blocks new intake and production qualification. No asset change here. |
| Original authorization wording | Dated scope, implementation matrix, project memory and current owner instruction | An unrecorded supplemental criterion could be missed. The owner should confirm the dated scope covers the original grant before approval. |

**Phase 03 recommendation.** Hold now. Renderer work could proceed safely only after the owner accepts the Phase 02 diagnostic milestone with any residual verification explicitly recorded, then separately authorizes Phase 03. Keep the same fixtures and permanent targets. First repeat the failed suites on an approved representative host. Resolve the failures or obtain an explicit owner decision to carry these unchanged-build results as named exceptions to this diagnostic milestone only. Resolve native and archival gaps or record their limited deferral without a PASS. Require relevant validated inputs and baseline checks before any subsequent changes. Do not defer clearance, contact, licensing, human review or hardware requirements past their registered gates. No Phase 03 work performed.

### Additional regression evidence and reproducibility

- [02-H Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52652721250) succeeded. Read the Gradle bundle and WebGameScreen integration. The first ad hoc static check searched for a literal slug in VelocityDescriptor.kt and failed because the code references a constant. Following the reference passed. VelocityDescriptor uses WebGameScreen(GameIds.VELOCITY, onExit), GameIds.kt resolves velocity-x, WebGameIds and the web slug table both use index 13. The file URL and result bridge declarations are intact. [Phase 01](../phase-01/MEASUREMENTS.md) also records a Windows file launch and stub at 31 HUD speed. None of these exercises an installed WebView here.
- `node tools/bike-audit/assets.cjs | cmp - docs/bike-racing/qa/phase-01/assets.json` matched. Local `node tools/build-site.mjs web fixture "$OUT/build" web "$(git rev-parse HEAD)"` at 02-H staged 15 TEST pages, with noindex,nofollow. No network deployment. The last recorded public TEST source comparison is [02-E](test.json). No new deployed SHA claimed.
- Confirmed drive delivery first positive at tick 72, 1 at 91 and 0 by 304 after release at 289. Zero delivery during every seeded player fall. As a supplement to the actual browser handling test, ran the existing boost state assertions from [velocity-browser.test.cjs](../../../../tests/web/velocity-browser.test.cjs#L521) in Node on the verbatim boostSpec and boostDrive from index.html lines 15486–15514. Used a non-player object (no audio), speed 25, full nitro, power/cool 0, request true, 1/120 s, rate and grip 1. Ignition, 42 more ticks to full delivery, brake cutoff, depletion, 160 alternating requests during lockout and 310 released ticks passed. Final charge 0.2104667. Full outlet, sound and livery synchronization remain [Phase 59](../../super-master-v3/phases/phase-59.md).
- Browser regression runs used already installed Playwright 1.58.2. Commands below used fresh temporary contexts, one suite at a time with a 540 s outer watchdog. All file and browser restrictions remained in force. No test file changed.

```sh
unset MOTO_LOW MOTO_SLOW_UI
node tests/web/voice-browser.test.cjs
node tests/web/room-turns-browser.test.cjs
node tests/web/pwa-browser.test.js
node tests/web/gameplay-interactions.test.js
```

Voice (synthetic microphones, direct and backup) and room turns (in-memory Firebase, Chess, Arrow Escape, Ludo and Snakes & Ladders) passed. These rechecks supersede prior workspace timeouts only for this session and configuration.

| Check | Observed outcome | Meaning |
|---|---|---|
| Default Chromium PWA | FAIL. Installability passed. pwa-browser.test.js:94 exceeded 30 s waiting for [data-q=ride] on Quay. | The optional Quay transition did not meet the suite wait. Subsequent offline assertions did not run in this attempt. |
| Linux PWA retry | FAIL. Reached Ride, selected rain, set offline, reloaded and reached rain/ride again. Line 104 timed out after 30 s waiting for the HUD to exceed 15 km/h. | Offline assets and controls were reachable. The suite never reached all subsequent game and update checks. No PWA-wide pass. |
| Focused Quay follow-up | FAIL. After the click the offline HUD read 0 km/h and 0:00.000 at 30,014 ms, then 16 km/h and 0:00.358 at 76,189 ms. Document visible, no page errors. | This is diagnostic only. The 30 s gate remains unchanged. |
| Default Chromium interactions | FAIL. Profile persistence, analytics, eight Tic Tac Toe lines, previews, replay and draw passed. gameplay-interactions.test.js:215 timed out waiting 6 s for #vx in the emulated Android layout sweep. | The wait concerns Moto Apex. No evidence that Phase 02 changed the screen or caused the failure. |
| Linux interaction retry | FAIL at line 852. Both 14-screen sweeps and the three-view Back test passed. Arrow Escape through Ludo checks passed. Snakes & Ladders showed 7 s where 9 or 10 s was expected after pause, resume and clock advance. | Emulation only. The screen-specific deadline was still 6 s. |

The Linux interaction retry used `node -r ./tools/bike-audit/diagnostics/linux.cjs tests/web/gameplay-interactions.test.js` without MOTO_LOW or MOTO_SLOW_UI. For PWA, applied the executable, environment and launch arguments from that same preloader to Playwright's launchPersistentContext via a disposable runner. No page policy, product, assertion or committed suite edits. The focused Linux follow-up ran the same PWA sequence through line 104, recording the elapsed wall time and reading the existing HUD without changing the clock. A later observation cannot satisfy an expired assertion. Quay caps elapsed time at 0.1 s per callback and has a 2.55 s intro when reduced motion is off (16981–17044). Slow rendering is plausible. The exact cause of each timeout remains unproven. Preserve the failed runs and repeat unmodified on supported hardware before any unconditional regression sign-off.

For QA-01-T the exact Snakes & Ladders clock block from gameplay-interactions.test.js (clock block around line 852, using the existing local server and fresh browser each time) returned 8 s, 8 s, then a pass in three isolated Linux attempts. Two failures remain. This points to variable timing and does not establish a cause. No changes to Snakes & Ladders or the suites. Risk includes an incorrect visible countdown or a timing-sensitive harness. The downstream portions of the failed full suites remain unverified on this host. Keep the passing room test separate because it uses deliberately shortened timers.

### Persistence and change boundary

The [02-E list](REPORT.md#changed-file-register) covers the original implementation. Relative to 02-F, these are the closure changes under docs/aaa-motorcycle/ unless prefixed by /.

| Save | Paths |
|---|---|
| 02-G, 02-H, 02-I | CURRENT_TASK.md, LIVE_CHECKPOINT.md, HANDOVER.md, PHASE_PROGRESS.md, CHANGELOG.md, KNOWN_DEFECTS.md, qa/phase-02/CLOSURE.md |
| 02-G | qa/phase-02/{bind-local,ordinary}.json, /tools/bike-audit/diagnostics/{checks.test,diagnose,export,ordinary,probe,recovery,verify}.cjs |
| 02-H, 02-I | qa/phase-02/REPORT.md |
| 02-I | PROJECT_MEMORY.md, CONVERSATION_CONTEXT.md |
| Separate verification receipt | qa/REMOTE_RECEIPT.md |

Check with `git diff --exit-code 1ac4aa4 HEAD -- . ':!docs/aaa-motorcycle/**' ':!tools/bike-audit/**'` and `node docs/aaa-motorcycle/qa/verify.mjs --remote`. Web tree 13b677707507259e931b34ede4198f734595285a and app tree ddff9fe23dc576995253f01e6902fe3a5057c1bb preserved. No changed assets, licenses, dependencies, signing, engine or production files. Pushing test runs existing Android TEST automation. Docs and QA paths do not meet the web publication path filter. No deployment or distribution approval is implied.

## Regression remediation

### 02-J · Recovered scope and test plan

30 December 2026. Owner withheld acceptance. [Permanent gate](../../PROJECT_MEMORY.md#zero-failure-gate-for-all-80-phases) applies immediately, including the hard stop on any mandatory failure or missing verification. Earlier suggestions to carry exceptions into Phase 03 are superseded. Only QA and verified test defects are authorized.

Recovered 02-I and receipt cff669f4c2275e620dec710600646ff0acbaf08f with the remote verifier, clean 0/0, no newer commits. [Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52655102352) passed. V3 manifest, 89 files and 80 linked briefs verified. Read the surviving 02-A authorization, D1–D6, registered brief, protocol, standards, reports, defect assignments and checkpoint. The earlier verbatim grant remains unavailable. No original ZIP in the available workspace. Retain the 609-entry historical receipt.

Compare 01-E receipt 1ac4aa46c2d2913a8547087a9f650c120febb917 (git archive web tests) with cff669f (checkout). Git diff on web, app and tests empty. Same Node 24.22.3, Playwright 1.58.2, default bundled Chromium, isolated profiles, one browser suite at a time, Linux AMD EPYC 7763 with a two-core quota, no exposed DRI or NVIDIA device. No MOTO overrides. Run both original commands above, preserve exits, compare QA-01-Q Ride and offline >15 km/h, QA-01-V visible #vx in 6 s and QA-01-T 9–10 s after pause. Diagnose with measured scheduling and renderer data. Require negative controls before accepting a test fix, then three consecutive complete pairs. Retain all product findings. Initial TEST worker release test-081902cc545b3494839bf27b78c6a29f01a31686-7be03b7.

First baseline PWA attempt failed at line 94. The first baseline interaction invocation stopped before testing because my export omitted tools/build-site.mjs. Added the unchanged baseline tools and package.json to the disposable copy for retry. The first batch wrapper printed the exit code of date instead of Node. Disregard its exit column for both original revisions, retain individual stderr and verdicts, and save Node status immediately for subsequent runs.

### 02-K · Matched comparison and timer diagnosis

[Attempt ledger](regressions.json) stores UTC start/end, command output and Node exits. Paths and ANSI sequences normalized. Null exits mean the first wrapper lost the code, never a pass. A named start without an end is pending. Earlier 02-I attempts above remain part of the history. Applied the same conditions to both copies, including the exact build helper (12d53c8561257a33ac301efc1fa8124fbe1affe0). Git tree IDs for web, app and tests were respectively 13b677707507259e931b34ede4198f734595285a, ddff9fe23dc576995253f01e6902fe3a5057c1bb and 23d8588029370502225064b96b943774f611d407. The 02-J commit changed instructions and records only.

| Original command on bundled Chromium 145.0.7632.6, ANGLE SwiftShader | 01-E receipt | cff669f | Conclusion |
|---|---|---|---|
| node tests/web/pwa-browser.test.js | FAIL 94 after installability | FAIL 94 after installability | Same 30 s Ride failure, offline and updates unreached |
| node tests/web/gameplay-interactions.test.js | Setup interrupted, retry FAIL 215 | FAIL 215 | Same 6 s Android-profile #vx visibility timeout after profile, analytics, three sizes and Tic Tac Toe. Later steps unreached |

This comparison finds no introduced product delta. It does not clear the failures. The waits start after the initiating Playwright actions, not at navigation. No hardware GPU exposed. A fresh clone recovered 02-J with full history, prior receipt, clean tree and zero divergence. [Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52661832644) passed. Separately dispatched [existing PWA validation](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52662477752) on test. GitHub artifact lists for 02-E, its receipt and 02-I contained only GameWePlay-debug-apk.

**QA-01-T — verified timing defect in the test.** Ran the original Snakes clock block three times in fresh contexts on Chromium 156.0.8078.79, Mesa llvmpipe LLVM 19.1.7. Read performance.now(), the timed player's --time fraction, click and dialog events and the existing text by observation. The Playwright clock installed at line 840 continues to advance during real UI waits. In attempt 1 the turn started at 4488 ms, Pause opened at 21774 ms (17286 ms later), and 43.01% remained through the full 60000 ms jump. The next 5500 ms jump yielded 23.99%, correctly displayed as 8 s. Attempt 2 already showed 10 s at the blank-label check. Attempt 3 took 18275 ms to open Pause, preserved 39.60% through the jump and showed 7 s at 20.44%. The old check assumed precisely 15000 active ms before pausing. Reproduce exact timing in the test only, retain all elapsed intervals and assertions, inject broken durations and a leaking pause, then check a real unmocked clock separately. No board repair authorized.

Lint and typecheck passed in their configured scope. The seven Node files returned 37/37 runner entries, no skips. The seven diagnostic tests and historical summary verifier passed. Chromium still denied the actual offline.cjs file navigation at line 41 before script execution. No ADB, emulator, USB handset or KVM is exposed. Installed WebView, native calls and restart persistence remain untested.

### 02-L · Test-only countdown correction

The Snakes & Ladders turn test in tests/web/gameplay-interactions.test.js now starts the existing Playwright clock in manual mode before loading the game. Only user-interface automation latency is excluded. Advancements are still 15,000, 60,000, 5,500 and 10,000 ms. The test restores the normal clock for the Computer. The blank label, 9-or-10 s display, expiry hint, untimed Computer and subsequent human turn assertions remain. Added turn fraction checks for half remaining before and after the pause and 9.5 seconds remaining after 20.5 s of active time. This makes a clock leaking during pause independently detectable. No change to the game's 30,000 ms timer, WebGL frame clock or any deadline.

Reproduction for the focused tests in [the ledger](regressions.json) uses the existing local server and browser setup through launch, fresh timed contexts, page-error check and the complete block from the Snakes clock comment to the iPhone Safari sound comment. The corrected block passed three times in Chromium 145. **Negative controls as expected**, run by intercepting only the temporary page HTML with Playwright before navigation. Replacing turnTime=30000 with 27000 or 33000 separately failed the halfway check at 0.4444 and 0.5455. Removing the box.open pause condition failed the second check because the turn had expired. No mutation in the checkout. These expected rejections do not count as failures. The first complementary wall-clock probe attached to the menu root replaced on Play and collected no events. Its analysis failed, pending a document-level observation. A focused pass cannot substitute for a full run.

**QA-01-V** · Isolated original device loop on the default browser. A MutationObserver saw the vx-front root at 9438 ms. The page reported adjacent 4249 and 10987 ms main-thread tasks starting at 11660 and 15909 ms. Playwright timed out after 6006 ms, then a page read at 26907 ms returned width 393. This identifies a responsiveness stall around 3D startup. Early DOM insertion cannot prove visibility, and task length alone does not isolate a specific shader. On distro Mesa the observed loop stopped earlier on Back during a 6 s actionability wait. An instrumented distro PWA invocation lost the failure detail during page shutdown while the stylesheet navigation was outstanding. No PWA or layout pass.

[GitHub Ubuntu 24.04 comparison](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52662477752/job/162973976170) on 02-J also failed both suites. PWA reached the offline rain control at line 101, visible and stable, then timed out performing the click (30 s). Interactions timed out at line 236 clicking Back after scrolling (6 s). The failing game for this specific Back step was not logged. The independent rules, room, transport, manifest, brick and Chromium/WebKit Climb steps succeeded. The runner does not establish a hardware-GPU result. [02-K Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52663122723) passed. Offline browser contract reproduced 50 files, 9 embedded images, paint, simultaneous steering and boost, pause, 9 gates and a single result and exit. This uses a disconnected HTTP origin and a stub.

### 02-M · Error reporting and regression evidence

**QA-01-Q test infrastructure.** If the readiness assertion failed before the delayed stylesheet loaded, control skipped the await on navigation. Profile teardown then produced an unhandled navigation error, masking the original failure. In tests/web/pwa-browser.test.js, Promise.all now observes navigation and the existing readiness checks together. The stylesheet is still released in finally. All assertions and deadlines remain. The Quay checks are unchanged and move down two lines. In a disposable DocumentContentLoaded hook, applying display:none!important to main .card caused the original snippet to fail with page.goto target closed and the revised snippet to fail with locator.tap Timeout 5000ms on the first card. See css-before and css-after in the [ledger](regressions.json). Both are expected negative results. The normal observed run reached installability and still failed waiting for Ride.

**QA-01-T supplementary checks.** Corrected block also passed on Chromium 156 Mesa. The real-clock retry on Chromium 145 observed the document body, with no Playwright clock installed. Paused after 12.411 s, held the same 0.5885 fraction over a five-second sample, resumed after 6.248 s paused. The 10 s label appeared at 20.022 s active and the turn expired at 29.831 s active. Within the probe's ±0.5 s screening window, independent of the deterministic assertions. The 169 ms early observation is retained. The game samples the dialog every 250 ms (web/index.html lines 9200–9211). Charging or discarding an entire interval at a boundary can shift elapsed time. Do not certify exact pause-edge accuracy. If exact boundary compensation is required, separately authorize measuring the outstanding fraction at dialog open and rebasing at close, then sweep sub-tick pause offsets. No game edit.

**Reproduction.** Repeated the 02-G numerical commands above on Chromium 156 and llvmpipe with MOTO_LOW=1 solely for the original fixed numerical fixtures, MOTO_SLOW_UI unset throughout. Manual simulation does not measure rendering speed. Seven diagnostic checks, 37 shared test entries from seven files, lint and type checks passed. Repeated contract, handling, diagnose, export, mechanics and verify --raw. Matched all 50 files, 7786 paired ticks, six ordered seeded returns including the 120-tick minimum and 114 positive scans of 237. All 30 digit rotations remain static. Original road peaks reproduced. Handling CSV SHA-256 dc7ec39f4b4dd23ca33d0bdf00fb6aff30a9274e54dc4ef12d7712035f84e689. Independent CSV audit found 1440 unique keys across the first five columns and zero falls. All 720 boost-on peaks were 0.5782–1 and all 720 controls were zero. [02-L Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52663584699) passed.

**Strict launch configuration.** The first extra ordinary smoke with a launch-only Mesa preloader, no MOTO flags, failed the default 30 s wait for speed above 5. No inference about downstream routes. For the compositor comparison and three consecutive attempts use the following temporary preloader, outside the checkout, resolved from the repository root. Only browser launch differs. Same Mesa WebGL 2.0 llvmpipe, Chromium 156, same game default quality, time, controls, viewports and waits. The extra flag moves browser composition to software. Omit just --disable-gpu-compositing for the first Mesa checks. No edits to browser policy. Full pairs use fresh processes in PWA then interaction order with no observers.

```js
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd()]}))
for (const key of ['launch','launchPersistentContext']) {
  const original=chromium[key].bind(chromium)
  chromium[key]=(...args)=>{
    const opts=args.pop()||{}
    return original(...args,{...opts,executablePath:'/usr/bin/chromium',
      env:{...process.env,EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1',LP_NUM_THREADS:'2'},
      args:[...(opts.args||[]).filter(s=>s!=='--enable-unsafe-swiftshader'),
        '--enable-precise-memory-info','--use-gl=angle','--use-angle=gl-egl',
        '--disable-software-rasterizer','--ignore-gpu-blocklist','--enable-webgl',
        '--ozone-platform=headless','--enable-gpu','--disable-gpu-compositing']})
  }
}
```

Run each as `node -r "$OUT/compose.cjs" tests/web/pwa-browser.test.js` and `node -r "$OUT/compose.cjs" tests/web/gameplay-interactions.test.js`, saving stdout, stderr and each exit before continuing. In the separate observed Android layout block #vx resolved in 2319 ms, followed by Back failing its original 6 s wait. Long tasks reached 11921 ms. In the observed PWA run the Quay root was inserted 40 ms after the click but Ride missed 30 s. Distinguish these focused observations from the consecutive pairs.

### 02-N · Stability checkpoint

[02-M](https://github.com/shararajat1823-tech/MobileApp_FreeGame/commit/2b73c952b0186afa287bf1b43835198d1e43516b) contains both test fixes. [Android CI passed](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52664564652). Independent full-history checkout fast-forwarded to 02-M. Verified hashes, clean 0/0, unchanged app, web, package and workflow trees, and byte-preserved original register with 75 distinct IDs. No intervening product changes.

Strict ordinary smoke with browser composition moved off the GPU process passed with the same default 30 s speed wait. Started on 02-L, which has identical game and smoke-test files to 02-M. The captured ordinary.json had SHA-256 8f856c3dd53faebe0d5ccaad0f658829e4cb2b7b788c9b6ba403c73707a811ea and matched [02-G](ordinary.json) except meta.commit. Retained miniPlay sentinel 123 and paint 416501 on 2048, Snake, Tic Tac Toe and return to velocity-x. No diagnostic globals. Do not extrapolate that result to every device or treat the first software timing miss as resolved.

[Local ledger](regressions.json) records the start of the three-pair series on 02-M. Pair 1 failed on Ride (96) and Back (236, button visible and stable, click in progress). Pair 2 PWA also missed Ride. Zero clean pairs at this checkpoint. Finish all attempts, preserve interruptions and reconcile the [independent CI run](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52664591247). Production and TEST website release markers still match the starting versions.

### 02-O · Regression verdict

Test sources identical to 02-M in all three local pairs. 02-N updated records only. Original and attempted runs, including setup and observation errors, stay in this file and the [attempt ledger](regressions.json). Each full invocation started at the normal entry point and failed on an existing assertion. No subtest selection, accelerated graphics assumption, quality adjustment, clock substitution on the races or increased test deadline. No completed clean pair.

| Local pair | PWA | Gameplay interactions |
|---|---|---|
| 1 | FAIL 96 · Ride visibility 30 s | FAIL 236 · Back 6 s during click |
| 2 | FAIL 96 · Ride visibility 30 s | FAIL 236 · Back 6 s following scroll |
| 3 | FAIL 106 · Offline rain selected, Ride clicked, speed did not exceed 15 km/h within 30 s | FAIL 236 · Back 6 s following scroll |

[Second independent GitHub validation](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52664591247/job/162980973482) with both test fixes reproduced the same two failures as the first validation. PWA line 103 timed out scrolling to rain after offline reload. The button had resolved, visible, enabled and stable. Interaction line 236 timed out waiting for Back to stabilize. Its separate Chromium and WebKit Climb check and the preceding shared and room checks passed. No physical GPU measurement on that runner. [Android CI 02-N](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52665211843) passed independently of web validation.

### Diagnosis and boundary

- **QA-01-Q · FAIL, performance and timing.** Quay startup includes decoding, shader compilation, texture uploads, a warm draw and first render before normal interaction (web/index.html 16336–16424 and 17114–17135). The direct trace below distinguishes those stages. In normal motion the 2.55 s intro and 100 ms elapsed cap per callback require at least 26 callbacks before acceleration, even with arbitrarily long real frames (16983–17044). The historical 16 km/h at 76.189 s and the new offline failure indicate insufficient real-time progress in these environments. No missing offline pack established. No physical-device verdict.
- **QA-01-V · FAIL, responsiveness and browser configuration sensitivity.** Insertion before long main-thread stalls, the occasional successful wait followed by a blocked Back click and the identical baseline show a real responsiveness issue on the tested stacks. The initial visibility timeout alone does not establish a missing layout or a specific rendering bug. The isolated compositor sweep reached Moto Apex immediately before Back failed. Do not infer which game was active in unlabelled line 236 failures. Preserve the six-second gate.
- **QA-01-T · test scheduling fault corrected in isolation.** Wall-clock observations and negative controls support the change. The original full-suite countdown result has no complete passing replacement. Keep open. Review dialog-edge sampling separately if indicated. No changes to Snakes & Ladders, Ludo or any gameplay.
- **Scope.** No isolated gameplay logic regression attributable to Phase 02. Software-rendered performance is a genuine failed observation. A representative accelerated comparison is still required. If confirmed on supported devices, seek separate authorization before staging nonessential startup work across frames, returning control to the navigation UI between batches and profiling the rain draw path. Target the measured hot stages without changing assets, effects, launch behavior, physics, elapsed-time clamps or tests. Recheck identical baseline and candidate, offline speed and Back responsiveness and require three complete clean pairs. No future-phase repair here.

### Save verification · SAVE-01

**New pre-existing product defect.** Same untouched web tree as 01-E. Discovered through test setup and reproduced using two real tabs with no storage injection. This is an actual failed saved-progress regression check. Do not dismiss it as an expected negative or count it as a new Phase 02 code regression.

1. The first disposable profile wrote miniPlay key 5 after the hub had already parsed its records. A 2048 move persisted a score of 4. After offline relaunch, the key was missing. An instrumented repeat showed that the stale in-memory map was empty and the key was **already gone before shutdown**.
2. Positive restart control with the record saved before page initialization. Seed the 2048 test board with two adjacent twos as in gameplay-interactions, reload the hub, select #2048, focus the board, press Left and verify score 4. Close the persistent browser context, relaunch Chromium offline with the same disposable profile and request /#2048. Confirm a service worker response, offline state, preserved score, board, previous board and sentinel 42. Undo restored the starting board. No real Android transport or force-stop inference.
3. Reproduction independent of the fixture. Fresh Chromium context, reduced-motion mobile viewport, service workers blocked, two tabs on the same local origin. Load hub A, then open #reaction-test in B. Click Go and the active panel. A can read slot 7 = 499 ms in storage but still has an empty in-memory map. Bring A forward and open #2048. After a Left keypress the shared map has only slot 2 = 0. In a separate control, reloading A after the 493 ms reaction result and before 2048 retained both entries. See tabs-live and tabs-control. No loss of the separate miniplay.reaction.v1 data was established.
4. web/index.html 3262–3263 reads the map at boot. The Reaction Test sync at 4441 and 2048 save at 4767–4774 write a whole snapshot. Before an authorized change, review all writers. Minimal proposed fix for the demonstrated sequence is to read the latest map at save, merge only the game's best using its scoring direction, and update memory and storage together. Exercise stale and simultaneous writers, both directions, better/worse scores, both tab orders, reload and offline restart. A simple read/merge/write alone does not guarantee atomic simultaneous updates. Obtain explicit shared-game scope before any product change.

### Blockers and next verification

- File navigation blocked by managed Chromium at the original page URL. Use an approved host permitting file URLs without changing policy. Test the installed TEST package on an attached Android device offline, exercise native result and exit, then force-stop and relaunch with actual saved progress. Browser storage and Android CI cannot certify these.
- No physical accelerator available. Repeat both full suites on an approved accelerated host, record renderer, device, browser, active effects and frame sampling, and compare the exact baseline and revised test code in matched conditions. Retain software results. No lower settings or extended waits to obtain a pass.
- The original owner ZIP is unavailable. Preserve the [historical verification](https://github.com/shararajat1823-tech/MobileApp_FreeGame/blob/991773f5a8a65d9045920ee065af302a1a74fa55/docs/aaa-motorcycle/qa/REMOTE_RECEIPT.md). Obtain the original in authorized storage and verify the [archive digest](REPORT.md#owner-archive), ZIP integrity, [609 entries](media.sha256) and both videos. The 50 reproduced files do not replace that archive.
- No engine, asset, licensing, dependency, signing, gameplay or deployment changes. The only code edits since cff669f are in the two named browser tests. The original V3 package is unchanged. Keep Phase 02 open. No Phase 03 work or approval request.

### Direct Quay observation and final repeat checks

The qtrace and qdetail ledger entries are additional failed diagnostics. For reproduction use the PWA test's local server, profile and handset dimensions with the 02-M compositor configuration. After service worker control navigate directly to /?quay=1#velocity-x. In the local response only, log performance.now() at Quay entry, after vxPacks, model completion, around renderer.compile, after texture upload, after the warm draw, at begin and at each HUD write. Frame columns are time in ms, stage, internal clock s, elapsed race s, HUD km/h, drawing width and height. No clock overrides or product edits. This direct path isolates Quay and does not replace the full menu test.

- First trace recorded model readiness at 2324 ms, synchronous compile calls at 2792–3286, texture work through 7473 and warm draw completion at 29996. The 22523 ms interval includes pose, submission and possible waits on queued work. It is not isolated GPU time. The first grid frame arrived at 30024. Ride missed the 30 s assertion.
- Second trace reached the warm draw at 27443 and the grid at 27490. Selected rain, went offline, reloaded, selected rain and clicked Ride. Offline assets were ready, document visible, navigator.onLine false and no page errors. Offline begin at 68242 ms. At 96340 ms (28.098 s later) the intro had advanced only 1.0 s. At 104380 ms the intro was still at 1.3 s of 2.55, elapsed race time zero and HUD 0 km/h. The 30 s speed wait failed. The game itself adjusted the drawing buffer from 546×1181 to 491×1063 and then 436×945 through its existing adaptive path. No test override. This confirms that slow callbacks plus the production delta cap prevented acceleration in this run. It does not isolate the cost of individual GPU operations. Preserve the intro and physics in any authorized optimization.
- On the corrected tree the three post-check sets each passed npm run lint, npm run typecheck, all 37 shared Node entries and seven diagnostic units. Test changes affect neither the lint nor typecheck file lists. Negative controls, observed failures and earlier interrupted attempts are retained. Test commands and exact named cases are documented in the sections above. Recheck GitHub and the two website markers independently from the receipt.

## 02-P · Accelerated regression review

Recovered [02-I](https://github.com/shararajat1823-tech/MobileApp_FreeGame/commit/2b0028462f56427e45adc8d202fdda382663b14e) and receipt cff669f. Inspected 02-J through 02-O. J registered the permanent gate, K matched failures, L corrected automated countdown sampling, M preserved startup errors, N and O documented incomplete stability and the shared-score defect. Recovered latest GitHub test at 21386c5d41b59f38a15a4cab7c4a09b95f61a4e3 from a fresh LF clone. The web and Android trees are unchanged since 1ac4aa4. The [prior attempts](regressions.json), 75 original register assignments and 02-O findings stand. Latest owner instructions permit test corrections and evidence only.

**Host.** Windows, Chrome channel, Playwright 1.62.1 and Node 26.15.1. A separate WebGL 2 query with both launch configurations identified ANGLE D3D11 NVIDIA GeForce GT 610. Keep all switches supplied by the original tests, stock settings, default deadlines and no Linux preload. Use a clean context per invocation. Commands, times and results appear in [windows.json](windows.json). The original TEST site stamp and 12 asset hashes matched again.

**Setup diagnosis.** Both original and current PWA suites failed waiting for a service worker controller in the default temporary profile. In a disposable copy of the PWA test up to that wait, observe service worker errors via CDP ServiceWorker.enable, inspect registration, caches.keys() and controller status. An install rejected with CacheStorage.open Unexpected internal error. The same observation with TEMP and TMP set to a short writable folder reported an active controller and release cache. This is a profile environment dependency. The long path and Windows temporary storage location changed together, so the underlying OS cause is unisolated. No browser protection changed. This observation overlapped the exploratory gameplay run. Exclude the exploratory runs from the matched series.

**Attempts.** The first archived comparison omitted tools/build-site.mjs. Its gameplay command failed before the suite. Restored tools from the same 1ac4aa4 archive and restarted the comparison. The current unmodified gameplay suite passed once during investigation. On the short path, the baseline PWA suite including result-screens completed. The rerun uses git archive of web, tests and tools at 1ac4aa4 versus the 02-O checkout with identical browser configuration. Invoke node tests/web/pwa-browser.test.js then node tests/web/gameplay-interactions.test.js individually. Keep every failure, including setup errors. No original assertion or threshold changed.

The first publication check discovered remote receipt 7bcfe98. The owner confirmed sole-writer continuation on that receipt. Fast-forwarded with no overlap. Both corrected baseline setup attempts now ended cleanly (95.8 s PWA and 127.1 s interactions). The 02-O stability series is in progress.

**Recovery defect.** The unmodified recovery verifier rejected duplicate active SHA fields after 7bcfe98. Its historical 02-I ID and SHA now use historical labels. Both values and both receipts are retained. The same verifier must pass without relaxing its single-field check.

## 02-Q · Accelerated regression review

**Matched runs.** Chrome 159.0.8154.113 on the same Windows host, Playwright 1.62.1. No web or app diff between 1ac4aa46c2d2913a8547087a9f650c120febb917 and 02-P. The two test file differences are the documented error-reporting and turn-timing changes at 02-M and 02-L. Kept the original PWA navigation assertions, gameplay waits, loading deadlines and quality settings. The baseline has its own original tests. Use a short writable TEMP and TMP, PLAYWRIGHT_CHANNEL=chrome and no MOTO overrides. Each pair runs both Node commands serially. See [attempts](windows.json) and prior [software runs and deliberate failures](regressions.json).

**Interpretation.** Initial service worker cache installation failure on Windows precedes Quay. Moving only temporary storage established a working matched configuration, without proving why the former location failed. This is separate from the recorded Linux menu and offline stalls. Matched GPU successes rule out a universal broken route, missing pack or inevitable visibility failure. They do not repair slow rendering on the previously affected systems. GPU, OS and browser differ from the Linux series, so do not assign exclusive causation to the GPU. The Snakes & Ladders baseline can also pass under favorable scheduling. Keep the 02-L deterministic time assertions, its three negative controls and the independent wall-clock screen.

**Save investigation.** Added [a local diagnostic](../../../../tools/bike-audit/diagnostics/saves.cjs) for SAVE-01, the reload control and a persistent offline restart. Run each mode separately with Node from the project root. The tabs case now checks the shared best at first 2048 display as well as after input. No gameplay dependency. Keep a failing score check red. No archive located matching the required Phase 02 file name or 143,105,435-byte size. The distinct Phase 01 and V3.0 ZIPs cannot substitute.

[Android CI for 02-P](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52689830618) passed. HTTP 200 for both /test/ and /, SW releases test-081902cc545b3494839bf27b78c6a29f01a31686-7be03b7 and 7be03b749a71b583e05019fb57f2e7beb0f2406a unchanged. No release requested.

## 02-R · Accelerated regression review

Both unmodified baseline commands passed at 1ac4aa4. Every current pair reached the final PWA result screens and the last gameplay interaction check. No retries inside these three pairs. Read timings in seconds, including setup and teardown.

| Checkout | PWA | Interactions |
|---|---:|---:|
| Accepted baseline | 95.8 | 127.1 |
| Current 1 | 92.0 | 124.9 |
| Current 2 | 96.0 | 126.8 |
| Current 3 | 93.3 | 133.2 |

**QA-01-Q and QA-01-V.** Pass on this host. The earlier stalls remain evidence of performance limits on the original configurations. Do not certify all devices. No changed Quay deadlines, missing-game exclusions, visual-quality switches or gameplay edits. See 02-P for the Windows CacheStorage error and 02-Q for the configuration comparison. **QA-01-T.** The full countdown, pause and hand-off case passed on every matched run. A separate real-clock observation from a local origin using the same mobile viewport recorded the first timed seat, dialog open and close, 10 s label and timeout via a DOM observer. No virtual clock. Remaining fraction stayed 0.6015 across a five-second sample of a 5.582 s pause. Warning at 20.088 s active, expiry at 30.104 s, within the existing half-second screening window. No precise pause-edge certification.

**Continuity.** At 02-Q a fresh single-branch full-history clone passed the remote verifier. The entire cff669f defect register remains a prefix of the current register, including all 75 distinct rows and their phase owners. Independently checked 89 V3 files against the pinned manifest, 311 motion rows, 2,376 comparison states, 90 relative links and zero web/app differences since 1ac4aa4. [Android CI at 02-Q](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52690649197) passed. The [receipt](../REMOTE_RECEIPT.md) tracks subsequent GitHub recovery.

**Numerical checks.** No MOTO flags. On the 02-Q tree all ten circuits and twelve setups completed. Counted 1,440 rows, 720 with delivery above zero, 720 with no delivery, zero falls. The untouched replay and export validated the six seeded cases across 7,786 ticks of eight scenarios. Player returns for left impact, right impact, right wall, left wall, rear and lateral were 1287, 1287, 782, 782, 825 and 856. Every seeded participant sustained Riding at least 120 ticks. Static digits, road penetration, intersections and articulation remain open. The seven diagnostic units and 37 Node entries across seven files, configured lint and types all passed three consecutive sets with no test skips. See post1 through post3 for the exact commands and warnings.

**Exact evidence comparison · FAIL.** The pinned 609-entry manifest and frozen summary passed. Running the existing verify.cjs --raw against the new output failed its device equality assertion. The Windows GPU used a 1075 × 604 buffer, anisotropy 8, Chrome 159.0.8154.113. The reference used 768 × 432, anisotropy 2, Chrome 156.0.8078.79. No quality overrides or tolerance changes. The independent cross-host check compared SHA-256 against media.sha256 for handling.csv plus six files per scenario (before JSON, tick JSON, tick CSV, bone CSV, mechanical CSV and JSON). Only 13 of 49 matched, including handling.csv and all eight control JSONs. The browser version differed in the HTTP contract but all behavioral fields were identical. Model plus measured bind poses, race source and asset inventory matched.

Across the archived tick and mechanical summaries, recursively comparing all historic scalar fields under scenarios, joints, staticDigits, tickHz and geometry yielded 50 numerical differences out of 2,201. See deltas for field, historical value, current value and absolute difference. The largest was 2.9802322387695312e-8 rad on three bind deltas. The state sequences and control hashes agree. Tiny floating-point differences are consistent with host variation. Exact causes of all byte differences cannot be established without the original raw files. A second diagnosis, export and mechanical run from the independent 02-Q checkout gave 48 of 48 byte-identical trace files against the first Windows run (repeat-compare). No failure waiver. Recover the original bundle and reproduce on the reference stack before clearing this gate. Retain 02-O's earlier exact pass for its own configuration.

**SAVE-01 · FAIL.** In a fresh two-tab run with no seeded scores, B recorded 190 ms in Reaction Test. A read slot 7 in storage but still held an empty records map. After A opened 2048, storage already contained only slot 2 = 0, identical after the Left key. No page exception. Separately, reloading A preserved the 111 ms Reaction best alongside 2048 before and after input. This narrows the failure to the opening save. It does not establish loss of Reaction's separate game file. Web source at lines 3262–3263 loads records once. Reaction writes at 4441, then 2048 calls save during start and writes the full cached map at 4773. The registered diagnostic intentionally exits nonzero until fixed.

**Separate product authorization required.** Review all nine direct writers. At each write merge the individual game's best into the latest map, applying the existing higher/lower score rule and refreshing memory. Serialize competing writes because read/merge/write by itself can still race. Preserve existing keys. Retest stale and simultaneous writers in both orders, better and worse scores, reload, offline restart and all mandatory suites. No change to product code here.

**Other browser coverage.** Offline file URL using the Gradle allowlist and embedded textures opened the original app and reached 31 km/h. The separate instrumented finish checked nine gates, one result and one exit. Both file and disconnected HTTP cases used a bridge double. Ordinary 2048, Snake, Tic Tac Toe and Moto Apex routes retained progress. A closed and reopened Chrome profile loaded offline from the service worker with the 2048 board, score 4, sentinel 42, previous state and working Undo. None of these checks substitutes for installed Android. No available authorized device or ADB. Run the installed TEST WebView offline, exercise real result/exit and verify saves after force-stop and restart on device.

**Archive.** Obtain GameWePlay-Moto-Apex-Phase-02-Evidence.zip with the [recorded size and digest](REPORT.md#owner-archive), verify ZIP integrity and the entire 609-entry manifest. Keep [the original receipt](https://github.com/shararajat1823-tech/MobileApp_FreeGame/blob/991773f5a8a65d9045920ee065af302a1a74fa55/docs/aaa-motorcycle/qa/REMOTE_RECEIPT.md). No new archive claim.
