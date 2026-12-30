# 07-N · Vela Option 05 review

30 December 2026. Recovered [07-M](RIDE.md) fcea380a62281930ce5a9898a66a229de00cf980 via receipt 6f948aa92ce09149924e78b1b0bed92e5f95d1fd. TEST web payload 600ac36c60b00a3d42f478914b9255e90afdf525, Vela c54165a3230520417569f17cdbe4f7619f8fd69837783fddb9c2b5b76428b886. No publication authorized.

The owner checked the tail and LEDs, proportions, materials, sharp turns both ways, wheel rotation and suspension. Lock those and the tank. Inspect the nose against reference 05 and compare three editable fronts without selecting one. Inspect grip and posture, acceleration, braking, shifts, crash through restart, boost and device performance. A pending inspection alone says nothing about failure.

## Review register

Freeze the following groups before measurement. Count each once, including unavailable devices. Keep existing 02-R errors separate. A complete evidence group can document a product defect. It does not certify the product.

| Group | Required evidence |
|---|---|
| N01 | Recover 07-M, deployment identity, reference and owner locks |
| N02–04 | A, B and C individually reopenable, locked geometry retained, front, side and three-quarter views from matching cameras |
| N05 | Mounted rider measurements and close views with surface and target distinctions |
| N06 | Drive, shift, brake, steering and wheel observations with matched 1× and ¼× footage |
| N07 | Crash to return, footage and movement defects |
| N08 | Active, inactive and exhausted or denied boost, exhaust and turning evidence |
| N09 | Same-machine timed comparison, actual pixels, loading, responsiveness and sustained data |
| N10 | Physical iPhone run |
| N11 | Physical Android run |
| N12 | Three complete applicable local regression passes, attempts kept |
| N13 | Recoverable Git records and unchanged deployment verification |

Stop at owner selection. Preserve 30 static finger joints, crash defects, physics and original V3.0. No live or TEST release.

## Desktop · N09

[Fourteen trials](desktop-N.json) using the same Chrome 159.0.8154.113 and Direct3D 11 GeForce GT 610 on Windows. New process per trial, blocked random order with seed 7085. Skyline GP, four riders, same seeds and default settings, chase camera and feedback controller. Identical course and starting conditions, not identical paths as steering samples real frame times. Local Playwright route serving repository assets. Default 1280 × 720 viewport, actual 1792 × 1007, full initial tier 2, anisotropy 8. Disable only adaptive resolution to hold the original maximum here. Film-off is a separate explicit diagnostic. No site change. Five-second warmup, 3 × 60 s per cell plus a separate ten-minute full-film race loop each. Stress includes transitions. No renders or other suites scheduled during timing.

| Bike / film | FPS | Frame ms p50 / p95 / p99 | Median draws | Median heap MiB | First draw / asset span ms | Key to tick / callback ms |
|---|---:|---|---:|---:|---|---|
| Previous / on | 20.40 | 50.2 / 50.4 / 67.0 | 92 | 38.37 | 3049 / 266 | 31.8 / 35.8 |
| Vela / on | 21.09 | 50.2 / 50.3 / 66.8 | 91 | 31.87 | 2655 / 224 | 34.8 / 39.1 |
| Previous / off | 32.39 | 33.4 / 33.6 / 50.2 | 91 | 38.41 | 3070 / 256 | 14.8 / 18.7 |
| Vela / off | 33.92 | 33.4 / 33.6 / 33.7 | 89 | 36.79 | 2797 / 233 | 15.3 / 19.5 |

Player geometry 245,754 → 93,554 triangles, 2,954,756 → 1,137,437 bytes. Ten minutes previous 20.836 FPS, first/last minute 20.86/20.90. Vela 21.355 FPS, first/last 21.29/21.30. Both p95 50.3 ms and p99 66.9 ms. Both miss 16.67 ms. No inference of causation, thermal stability, native 4K or performance on other systems. Heap is JS only. Load span covers the bike requests, first draw includes setup. Median of ten synthetic brake inputs per trial taken separately through next post-render callback, excluding physical switch, display scanout and network. GPU allocation, post-close memory, power and temperature unverified. No connected phone identified. Do not substitute browser emulation.

Reproduce with Chrome via PLAYWRIGHT_CHANNEL and compare.cjs with a fresh output directory. Pilot excluded. First summary invocation lacked the audit output argument and was rerun on the original samples. First concurrent capture failed shader validation, with black frames. First A side render reported denoiser memory exhaustion. Discard these outputs and preserve logs.

