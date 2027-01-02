# Defects and open verification

**07-P24** · The rider, private-room, and shared-game repair candidate is now present in the normal source tree. Local Chromium verified the staged lazy load, asset digest, both race views, braking, offline relaunch and Quay acceleration. [Verification record](qa/phase-07/RIDER.md#07-p24).

**07-P23** · P4 rider recovery and R08 handling and four-player recovery passed three consecutive local runs. R09 shared gameplay remains failed and R01 awaits the original editable study. [Results](qa/phase-07/RIDER.md#07-p23).

**07-P22** · The [repair checkpoint](qa/phase-07/RIDER.md#07-p22) preserves the candidate and the observed results for rider contact, room delivery and shared gameplay. Scope is Phase 07 on TEST.

**07-P21** · Checked 2,306 locally available Git blobs against the editable study A and review archive digests, along with available project files and GitHub release assets. The original source is still pending. The new source verifier accepts an original Blender file or its review ZIP. [Evidence and recovery command](qa/phase-07/RIDER.md#07-p21).

## 02-H and 02-I · Traceability matrix · 30 December 2026

All B, C and D records below remain **OPEN**. Affected build for 02 measurements is the unchanged [01-E receipt tree](https://github.com/shararajat1823-tech/MobileApp_FreeGame/tree/1ac4aa46c2d2913a8547087a9f650c120febb917). [02-G](qa/phase-02/CLOSURE.md) retested the diagnostics, with no game fix, workaround or game retest SHA. Historical hardware figures retain their original environments. No individual developer assigned. Severity is review triage. Critical blocks use or release, High threatens a quality gate, Medium requires correction or evidence. Phase numbers refer to the [registered V3 missions](super-master-v3/README.md). First number is the primary owner, others supply prerequisites or verification. These assignments confer no authorization.

**Evidence keys** · [S, tick summary](qa/phase-02/summary.json) · [K, mechanics](qa/phase-02/mechanics.json) · [J, model](qa/phase-02/model.json) · [R, reproduction inputs and exact trace paths](qa/phase-02/PROBES.md) · [M, measurements](qa/phase-02/MEASUREMENTS.md) · [E, timing and media](qa/phase-02/EVIDENCE.md) · [P, earlier comparison](qa/phase-01/REPORT.md) · [T, technical audit](qa/TECHNICAL_00.md) · [L, licenses](ASSET_LICENSE_MANIFEST.md) · [Q, closure tests](qa/phase-02/CLOSURE.md). Code lines refer to [web/index.html](../../web/index.html) at the affected build. Numerical targets retain the [permanent standards](super-master-v3/standards/TECHNICAL_STANDARDS.md) and their proposed status. Any visible clipping, collapse, skating or snap fails visual review regardless of numeric margins.

### A · Diagnostic implementation failures only

| ID / severity | Actual and cause | Target | Evidence | Owner | Correction | Mandatory regression | Review status |
|---|---|---|---|---|---|---|---|
| A-01 High | Two malformed/inconsistent rotations passed because bindDeltaRad was trusted | Reject both, detect real local changes | Q, 02-F and 02-G | 02 | Validate raw and normalized rotations, rederive bind and time excursion | Bad norm, sign, non-bind static, real motion, all 54 × 7,786 poses | Corrected and retested 9545a64 |
| A-02 High | 0→1→0→2→3→4 passed global deduplication | No regression, all seeded actors and ≥120 consecutive final riding samples | Q, 02-F and 02-G | 02 | Check adjacent phases, stages and uninterrupted tail | Reverse, interrupt and truncate either actor, repeat six seeds | Corrected and retested 9545a64 |

### B · Existing game defects and measured warning signals

Road records are signed-surface failures expressed as positive depth in mm. All require **≤10 mm peak and no visible clipping**. Test R-road means replay all eight R fixtures at 120 Hz, both sides, full skinned player surface, ray cross-check, peak/p95, duration above flag, worst vertex and normal/quarter-speed inspection. Limb-node constraints do not enclose the skin (15637–15760). This is a verified coverage limit. The exact contribution of rig, animation and physics to each peak is unisolated.

| ID / severity | Fixture, side, peak, tick / vertex | Cause evidence | Source | Phase | Corrective action | Mandatory regression | Status |
|---|---|---|---|---|---|---|---|
| M-01-L High | impact-left L calf 253.94, 148 / 8798 | Node limit during sliding | S, M | 54, 53 | Fit contact volumes to posed calf and correct slide contact | R-road + repeat crashes | FAIL |
| M-01-R High | impact-right R calf 256.01, 148 / 9087 | Same limit, mirrored peak | S, M | 54, 53 | Constrain right leg independently | R-road + right-side settle | FAIL |
| M-01-D High | drive R toe 44.57, 371 / 1663 | Riding pose, cause unisolated | S, M | 27, 38–40 | Fit boot and peg through lean | R-road + tuck and lean sweep | FAIL |
| M-01-S High | sharp R toe 64.31, 94 / 9667 | Reversal without crash, cause unisolated | S, M | 41, 27, 38–40, 50 | Preserve boot clearance through both reversals and assist | R-road + 1,440 handling cases | FAIL |
| M-01-WR High | wall-right L toe 188.55, 144 / 1025 | Ground recovery, timed handoff, attribution pending | S, M | 55, 27 | Match rising support to terrain | R-road + orientations and slopes | FAIL |
| M-01-WL High | wall-left R toe 190.70, 144 / 9681 | Ground recovery, attribution pending | S, M | 55, 27 | Fit opposite rising support | R-road + orientations and slopes | FAIL |
| M-01-RE High | rear R foot 139.62, 167 / 9525 | Ground recovery, attribution pending | S, M | 55, 53 | Match foot to floor through handoff | R-road + rear impact get-up | FAIL |
| M-01-LA High | lateral L toe 180.39, 191 / 1025 | Ground recovery, attribution pending | S, M | 55, 53 | Preserve toe clearance while rising | R-road + lateral get-up | FAIL |

#### M-02 · Each static digit

Each row uses the actual zero-based J bone index and name. Measurement is maximum local angle from first sample, radians, over 7,786 ticks. Evidence S.joints[index], J.hierarchy[index], Q and ticks/*.bones.csv. The riding solver (12042–12062) targets the hands with no digit actuation there. Zero temporal change is verified. The table makes no claim that each joint must move in every pose. Target for each joint is anatomically appropriate grip and event-specific control motion without fusion or hyperextension. 0.0001 rad is the detector floor only. Repair each listed channel using fitted flexion axes and grip poses (21), chain mapping (24), IK (27) and synchronized event gestures (42). Regression G checks each local quaternion through neutral, grasp, tuck, corner, brake/clutch, throttle and lift, both sides, with surface contact and independent normal/quarter-speed review at 45 and 57.

| ID | Index · joint | Actual rad | Severity | Owner | Action and regression | Status |
|---|---|---:|---|---|---|---|
| M-02-J12 | 12 · `Bip001_L_Finger0_011` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J13 | 13 · `Bip001_L_Finger01_012` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J14 | 14 · `Bip001_L_Finger02_013` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J15 | 15 · `Bip001_L_Finger4_014` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J16 | 16 · `Bip001_L_Finger41_015` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J17 | 17 · `Bip001_L_Finger42_016` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J18 | 18 · `Bip001_L_Finger1_017` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J19 | 19 · `Bip001_L_Finger11_018` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J20 | 20 · `Bip001_L_Finger12_019` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J21 | 21 · `Bip001_L_Finger3_020` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J22 | 22 · `Bip001_L_Finger31_021` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J23 | 23 · `Bip001_L_Finger32_022` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J24 | 24 · `Bip001_L_Finger2_023` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J25 | 25 · `Bip001_L_Finger21_024` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J26 | 26 · `Bip001_L_Finger22_025` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J31 | 31 · `Bip001_R_Finger0_030` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J32 | 32 · `Bip001_R_Finger01_031` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J33 | 33 · `Bip001_R_Finger02_032` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J34 | 34 · `Bip001_R_Finger4_033` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J35 | 35 · `Bip001_R_Finger41_034` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J36 | 36 · `Bip001_R_Finger42_035` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J37 | 37 · `Bip001_R_Finger3_036` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J38 | 38 · `Bip001_R_Finger31_037` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J39 | 39 · `Bip001_R_Finger32_038` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J40 | 40 · `Bip001_R_Finger2_039` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J41 | 41 · `Bip001_R_Finger21_040` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J42 | 42 · `Bip001_R_Finger22_041` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J43 | 43 · `Bip001_R_Finger1_042` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J44 | 44 · `Bip001_R_Finger11_043` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |
| M-02-J45 | 45 · `Bip001_R_Finger12_044` | 0 | High | 21, 24, 27, 42 | Articulate and retest G | FAIL |

#### B · Remaining failures and warning signals

Screening flags identify cases for inspection. Only a supported measurement may receive a physical contact or visual verdict. The following locations use the evidence keys above.

| ID / severity | Actual | Target | Verified cause or limitation | Evidence | Owner phases | Required action | Mandatory regression | Status |
|---|---|---|---|---|---|---|---|---|
| M-02-X High | 114/237 scans positive, drive 10/10, sharp 7/7, lateral peak 1,112 edge hits | No unwanted penetration, deliberate contact documented | Skin edges cross rigid triangles. Intent, depth and causal pose unverified | K, M, Q | 27, 16, 33, 52–58 | Label allowed patches, fit clearance and collision filters | Replay all 237 and intermediate poses, classify both directions against vetted geometry, review mount and separation | FAIL screening |
| M-02-H High | Hand L/R drive p95 32.19/29.48 mm to IK, 23.62/21.18 to inferred grip sites, wrist <0.001 | Palm anchor p95 ≤10 mm, surface p95 ≤20, fingers close | Fixed wrist targets and no digit motion in riding solver. Palm centre absent | S.drive, K.drive, P | 27, 12, 21, 42, 57 | Author grip and control markers, fit hand and elbow reach | Record anchor and actual contact separately during braking, full lock, lift and regrip | FAIL grip, offsets flagged |
| M-02-B High | Boot L/R p95 65.91/51.07 mm to IK, 67.49/70.35 to inferred alloy, ankle <0.001 | Boot anchor p95 ≤10 mm, surface p95 ≤20, no slip | Ankle solves to fixed target. No identified peg patch | S.drive, K.drive, P | 27, 12, 23, 42 | Fit sole to labelled peg and animate shift/brake | Both boots through launch, shifts, corners and rejoin, record signed patch gaps | Flagged |
| M-02-P High | Hip p95 115.42 mm to nominal seat, pelvis skin 57.79 to inferred hide | Intended seat patch p95 ≤20 mm during support | Hip centre is offset from cover, load unknown | S.drive, K.drive | 27, 33, 58 | Define seat support and bounded pelvis target | Separate seated, tucked, lifted and remount contact intervals | Flagged |
| M-02-S High | 55 of 73 possible support intervals over 20 mm, maxima 81.79–120.84 mm per crash fixture | ≤20 mm per true planted interval, no skating | Heel/toe transfer or real slip unresolved, no load labels | M, Q, S.driftMm | 31, 27, 32, 55–57 | Add contact events, terrain-aware locks and root-motion matching | Repeat all six, both feet, slopes and interrupted turns, score one physical support at a time | Flagged |
| M-02-D High | Tuck 3,030/32,998 edges over 30%, impact-left peak 3,842. No imported corrective morphs | Natural volume and folds, no collapse or spikes | Change measured, specific skinning versus pose cause unisolated | P, J, S.strainedEdges | 25, 19, 22, 26, 28 | Audit loops, twists and weights, add justified correctives | Sweep elbow, knee, wrist, ankle, tuck and lean, compare same edges and independent footage | Flagged |
| M-02-JUMP High | L foot 2.893956 rad in one tick at impact-left 120 | No visible snapping or impossible joint angles | Abrupt rotation measured, ownership cause unknown | S.maxJointStepRad, M, ticks/impact-left.json | 53, 44, 52, 55 | Align pose and angular handoffs, enforce joint limits | Inspect ticks 119–121 and mirrored impacts, check all joint speeds and continuity | Flagged |
| M-01-T High | Six resumes, timed rise 1.08 + 0.26 × hardness seconds, scripted stride, lift and mount thresholds | Contact-led supported recovery through safe rejoin | 15894–15934 uses timers after a motion-dependent settle | M, Q, code | 55, 29, 54, 56–58 | Match rest pose and require support, grip, weight transfer, ignition and safe gap | Full sequence both sides, interrupted, blocked path and repeated crash for player and AI | FAIL natural transition requirement |
| M-02-C Medium | Rider small during front separation, 11.74 m peak pivot separation. Projected size threshold unspecified | Keep rider and bike readable throughout | Framing observed. Distance alone does not establish cause | P frame 44, E, K | 69, 52 | Track both actors without hiding impacts | Inspect all views at normal and quarter speed and phone aspect ratios | FAIL |
| V-01-F High | Drive yaw −0.0277 to 0.0380 rad, relative fork rotation 0, no independent handlebar or swingarm | Mechanically consistent steering and travel | Grouped mesh transforms 11891–11949, 14236–14267 | K.drive, M | 16, 11–12, 48–49 | Split linkages, author pivots and bind steering/load | Full-lock, braking and bump sweep with pivot, grip and wheel alignment | FAIL |
| V-01-D High | Chain rotation channel absent while rear wheel spins 327.47 rad | Visible drivetrain synchronized with wheel | No independent chain transform | K, M | 13, 16, 46 | Separate sprockets and chain path | Sweep gear, speed and suspension travel, verify ratios | FAIL |
| V-01-W High | Drive front gap +0.18 to +25.73 mm, rear −14.33 to +7.87, scalar load 0.04–0.97 | No floating wheels or double travel, calibrated contact | Lowest tread vertex only, pressure not measured | K.drive, M | 48, 10–11, 47 | Fit rolling radius and suspension travel to contact patch | Bumps, acceleration, braking and turn on measured road, inspect forces | Flagged |
| V-01-U High | 245,754 / 69,799 bike triangles, UV attributes 27.2% / 12.6%, ten 512² images each | Valid textured UVs, selective 4K/2K and measured 1K–2K mobile tiers, no forced counts | Existing UV and map inventory, deliberate untextured areas unclassified | J, P, T | 14, 15–17 | Audit visible coverage, bake PBR sets and author LODs | Matched studio/race, seams, silhouettes, residency, disposal and device budgets | FAIL visual detail |
| V-01-R Medium | Shared 21,039-triangle rider, three 1024² images, 54 bones | Convincing anatomy, suit detail and distinct cleared variants after gates | Shared runtime template, source quality unverified | J, P, T | 28, 18–26, 78 | Obtain cleared editable source, validate deformation and LODs before variants | Profile, close-up and matched grid motion with independent review | FAIL variation |
| V-01-E Medium | Repeated skyline, foliage and panels, 1536² road maps, proxy race shadow | Distinct coherent hero circuit, grounded shadows and materials | Reused scenery and analytic shadow path 12967–14200 | P, T | 62, 60–65 | Vary landmarks and surface detail, fit shadow tiers | Matched chase, corner, wet and dry lighting views with temporal checks | FAIL |
| QA-01-S High | Low software GL desktop/touch-layout 1.002/1.437 callbacks/s, p95 1716.5/2016.6 ms, p99 2733.2/2283.2 ms. Both 60 s progress assertions failed | Complete progress check. Target p95 ≤16.67 ms capable or ≤33.33 lower tier, p99 ≤1.5× budget | CPU renderer, original 60 s runs contended, exact bottleneck unisolated | E, [desktop](qa/phase-02/profile-desktop.json), [touch](qa/phase-02/profile-touch.json) | 06, 03, 05, 78 | Isolate costs, compare effects and tune measured bottlenecks | Repeat same CPU control separately from approved GPU matrix and verify race progress | FAIL on this host |
| QA-01-U High | Earlier GT 610 p95 50.1 ms, race Ultra spot 2956×1663. M5 film-off 3600/3600 samples at 3840×2160 | Capable desktop native 3840×2160 with target timings and disclosed effects | Different hosts and effects, no causal delta | P, qa/phase-00/ultra.json | 05, 06, 78 | Verify all render targets, presets and dynamic-resolution behavior | Matched M5 and independent GPU, film on/off, record p95/p99 | FAIL for measured shortfall |

#### B · Additional regression failures observed at closure

Open observations in unchanged game paths. No demonstrated diagnostic or gameplay regression cause. Traceability here assigns investigation, without authorizing unrelated repairs.

| ID / severity | Actual | Target | Cause | Evidence | Owner | Required action | Mandatory regression | Status |
|---|---|---|---|---|---|---|---|---|
| QA-01-Q High | Ride control missed 30 s, Linux retry missed >15 km/h in 30 s offline. Follow-up reached 16 at 76.189 s | Both waits and remaining PWA assertions pass | Unisolated. Software GL and capped elapsed time are plausible contributors | Q, pwa-browser.test.js:94,104 | 06, 79 | Profile cold boot and offline frames on supported GPU, distinguish loader and scheduling faults | Unmodified full PWA test, rain, reload, ride and update persistence | FAIL runs |
| QA-01-V High | Emulated Android #vx missed 6 s, Linux retry passed that screen | All 14 screens ready within suite waits | Host sensitivity possible, unconfirmed | Q, gameplay-interactions.test.js:215 | 06, 79 | Compare matching cold loads and renderer configurations | Both layout profiles and three viewports in full suite | FAIL initial run |
| QA-01-T High | Snakes & Ladders showed 7 s after pause, then 8 s, 8 s and one pass in isolation | 9 or 10 s as asserted | Timing versus game cause unisolated | Q, gameplay-interactions.test.js:852 | 79 regression review, separate game owner for repairs | Reproduce clock with controlled scheduling, preserve game unchanged here | Exact pause block and full interactions run | FAIL full run |

### C · Environmental and evidence blockers

Physical matrix test H means owner-selected devices, actual drawing buffers and effects, three cold launches, three warm 60 s runs, ≥10 min stress, temperatures, battery, CPU/GPU where supported, heap, loads and teardown. Use the budgets in QA-01-S. Include browser and installed host where available.

| ID / severity | Actual and blocking cause | Target | Evidence | Owner phases | Required action | Mandatory regression | Status |
|---|---|---|---|---|---|---|---|
| QA-01-F High | Managed Chromium rejects file URL before script, no installed WebView | Real offline launch, working bridge and durable saves | Q, [contract](qa/phase-02/contract.json) | 02 evidence, 79 platform | Use authorized file-capable host and physical TEST app | Cold offline file, route, race, one result/exit, force-stop and relaunch with save | BLOCKED file, UNTESTED native |
| QA-01-A High | Zero physical Android trials, no handset | 60/30 FPS by approved tier and stable thermal behavior | E, P | 78, 06, 79 | Provide current and lower-tier Android | H with installed and browser controls, lifecycle and audio | UNTESTED |
| QA-01-I High | Zero physical iOS trials, phones absent, host undecided | Same budgets on supported iPhones | E, 00-R1 | 78, 06, 79 | Select capable and older supported iPhones, evaluate iOS separately | H on Safari and any approved host, safe areas and interruptions | UNTESTED |
| QA-01-G High | Zero valid isolated GPU queries, no independent hardware in 02 | Disclose and isolate physical GPU timing and full-effect cost | E, both profiles | 06, 05, 78 | Provide timer-capable hardware and fixed effects | H, M5 and independent GPU, reject disjoint samples | BLOCKED |
| QA-01-P Medium | No physical gamepad run in 02, previous simulated pad only | Real simultaneous controls, disconnect and resume | P, Q | 73, 79 | Attach supported controller | Steering with boost/brake, hot unplug and remapping | UNTESTED |
| QA-01-Z High | Owner ZIP unavailable in current checkout. 609 historical digests, 50 reproduced | Durable authorized evidence with all digests | Q, E, dated receipt | 02, 79 | Confirm retained owner copy or approved archive location | Extract read-only copy, check ZIP SHA and 609 entries, decode both clips | BLOCKED fresh full check |
| L-01-A Critical | Runtime credits exist, complete editable-source, modification and redistribution evidence absent | Cleared sources and explicit rights for every use | L, P | 04, 07, 18, 79 | Establish provenance and proof for source, Git, embedding, attribution and distribution | Per-asset rights, version and hash review across all targets | BLOCKED for new use |
| L-01-M Critical | No approved motion library or performer grants established | Verified motion, likeness and retarget rights | L, P | 29, 04, 79 | Secure authorized provenance before intake | Audit each clip and allowed transformations and platforms | BLOCKED |
| L-01-B High | Blender 4.3.2 present here, earlier missing-tool report historical. No cleared production sources or validated export chain | Repeatable approved metre-scale glTF transfer | Q, L, 00-R1 | 04, 07, 19 | Pin approved exporter and document axes, rig and transforms once authorized | Twice export a cleared sample, compare geometry, pivots, hashes and actual loader | BLOCKED production readiness |

### D · Future requirements without a current certification

| ID / severity | Actual and reason | Target | Evidence | Owner phases | Required action | Mandatory regression | Status |
|---|---|---|---|---|---|---|---|
| D-CON High | Zero authored anatomical patch, pressure and support classifications in traces | Anchor p95 ≤10 mm, contact p95 ≤20 mm, plant drift ≤20 mm, no visible slip | M, S, K | 27, 12, 16, 31, 57 | Define allowed patches, support events and force evidence | Ground-truth contact, intentional versus forbidden crossings, seated, mount and lift | BLOCKED on markers |
| D-COL High | Six seeds and 237 selected scans only, no calibrated impulses or exhaustive pose coverage | Meaningful collision classification, filters and momentum continuity | M, K | 51, 52–54, 58 | Calibrate dynamics and test broader orientations | CCD, repeat impacts, both actors, interrupt/rejoin, compare momentum and support | UNTESTED |
| D-ART High | No independent anatomy, deformation, grip or crash sign-off | Independent approval at V and M | E, Q | 28, 17, 45, 58 | Arrange independent art and animation review after corrections | Matched studio, closeups, both actors and speeds through uninterrupted motion | UNTESTED |
| D-STRESS High | Single short profiles, no repeated full-effect 4K or thermal campaign | Complete H, film on/off, true target sizes, sustained budgets | E, P | 06, 05, 78–79 | Establish controlled runs and collect missing counters | H with fixed inputs and randomized ordering | UNTESTED |
| D-BOOST Medium | 720 boost requests with delivery, 720 negative controls, no comprehensive outlet review | Correct energy, exhaust, audio and synchronized tuck under every input | Q, P | 59, 13, 46, 73 | Align cleared outlet geometry and effects when authorized | Every livery, simultaneous input, depletion, repeated presses, pause, fall and finish | UNTESTED full effects |
| D-PLAT Critical | No end-to-end platform or store verdict | Preserve identifiers, signing, offline updates, accessibility, privacy and lifecycle | P, 00-R1, Q | 79, 73, 80 | Qualify supported packages and document residual risks before release | Installed update, memory pressure, background/audio, real transport, safe areas, rollback | UNTESTED |

Gate V (17, 28, 45), M (58), R (77) and P (78–80) remain in force. No expansion, procurement, asset import, engine migration or release authority follows from this matrix.

## 2026-12-30 · 02-G · Diagnostic recheck

A-01 (invalid rotations) and A-02 (regressing transitions) reproduced, corrected and retested in the [QA-only changes](qa/phase-02/CLOSURE.md). Installed local lint and type checks now pass. File navigation remains blocked. All product findings remain open.

## 2026-12-30 · 02-F · Defect instrumentation

A-01 and A-02 concern the QA validators. All game, device and license findings remain open. [QA](qa/phase-02/CLOSURE.md).

## 2026-12-30 · 02-E · Defect instrumentation

M-01 and M-02 remain failed. No change to V-01, QA-01 or L-01. Native file navigation and local tooling remain blocked. No physical-device pass. [QA](qa/phase-02/REPORT.md).

## 2026-12-30 · 02-D · Defect instrumentation

Both 60 s runs failed gate progress and isolated profiles exceeded the proposed budgets. Physical devices and GPU timings remain open. [QA](qa/phase-02/EVIDENCE.md).

## 2026-12-29 · 02-C · Defect instrumentation

All fixtures exceeded the road flag. Mirrored front calf reached 256.01 mm. 114 of 237 scans showed intersections. Browser file navigation blocked. [QA](qa/phase-02/MEASUREMENTS.md).

## 2026-12-29 · 02-B · Defect instrumentation

Reproduced M-01 and M-02. Drive and sharp also showed toe clipping. Desktop benchmark failed gate progress under software GL. [QA](qa/phase-02/PROBES.md).

## 2026-12-29 · 02-A · Defect instrumentation

M-01, M-02, V-01, QA-01 and L-01 remain open. Local lint and type checking remain blocked. [QA](qa/phase-02/SCOPE.md).

## 2026-12-29 · 01-E · Baseline reconciliation

[Phase 01 report](qa/phase-01/REPORT.md) delivered for review. Reproduction passed. Grip, road clearance, mechanical motion, framing and the tested desktop frame budget failed. License and device evidence remain incomplete. Preserve 00-R1. No gameplay changes, release or Phase 02 authorized.

## 2026-12-29 · 01-D · Baseline reconciliation

[Measured the unchanged game](qa/phase-01/MEASUREMENTS.md). TEST and local motion matched at 311 samples. Desktop p95 was 50.1 ms. M-02 now includes a roughly 20 mm boot proximity concern. Contact, real devices, licensing and independent visual acceptance remain open.

## 2026-12-29 · 01-C · Baseline reconciliation

[Captured the baseline](qa/phase-01/CAPTURE.md) and [local motion](qa/phase-01/motion.json). All five browser suites passed here. The first concurrent TEST capture lost its WebGL context and is excluded. M-01, M-02 and device and licensing gaps remain open.

## 01-B · 29 December 2026

M-01 and M-02 reproduced [in the cloud](qa/phase-01/PROBES.md). The calf reached 253.94 mm below asphalt and the toes reached 188.55 and 190.70 mm in the mirrored wall events. Zero of 30 finger joints rotated locally in all seven poses. No closure.

## 01-A · 29 December 2026

[Baseline reconciliation](qa/phase-01/SCOPE.md) confirms unchanged product bytes. All prior results retain their scope. Blender 4.3.2 and Java 21 were already present on this cloud host. The earlier host limitations remain historical. Neither availability establishes editable source, motion rights or a usable native build setup.

## 00-H · 29 December 2026 · No status changes

The [V3 baseline](super-master-v3/reference/BASELINE.md) points back to the original evidence. Preserve M-01, M-02, V-01, QA-01 and L-01 below. The [technical standards](super-master-v3/standards/TECHNICAL_STANDARDS.md) set future review criteria. Registration supplies no repairs, license clearances or physical iOS or Android measurements.

## Carried forward at 00-G · 29 December 2026

**No finding closed.** The owner accepted the technical audit only. Retain the [original results](qa/PHASE_00.md), [engineering details](qa/TECHNICAL_00.md) and [00-F replication](qa/phase-00/TEST_RECHECK.md) as the authoritative baseline. The following figures come from those records. No new performance or product testing occurred during registration.

| Area | Recorded evidence and limits |
| --- | --- |
| Motorcycle · verified inventory, visual limits open | [Decoded player and grid meshes](qa/phase-00/mesh.json) contain 186,202 vertices / 245,754 triangles and 52,971 vertices / 69,799 triangles respectively. Each uses 31 meshes, 18 materials and ten 512 × 512 images. Twelve tunes share the base. UV attributes cover 27.2% of player triangles and 12.6% of grid triangles. Material batching limits independent fork, control and drivetrain motion. |
| Rider and grip · M-02 FAIL | 12,474 vertices, 21,039 triangles, three 1024 × 1024 images and 54 bones. None of the 30 finger joints changed local rotation across seven poses. In tuck, 3,030 of 32,998 sampled edges changed length by over 30%. This flags deformation for review. Accurate wrist targets still leave fingers open over the levers. |
| Crash and recovery · M-01 FAIL | All six [impact scenarios](qa/phase-00/runs.json) returned to racing. The left calf reached 253.94 mm (25.4 cm) below the road at 1.358 s in the front-left recheck. The two wall fixtures also showed toe penetration while rising. Ground contact, grip during lift, supported weight transfer, handoff continuity and crash framing still require review. |
| Handling and physics · bounded verification | The [1,440 steering cases](qa/EVIDENCE_00.md) and boost checks passed. Tire forces, suspension, balance and ragdoll coverage remain approximations. Full-body clearance, grounded knee contact and realistic recovery motion have no acceptance result. |
| Desktop · verified configuration only | [Ultra](qa/phase-00/ultra.json) on Apple M5, headless Chrome 159, held 3840 × 2160 for 3,600 of 3,600 samples in 60 seconds at about 60 callbacks/s, optional film pass off. See [all four profiles](qa/EVIDENCE_00.md) for timing and feature differences. Full-effect 4K, upgraded assets and other engines remain untested. |
| Devices and distribution · QA-01 UNTESTED / builds BLOCKED | Touch layout ran on a desktop. Physical iOS and Android performance, thermal behavior, battery use and real controller behavior remain untested. The original host lacked a working local native build setup. iOS packaging, Android store targeting and platform acceptance remain open. |
| Asset production · BLOCKED / L-01 open | The audit environment lacked Blender, approved professional editable source assets and a licensed motion-capture library. [Source, adaptation, performer and distribution rights](ASSET_LICENSE_MANIFEST.md) require verification. The approved workflow grants no license or purchase authority. |

## Original defect register

These are carried forward from the [earlier audit](../bike-racing/qa/phase-01/README.md) and [measurements](../bike-racing/qa/phase-01/measurements.json). No game repair or new technical evaluation occurred in Phase 000. Phase 00 rechecked M-01 and the static finger part of M-02 on the unchanged game. [Contact results](qa/phase-00/runs.json) include a −0.2539 m calf minimum. [Seven diagnostic poses](qa/phase-00/mesh.json) have no finger-local changes. No repair was authorized.

| ID | Earlier observation | Evidence and next verification | Status |
| --- | --- | --- | --- |
| M-01 | Part of the calf reached 25.4 cm below the road during a front impact. | Use the earlier contact probe and six crash scenarios. Measure the skinned surface through separation and both recovery sides. | Open |
| M-02 | Grip closure, elbow pose and the separation camera still need work. | Review hand and peg close-ups plus continuous mount, lift and recovery sequences. | Open |
| V-01 | Repeated scenery, shared rider anatomy and limited material detail remain visible. | Compare matched showroom and gameplay views. Keep Quay-specific assets separate from the main race. | Open |
| QA-01 | Physical Android and iOS performance, gamepad and battery behavior lack sufficient measurements. | Record real device, OS, controls, thermal state and frame times when authorized. Emulation does not prove device acceptance. | Untested |
| L-01 | Source files and independent license evidence for several inherited assets remain incomplete. | See [asset intake](ASSET_LICENSE_MANIFEST.md). | Open |

For a new defect record the affected commit, environment, severity, expected and actual result, precise reproduction inputs, evidence, owner or unassigned status, known workaround, next test and eventual fix and retest SHAs. A closed issue requires observed verification.

## 28 December 2026 · Phase 00 rechecks

Baseline `678a8eb85a7c16bbbd6f4b3fb8182333e2f25d15` on headless Chrome 159, Apple M5. [Commands and environment](qa/EVIDENCE_00.md) · [Detailed findings](qa/TECHNICAL_00.md). All open items are unassigned. No verified workaround, fix or retest SHA.

- **M-01 · High · FAIL.** Expected visible body above the support surface. Front-left at 43 versus 14 m/s reached −253.9 mm at 1.358 s on vertex 8798. Both mirrored wall tests also failed in the rise. Repeat the full-surface probe through all six scenarios after authorization. Check the constrained-to-animated transition before altering global height.
- **M-02 · High · FAIL.** Expected fingers around the grip and a readable rise. Open digits over levers in the inspector, zero changed local finger rotations in seven fixtures. The rider becomes very small early in the front-impact shot. Test actual palm, lever and boot geometry and projected rider size.
- **V-01 · Open.** Repeated trees, barriers and building panels. The same rider silhouette is used across the grid. A neutral profile still shows broad paint highlights and limited material breakup. Repeat at matched viewpoints and zoom.
- **QA-01 · UNTESTED on hardware.** A touch-layout window and simulated gamepad passed on a Mac. There is no physical phone performance result. Store readiness and an iOS shell require separate validation. L-01 remains unresolved.

## 30 December 2026 · Reproduction notes for Phase 02

Reproduce on the unmodified game tree at 1ac4aa46c2d2913a8547087a9f650c120febb917, Linux Chromium 156, using [the per-tick procedures](qa/phase-02/PROBES.md) and [mechanical scans](qa/phase-02/MEASUREMENTS.md). These are unassigned findings. No workaround, fix or retest commit. Review against [the actual evidence](qa/phase-02/REPORT.md) before any separately authorized repairs.

- M-01 · High · FAIL. Mirrored front impact-right tick 148 placed right calf vertex 9087 256.01 mm below asphalt. Sharp tick 94 showed 64.31 mm right toe intrusion with no crash. Proposed maximum flag 10 mm. Check full skin coverage in both cases at retest.
- M-02 · High · FAIL. All 30 digits static. Drive showed rider and bike edge intersections in all ten scans. Left foot changed 2.894 rad at front-left impact tick 120. Check grip geometry, abrupt transitions and candidate support drift with authored contact labels. Do not infer physical load from this screening test.
- V-01, QA-01 and L-01 remain open. File navigation policy, unavailable physical devices, lack of valid isolated GPU timers and software-rendering failure limit performance and platform conclusions. The separate browser bridge check does not resolve native transport.

## 02-K · Regression investigation

[Matched comparison and timings](qa/phase-02/CLOSURE.md#regression-remediation) supplement the unchanged 75-ID matrix. QA-01-Q and QA-01-V reproduced on both original revisions. QA-01-T has a verified test timing fault. All three remain open during retesting. Keep QA-01-F and QA-01-Z and all future-phase assignments.

## 02-L · Focused countdown regression

QA-01-T test corrected with three isolated passes and three rejected controls. Await full verification. QA-01-V shows long tasks overlapping the Android-profile wait. QA-01-Q reached offline rain on GitHub but timed out during click. Additional Back timeout in the same sweep needs isolation. Retain all historical results and assigned phases. [Evidence](qa/phase-02/CLOSURE.md#regression-remediation).

## 02-M · Unchanged product and negative controls

QA-01-Q now preserves early readiness failures. No Quay clearance. QA-01-V saw long tasks and Back failures on the alternate configuration. QA-01-T passed a second browser's focused check. Record 29.831 s real active time to expiry and retain pause-boundary precision for separate review under QA-01-T. QA-01-S retains a 30 s >5 km/h ordinary-play timeout in the launch-only Mesa configuration. Numerical figures and assignments preserved. [Controls and raw reproduction](qa/phase-02/CLOSURE.md#regression-remediation).

## 02-O · Final regression disposition

The 75 original records and their phase assignments above remain intact. [Timing and save evidence](qa/phase-02/CLOSURE.md#02-o--regression-verdict) · [attempts](qa/phase-02/regressions.json).

- QA-01-Q · High · OPEN FAIL. Local PWA pairs 1 and 2 failed waiting for Ride, pair 3 failed offline speed. Both GitHub runs missed offline rain. Software rendering, blocking first draw and the capped intro are measured contributors. No proof of a device-wide root cause. Keep 06 and 79.
- QA-01-V · High · OPEN FAIL. Original 6 s visibility failures on both revisions. Back button timed out in all three corrected interactions attempts. Layout coverage and input responsiveness remain incomplete. Keep 06 and 79.
- QA-01-T · High · OPEN. Focused test defect corrected, faulty timings rejected, independent wall time checked. Broader runs stopped before the block. Preserve 79 and the separate game owner. No game edit.
- QA-01-F, QA-01-G and QA-01-Z · no clearance. The offline Chromium restart passed with preloaded storage. Native transport and process death, hardware coverage and original ZIP remain outstanding.

### Additional finding from saved-progress verification

| ID / severity | Actual | Target | Verified cause | Evidence | Responsible scope | Minimal proposed correction | Mandatory regression | Status |
|---|---|---|---|---|---|---|---|---|
| SAVE-01 High | Two live tabs, Reaction slot 7 = 499 ms disappeared from miniPlay when an older tab saved 2048. Reload control retained 493 ms | Preserve unrelated personal bests on save and restart | Boot-time map at web/index.html 3262–3263 becomes stale. Whole-map write at 4767–4774 replaces newer entries. No separate game-store loss established | [02-O](qa/phase-02/CLOSURE.md#save-verification--save-01), tabs-live, tabs-control, observed-restart and cold-restart. Web tree 13b677707507259e931b34ede4198f734595285a | Separate shared web owner approval required. Recheck at current regression gate and [79](super-master-v3/phases/phase-79.md) / [80](super-master-v3/phases/phase-80.md) | Preserve current keys. Merge the active game's best into freshly read records, protect simultaneous writers and keep high/low score semantics | Two tabs and both orders, same-game updates, concurrent saves, stale vs reloaded tab, offline restart and Undo | OPEN FAIL. No product edits |

## 02-P · Accelerated regression review

**30 December 2026 · Phase 02 only.** GT 610 available. Cache installation failed on the default profile and succeeded under a short temporary path. SAVE-01 remains open. [Evidence](qa/phase-02/CLOSURE.md#02-p--accelerated-regression-review) · [attempt log](qa/phase-02/windows.json) · [defects](KNOWN_DEFECTS.md) · [gate](PROJECT_MEMORY.md#zero-failure-gate-for-all-80-phases). Preserve 00-R1. No Phase 03 or release. Finish the baseline and three consecutive current browser pairs on Windows, then verify remaining gates.

## 02-Q · Accelerated regression review

**30 December 2026 · Phase 02 only.** Baseline and first two accelerated pairs passed. Separate SAVE-01 regression added. Archive and Android hardware remain unavailable. [Evidence](qa/phase-02/CLOSURE.md#02-q--accelerated-regression-review) · [attempt log](qa/phase-02/windows.json) · [defects](KNOWN_DEFECTS.md) · [gate](PROJECT_MEMORY.md#zero-failure-gate-for-all-80-phases). Preserve 00-R1. No Phase 03 or release. Finish the third pair and independent checks. Keep SAVE-01 open pending owner authority.

## 02-R · Accelerated regression review

**30 December 2026 · Phase 02 only.** Both complete browser suites passed three consecutive Windows pairs. SAVE-01 and exact raw reproduction failed. Android hardware untested. [Evidence](qa/phase-02/CLOSURE.md#02-r--accelerated-regression-review) · [attempt log](qa/phase-02/windows.json) · [defects](KNOWN_DEFECTS.md) · [gate](PROJECT_MEMORY.md#zero-failure-gate-for-all-80-phases). Preserve 00-R1. No Phase 03 or release. Obtain separate SAVE-01 authorization, original archive, reference stack and installed Android device. Retest all gates.

## 07-A · source inspection

**S07 Vela · 07-A · offline source only.** Owner authorized offline 07 before 06 acceptance. 03–06 deferred. Clean TEST recovery verified with 2048 PRs 26 and 27 intact. V3 checksums 89/89. Blender 4.3.2 CPU and H.264 available. Initial tool check used a missing ffmpeg flag, corrected to codec_ffmpeg. No source geometry tested yet. [Design and checks](qa/phase-07/DESIGN.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or deployment.

## 07-B · source inspection

**S07 Vela · 07-B · offline source only.** Blender reopened a 434-object study. First 960 × 540 review showed clipped front tyre, a floor stripe, exposed tail through the seat, unfinished engine bay and missing controls. Widened review cameras and disabled the ground in orthos. Study and design drawing local. QA remains pending. [Design and checks](qa/phase-07/DESIGN.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or deployment.

## 07-C · source inspection

**S07 Vela · 07-C · offline source only.** First refined build (02) exposed rear-chain clearance, dashboard datum, seam, bevel and missing pre-save inventory failures. Missing cosine import interrupted framing. Build 03 corrected closed caps and counts but failed rear guard and camera framing. Sampled clashes at the controls, brake rotors, swing beam and dash. Build 04 revised the guard and fork stays, calipers, exhaust alignment, dash placement, controls, upper panels and orbit distance. Fresh reopen passed 21 geometric checks once (1589 meshes). Further clearance and visual review pending. Local renders in progress. [Design and checks](qa/phase-07/DESIGN.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or deployment.

## 07-D · source inspection

**S07 Vela · 07-D · offline source only.** First full image review exposed a collector crossing the lower painted blade, uneven windscreen reflections and the orbit horizon. Recessed the blade, connected the collector to a flanged socket, changed the screen return to quads, fitted the tank seam and raised the orbit lens. Independent reopen of 05 passed G01–G21 including 182 front and 12 rear expanded tyre tests and selected panel, brake, control and collector overlap checks. No visual or phase approval. A denoising failure required serialized secondary renders and overlapping native-resolution tiles for 4K. [Design and checks](qa/phase-07/DESIGN.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or deployment.

## 07-E · source inspection

**S07 Vela · 07-E · offline source only.** [Source review](qa/phase-07/REPORT.md) and [QA ledger](qa/phase-07/results.json) for revision 05. A fresh checkout recovered 07-D. The final rotor check covers 30° increments on each axle. Three consecutive 25/25 source runs, zero failures, blocked or untested within this offline scope. 1,588 motorcycle meshes, 93,621 base and 467,657 evaluated polygons. Local ZIP includes editable Blender files, 4K still, MP4, inventory, failures and comparison views. Remote binary storage, rights review, detailed mechanisms, earlier prerequisites, owner acceptance and integration checks pending. No game regression rerun. [Design and checks](qa/phase-07/DESIGN.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or deployment.

## 07-F · source inspection

**S07 Vela · 07-F · offline source only.** Owner selected both ends of Option 05. Saved the 07-E source locally as the comparison and defined additional shape and light checks before editing. Earlier results apply only to the rounded revision. No binary uploads or runtime work. [Design and checks](qa/phase-07/OPTION-05.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or deployment.

## 07-G · source inspection

**S07 Vela · 07-G · offline source only.** [Option 05](qa/phase-07/OPTION-05.md) revision 06 rebuilt both ends, screen, front lights, splitter and triple rear light. Resolved steering contact with the fork and brake controls through fairing changes. Saved geometry passed the 21 geometric checks, 1,509 protected records and 20 references matched. Images, verification and package pending. Preserve revision 05. [Design and checks](qa/phase-07/OPTION-05.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or deployment.

## 07-H · source inspection

**S07 Vela · 07-H · offline source only.** [Option 05 results](qa/phase-07/option-05.json) · Revision 06. Rebuilt the pointed face and tail, resolved steering contact, verified 1,509 protected meshes and 20 reference transforms. Three consecutive 25/25 source passes with one fixed-media inspection. Verified local ZIP with editable source, 4K render, gallery and MP4. Remote binary storage and owner acceptance pending. No gameplay regression rerun. [Design and checks](qa/phase-07/OPTION-05.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or deployment.

## 07-I · source inspection

**S07 Vela · 07-I · Option 05 TEST ride.** Owner authorized integration and publication on TEST alone. [Scope and test plan](qa/phase-07/RIDE.md). Preserve old player asset, all gameplay, saves and 02-R. [Design and checks](qa/phase-07/RIDE.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-J · source inspection

**S07 Vela · 07-J · Option 05 TEST ride.** Original inspection passed. Isolated export 93,554 triangles, 1,137,437 bytes. No deployed runtime yet. [Design and checks](qa/phase-07/RIDE.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-K · source inspection

**S07 Vela · 07-K · Option 05 TEST ride.** Integrated the selected model into both riding modes and inspection on TEST. Refit wrist targets, preserved recovery, corrected a stale 2048 animation test. Preview checks passed locally. Repeated regression and publication results pending. [Design and checks](qa/phase-07/RIDE.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-L · source inspection

**S07 Vela · 07-L · Option 05 TEST ride.** Public ride release 600ac36, cached bike digest, portrait Quay, offline reboot in desktop browser, inspection, and Android TEST build verified. No device sign-off. Preserve 02-R. [Design and checks](qa/phase-07/RIDE.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-M · source inspection

**S07 Vela · 07-M · Option 05 TEST ride.** Release 600ac36 verified on web and Android CI. [Evidence](qa/phase-07/ride-results.json). Three local repetitions and the public checks passed. Physical phone checks remain untested. Production unchanged. [Design and checks](qa/phase-07/RIDE.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-N1 · source inspection

**S07 Vela · 07-N1 · Owner review.** Owner locks recorded. Thirteen review groups, including two physical device checks. No runtime edits. [Design and checks](qa/phase-07/REVIEW-N.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-N2 · source inspection

**S07 Vela · 07-N2 · Owner review.** Fourteen controlled desktop trials. Neither bike meets 60 FPS here. First render and recording attempts rejected. No deployment. [Design and checks](qa/phase-07/REVIEW-N.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-N3 · source inspection

**S07 Vela · 07-N3 · Owner review.** Three separate fronts reopened, 1,570 objects matched per design, 8,570 measured ticks and four clips. Grip, toe, recovery and camera defects remain open. No game changes. [Design and checks](qa/phase-07/REVIEW-N.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-N4 · source inspection

**S07 Vela · 07-N4 · Owner review.** All nine repeat Blender audits matched their initial outputs. Verified local archive and site identities. Physical phones unavailable. [Design and checks](qa/phase-07/REVIEW-N.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-N · source inspection

**S07 Vela · 07-N · Owner review.** 11 of 13 review groups passed, physical iPhone and Android blocked. Three complete local cycles. Grip, toe, crash, HUD, desktop performance and earlier gates open. No gameplay changes. [Design and checks](qa/phase-07/REVIEW-N.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-O1 · Lance preview

**S07 Vela · 07-O1 · Lance TEST preview.** Owner chose A / Lance for GitHub test and TEST only. Carry 07-N open defects and blocked phone checks. [Design and checks](qa/phase-07/LANCE.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-O2 · Lance preview

**S07 Vela · 07-O2 · Lance TEST preview.** Blender exported Lance in 30 batches. 24 match the previous asset exactly, including all moving groups. No website change yet. [Design and checks](qa/phase-07/LANCE.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-O3 · Lance preview

**S07 Vela · 07-O3 · Lance TEST preview.** Lance staged successfully. Confirm release and full regression before reporting. Preserve 07-N findings. [Design and checks](qa/phase-07/LANCE.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-O4 · Lance preview

**S07 Vela · 07-O4 · Lance TEST preview.** Public TEST e6d2f8a serves the exact Lance asset. Ride, studio, Android TEST CI and independent recovery passed. Production unchanged. Physical devices unavailable. [Design and checks](qa/phase-07/LANCE.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-O5 · Lance preview

**S07 Vela · 07-O5 · Lance TEST preview.** Lance on TEST e6d2f8a. 1 complete local cycle passed. R10 verified. All open 07-N findings remain. [Design and checks](qa/phase-07/LANCE.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-O6 · Lance preview

**S07 Vela · 07-O6 · Lance TEST preview.** Lance on TEST e6d2f8a. 2 complete local cycles passed. R10 verified. All open 07-N findings remain. [Design and checks](qa/phase-07/LANCE.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-O · Lance preview

**S07 Vela · 07-O · Lance TEST preview.** TEST e6d2f8a and Android TEST passed. Ten preview groups passed, three local cycles. No new regression detected. Physical phone checks remain blocked. Keep 07-N and earlier defects open. [Design and checks](qa/phase-07/LANCE.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment.

## 07-P1 · Rider recheck

Owner authorized road clearance and finger articulation only. Both failures verified against 07-O. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P2 · Rider recheck

Ground solver replay reduced the worst penetration from 256.015 mm to 3.538 mm. Grip, visual and regression gates remain open. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P3 · Rider recheck

All 30 local digit rotations exercised. Riding palm p95 under 6.50 mm on each side. Remount transition and strain failed review. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P4 · Rider recheck

Road peak 4.875 mm. Both working palms below 6.14 mm p95 during lifting. Three-run regression and surface review pending. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P5 · Rider recheck

Rise support tightened after reviewing the footage. All 8,570 road samples meet the peak limit. Three new runs started on H20. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P6 · Rider recheck

Helmet crossings during lifting found and corrected in the registered snapshots. Additional wrist, boot and recovery checks remain open. No playable publication. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P7 · Rider recheck

H26 reduced peak skinned penetration to 6.362 mm with 30 moving digit joints and six recovery returns. This is an isolated reconstruction only. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P8 · Rider recheck

H28 resolves transient glove entry and reduces cuff stretch. The deployable game remains at 07-O. Three runs are required on this new candidate. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P9 · Rider recheck

H32 plants both palms during the prone rise. The release stays on hold for same-build regressions, verified source export and visual review. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P10 · Rider recheck

H32 recorded and timed on Apple M5. The 17 traces and 972 matched frames verify the repair locally. No TEST release. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P11 · Rider recheck

H40 protects the free elbow through stabilizing and mounting. Ground depth is 6.362 mm with 30 active finger joints. The zero-failure release gate is still closed. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P12 · Rider recheck

H40 is independently recoverable from e158c46 and verified locally. H passed 21/23 commands. Shared voice release and WebKit menu layout failed. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P13 · Rider recheck

I completed 19/23 commands. Voice passed this time. WebKit and three Chrome timeouts remain recorded. The release is blocked. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P14 · Rider recheck

H40 is on hold. Nine of 16 required groups passed, five failed and two are blocked. No complete passing run. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P15 · Rider recheck

Offline Lance visual study ready for owner review. The H40 rider gate remains closed at 9 passed, 5 failed and 2 blocked. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P16 · Rider recheck

Owner requested resolving the failed and blocked checks and integrating the 3D study bikes into the actual Moto Apex game on TEST. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P17 · Rider recheck

Integrated the locked Lance with Moto Apex in an isolated candidate. Owner authorized a marked TEST-only preview with disclosed open cases after gameplay checks and the single shared WebKit container fix. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P18 · Rider recheck

Owner-authorized TEST visual preview of Lance in Moto Apex with rider corrections and six new finishes. Playback verified locally. Production, acceptance and Phase 08 remain on hold. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P19 · Rider recheck

Verified the deployed Lance TEST preview and Android CI at 7a9e7a05b224b0f4b99fb70000ee5a0e002b5228. No production change. Acceptance remains open. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## 07-P20 · Rider recheck

Lance is playable on TEST at 7a9e7a0. Twelve of sixteen groups passed. P4, R08 and R09 failed, R01 remains blocked. No phase acceptance. [Measurements and remaining work](qa/phase-07/RIDER.md). Preserve prior failures including SAVE-01 and exact archive reproduction.

## V32-REG · Continuing holds

References to 07-P18 and earlier states in the imported package are historical. Use [07-P20](qa/phase-07/RIDER.md#07-p20) and the [Phase 02 closure review](qa/phase-02/CLOSURE.md). P4, R08 and R09 failed and R01 remains blocked. SAVE-01, exact archive reconstruction and physical device evidence remain open.

## UI-TEST-01-QA · Continuing holds

Read the [attempt history](qa/full-ui-v3-2/OPENING.md). WebKit Escape needed repair. Final repeat verification pending. Keep the 07-P failures and blocker open.

## UI-TEST-01 · Continuing holds

The editions share the Lance chassis and driving model. Physical phone validation and owner visual review remain outstanding. Preserve [07-P20](qa/phase-07/RIDER.md#07-p20) and its missing Vela source, rider contact and other regression findings. This limited preview does not close those gates.

## UI-TEST-02-QA · Continuing holds

Skip and countdown overlap on a portrait phone. The existing loader makes serial requests and enforces a minimum intro delay. Preserve earlier holds.

## UI-TEST-02 · Continuing holds

Retain [07-P20](qa/phase-07/RIDER.md#07-p20) and earlier holds including missing original source. Device performance and owner visual approval are unverified. See [resolved integration issues](qa/full-ui-v3-2/FLOW.md#attempt-history).

## UI-TEST-03-QA · Continuing holds

The current player follows the centreline without input. Existing 07-P20 holds remain.

## UI-TEST-03 · Continuing holds

Existing [07-P20 holds](qa/phase-07/RIDER.md#07-p20) remain. Quay uses the same Auto turn setting and has no boost control. Phone and owner review remain open. See the [attempts and corrections](qa/full-ui-v3-2/CONTROLS.md#attempts-and-corrections).