## Reopened design studies · N02–04

The current [05 front](OPTION-05.md) already has a deep centre fold. Compared with the owner's selected 05 picture the screen has a softer crown and the intake is hard to distinguish from the lamp pocket. All studies use the same saved 07-H source (SHA-256 dcdc9e314e55cbb18a27590f9ab72b5a88d65efbb6b39e319448f2ad53d6fa39), lights, camera transforms, angular optical creases, closed returns and carbon weave. Only collection 42 changes. The source and media remain local. [Study hashes, cameras and measurements](evidence-N.json) link the review to the files.

| Design | Changes | Brow lead / light rise |
|---|---|---|
| A · Lance | Longest centre blade, slim lights, single vane and red lower lip | 350.18 / 134.70 mm |
| B · Twin blade | Broader shoulders, paired DRLs, stepped splitter, fences and triple vanes | 322.89 / 127.20 mm |
| C · Corsair | Hooked lamp returns, swept cheek fins and ivory accents | 341.11 / 130.09 mm |

All three saved and independently reopened in Blender 4.3.2. Each passed all 21 existing checks including 182 front sweep samples, 12 rear positions and 13 steering positions. Separate comparisons matched 1,570 non-nose meshes and reference objects by parent, transform, material assignments, evaluated vertices and topology. Identical cameras across the three front, side, three-quarter and extra intake images. Same 1,445 mm wheelbase and original suspension. Film and ride use 05 only. The studies include beveled, closed optical pockets, 3.1 mm vane sections and 6–8 mm returns. Styling proposals only. Internal air paths, fastener loads, optical compliance, manufacturability and operation in the game are not qualified. My preference is A for the longest uninterrupted V and closest visual relationship to the selected image. Owner selection open.

## Mounted posture and movement · N05–06

Local WebGL race assets, 120 Hz fixed tick, 8,570 ticks in 17 scenarios. Only diagnostic controls, fixture starts and clocks in the isolated browser. Captures sample every fifth tick, 24 fps. Inspection cameras and data labels are separate from the main race view. No generated motion, audio reconstruction or runtime patch. Values below describe 1,152 riding ticks in drive, sharp and shift. Positions in mm relative to the sprung body, X rider-left, Y up, Z forward. Angles describe joint or rig transforms, not a medical evaluation. Do not use original stock contact targets on Vela.

- Pelvis height 1,050.98, longitudinal −255.08 to −247.17, lateral −3.07 to +34.94. Lateral posture is offset, even when the pivot is centred. Pelvis-to-Spine1-to-neck deviation from straight 35.93–42.53°. Shoulders at heights 1,281–1,306. Left elbow included angle 120.72–137.80°, right 119.69–139.04°. Head pitch 15.49–26.81°, yaw −23.59 to 26.61°, bank −14.62 to 14.09°. Body shift input −0.88 to +0.848, bike lean −56.95 to +44.58°. Gaze change is visible, but the upper back remains strongly folded.
- Wrist and ankle joints tracked the authored targets within 0.001 mm. Both hand pitch controls stayed at −58.44° across throttle 0–1. The 30 finger joints did not actively articulate. The glove close-up shows the fingers across the lever rather than curling around it. Knee heights 733–758, lateral distances roughly 374–452. Knee included angles 67.02–69.90°. The legs remain wide in the chase view.
- Surface review covers 29 mounted and 46 impact-left snapshots. Actual skinned triangles tested against 30 bike meshes by Blender BVH. 1,647–1,742 overlapping triangle pairs per mounted sample, including glove/steering trim, boot/metal and pelvis/saddle. These are triangle pairs, not defect counts or penetration depths. Nearest pelvis vertex to the saddle 0.016–0.525 mm despite intersections. Against the authored finite grip and footpeg cylinders, sampled palm vertices reach approximately 12.04 mm inside and boots up to 9.73 mm inside. Dominant finger-weighted vertices are at least 22.99 mm outside those grip radii. Approximation excludes caps and ribs. Joint targeting alone cannot certify contact.
- Drive at tick 240 under thrust vs tick 420 braking shows 32.21 vs 35.05 m/s, tuck 0.645 vs 0.517 and braking weight 0 vs 0.992. Signed fork displacement +13.30 vs −53.60 mm and rear −39.91 vs +5.54 mm. Front load fraction 0.04 vs 0.97. The control range is extreme. The shift trial changes at ticks 35, 120, 300, 341. Left foot pitch rises from 9.74° to 15° with no independent lever control. No real throttle twist. Engine response 3,997–14,396 rpm across mounted samples. Spin times the Vela visual radii matches both accumulated distances within 0.001 mm, allowing modeled lock and slip. The power unit still uses 315 mm instead of 329 mm rear radius, suspension uses 1,492 instead of 1,445 mm wheelbase. Do not recalibrate in this review.
- Right toe dropped below the road in 84/480 drive ticks (37.9 mm worst) and 69/312 sharp ticks (57.5 mm worst). Preserve owner-approved cornering behavior. A later authorized fit pass can evaluate seat offset, grip/boot targets and socket alignment using these same captures. Defer anatomy, weighting, fingers, glove and contact corrections to 18–28, posture/gear/gaze to 35–45, controls and mechanical rig to 12–16 and physical recalibration to 46–50. No model, motion or physics fix applied.

## Crash and boost · N07–08

- All six seeded cases (left/right frontal, both walls, rear and lateral, with AI where present) reached every required stage and at least 120 consecutive riding ticks. Front impact left reached separation at 12, impact 113, slide 128, settling 245, ground recovery 254, kneel 298, standing 336, locating 361, running 409, aligning 938, gripping 973, lift 997, stabilization 1080, mount 1109, restart 1273 and riding 1287. Wall right used walking at 258 and resumed at 782. Videos include both. This is state progression only.
- Lowest skinned vertex on the right frontal impact reached 256.0 mm below asphalt. Left impact had a 165.81° left-foot joint change at tick 120, 120.84 mm support drift and a floating hand during lifting. At the beginning of lift both gloves are over 260 mm from steering trim. One hand is intended for the tank. The nearest trim distance alone is not proof of a failed two-hand grasp. At restart to ride the measured hip steps were small (left impact 1 mm). No new positional teleport was established there. Keep every earlier abrupt movement, clip and recovery defect open. Owners 51–58, with contact and gait dependencies 27, 31–33.
- Matched start at 16 m/s gave 27.196 with boost and 24.880 without at tick 80. Full power by tick 20. In drive the command was already held below the speed gate, delivery starts tick 72, first lit frame 73, full 91, last held 288, zero delivery 304, visually off 315. Visible on 176 leaning ticks with |roll| > 0.1 rad, uninterrupted 73–314. Socket stayed at (−282, 503, −693.5) mm within 0.001 mm, local axis (−0.024, +0.489, −0.872) points back and up. Anchor compared to authored outlet, visible plume checked in the moving bike view. Release shows a short residual fade. No gap observed at the outlet. Negative checks cover no request, low speed, braking, lockout, spent reservoir, depletion and an initial speed-cap tick. Preserve the independent 720 positive and 720 negative handling rows. Reserve flow-aware particles, heat distortion and finer ignition cutoff for 59, synchronized transients for 66.

## Evidence and attempts

- Run fronts.py on the saved original with an empty output folder and A, B or C. Retain evidence/05volume.json for the original audit. Reopen each Vela.blend with fronts.py and the folder followed by check, audit.py with evidence/audit.json and fronts.py with the folder followed by render. All Blender scripts use background mode and error exit codes. The isolated A rerender succeeded with the same samples and cameras.
- Run motion.cjs with the external motion folder. Run it again with film, then movies.py with the motion directory. Repeat motion.cjs with walk and encode again. Run surfaces.py on that folder. review.cjs takes the parent containing studies, motion and performance. The raw traces stay with the local evidence archive. Each frame checked against the measured gear, speed, stage, lean, flame, delivery, fork, shock, engine and tuck. 449 main frames and 180 wall frames. Quarter speed holds each for four frames without interpolation. All four silent MP4s decoded in Chrome. Early incomplete review correctly rejected the missing walking record. No replacement of 02-R archives.
- Camera check initially timed out under concurrent workloads and again alone. A diagnostic repeat sampled 130 animation frames, 70 horizontal positions (271.60–276.95 px) and zero adjacent identical positions at the left edge. The width of the lap timer changes with its digits. Original camera button is visible. Two automated stationary-box waits timed out and the diagnostic reproduced the timeout. In the review test only, check a shared 40 px target over twelve frames and require two visible, enabled, hit-tested touches at the same point, each expected persisted camera change and entry into cockpit HUD. No forced clicks, timer freeze or game changes. Keep the drifting HUD as an open phase 73 finding. Re-run the complete suite on the same files.

## Repeatable source checks and local package · 07-N4

The three reopened audits per design reproduced the initial result byte for byte. For each, the new geometry matched its own saved state. All anchored parts outside collection 42 matched the original. Results below are SHA-256 of audit JSON, not model hashes. Model and image hashes are in [evidence-N.json](evidence-N.json).

| Variant | Initial and three repeated audit outputs |
|---|---|
| A | 8256389a1dca1cc5d8c45c06958a46bcf2bda9cedfa765c80cb78e91e8086ee0 |
| B | d952bd328b983fbb8de3e65b40557fcc73ea7f2425ee41fe8201bae3d6d0dc1b |
| C | 0a719e2f835fa8f7e6a54b9586165c17f6a1cfa1743be1739d9c6a7501bdf2ff |

The local Vela-07N-Review.zip is 213,611,646 bytes, SHA-256 09d7684e332d4da01cbdf5134ecf58220c56c6e6b4d57d5fb7a3422fca3f0364. All 64 listed contents re-read and matched. Extract before opening Review.html. The HTML displays the actual studio views, with the source under each detail view and separate buttons for the four silent movies. Normal/quarter durations 18.708/74.833 s and 7.500/30.000 s. The packaged report is the review snapshot before regression sign-off. Use GitHub for subsequent status. Source and heavy media remain on the owner's machine pending approved remote storage. Keep them outside shipped assets.

Independent checkout recovered 512f77cf6c5f41e3c3b9fd6712dc2673250788f3. No change to the original 89 registered files, 75 defect entries or playable paths. Both deployed versions, the 1,137,437-byte TEST asset and unchanged production homepage were rechecked. First complete local browser pass successful, repeats in progress. The Windows machine (i3-10105F, GT 610) exposed no connected portable phone candidates. N10 and N11 blocked. No phone results inferred.

## 07-N · Review disposition

**NOT READY.** Eleven of thirteen review groups executed and passed for evidence collection or regression. Two blocked. No untested or failed review groups after correction. Three complete applicable local passes. Zero complete passes including physical hardware. No new gameplay changes or observed regressions. These counts do not mark the measured defects as fixed or certify visual quality. See the [attempts, digests and corrected series](attempts-N.json).

| Review ID | Result and evidence |
|---|---|
| N01 | PASS · 07-M and source, owner boundaries, verification on test |
| N02, N03, N04 | PASS each · editable A, B, C, locked geometry, matched cameras, three matching repeats each |
| N05 | PASS for inspection · moving skeleton, contact samples, wrist, palm, boot and joint defects recorded |
| N06 | PASS for inspection · matched drive, braking and gear clips, wheel and suspension measurements recorded |
| N07 | PASS for inspection · six state returns and two recorded sequences including running and walking |
| N08 | PASS for inspection · matched speed, socket, light timing, controls and handling |
| N09 | PASS for measurement · 12 timed trials and two ten-minute runs. Product performance below target |
| N10 | BLOCKED · no accessible physical iPhone or device host |
| N11 | BLOCKED · no accessible physical Android phone or installed test host |
| N12 | PASS · three consecutive complete local cycles on unchanged playable files |
| N13 | PASS · prior checkout, TEST payload, unchanged production, GitHub receipts and independent recovery. See [remote receipt](../REMOTE_RECEIPT.md) for the latest confirmed checkpoint |

Each local cycle covers the evidence validator, installed-file WebView stub, staged Vela release and stock fallback, lint, types, 7 diagnostics, 37 shared Node tests, gameplay interactions, PWA, studio, Quay, race, 1,440 handling cases with 720 per boost state and four-player room. Separately verified three Blender audits per variant against the original reports. Runs share the same playable revision, cameras, control tests and assertions. No mandatory local skips or CI dispatch. The 14 trial benchmark and original recordings are measurements, validated on each cycle without repeating capture. The web test harness now verifies touch delivery and persisted camera selection. HUD drift remains a finding. The first camera failures, recording and render errors remain in the evidence history. No production export, earlier defect repair or Phase 08.

02-R remains separate at 1,507 units, 1,503 executed, 1,501 passed, 2 failed (SAVE-01 and exact raw comparison), 1 blocked original archive, 3 untested physical checks. This review cannot close those failures. No substitution of this evidence for the original.

**Next** · Owner to select A, B or C, or keep 05. Obtain separate implementation approval before changing the playable bike. Physical device review requires owner-approved iPhone and Android access, both browser and installed host where available. Preserve pending manual review, performance, contact, rig, crash and prior gates. No automatic continuation.
