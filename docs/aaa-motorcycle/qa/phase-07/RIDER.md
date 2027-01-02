# Phase 07-P · Rider contact and articulation

## 07-P1

Owner authorized road clearance and finger articulation only. Both failures verified against 07-O.

Recovered c15676d and receipt e9296f2. The registered package (89 files and manifest, 80 linked briefs) and 07-N/O findings are preserved. Reviewed V3 contact, rig, movement and recovery requirements. The [brief](../../phases/phase-07-P.md) supersedes the hold for this exception only. Scope is limited to these two issues and necessary support. No change to bike design or gameplay rules.

[Baseline](07-P-before.csv) from the immediately preceding Chrome 159 M5 recheck, 768×432, four Skyline GP racers, 120 Hz. `node tools/bike-audit/vela/motion.cjs OUT` recorded 8,570 ticks, 256.015 mm peak under the road, no active finger joints. The seven diagnostic unit tests passed. Continue using the existing skin and ray probe. Preserve its static check on the original and use a separate positive digit check for the candidate. Only documentation, tests and inert candidate diffs may be checkpointed before passing.

Count each group once. P1 ground clearance, P2 30-digit articulation, P3 palm and lever contact, P4 recovery and posture including drift and intersections, P5 matched footage, P6 performance comparison, R01–R10 as registered in LANCE.md. Total 16. Report unavailable physical hardware separately. R10 requires approved local gates first. Check all prior open findings separately. Changes to CURRENT_TASK, LIVE_CHECKPOINT, HANDOVER, PROJECT_MEMORY, PHASE_PROGRESS, TECHNICAL_DECISIONS, KNOWN_DEFECTS, CHANGELOG, this report, the owner brief and baseline only.

Next action: Test the isolated contact solver against all 17 Lance traces and compare skinned surfaces.

Verified parent e9296f2941c1cdd7fe2c42737b4df8f40a609857.

## 07-P2

Ground solver replay reduced the worst penetration from 256.015 mm to 3.538 mm. Grip, visual and regression gates remain open.

The fall integrator limits elbow and knee nodes, then a separate two-link solve reconstructs a different joint using a pole. The former floor radius at the ankle missed the toe extension and bank transformed the correction across the opposite leg. Added a boot support envelope, elbow and knee half-space constraints and sagittal foot correction in vxRider. During bank the −Z course frame reverses X, so the inside boot rotates up and draws inward with the knee. Gait now separates toe-off and horizontal swing. No rider or vehicle root lift.

Run `node tools/bike-audit/vela/motion.cjs OUT quick`. [Six trial summaries](07P-ground.json) preserve all attempts. G1 solved most of the impact but wrong bank sign left 57.53 mm. G2 left 16.59 mm during the rise. G3 and G4 met depth but retained abrupt knee inversion. G5 still had a 13.78 mm toe incursion. G6 corrected sagittal projection and the early leg path. Worst drift from the probe 5.52 mm, six recoveries returned, 17 sequences and 8,570 ticks. Check residual brief forearm rotation, settle gap and lift contact visually. This is a partial checkpoint. Static digit assertion still passes the baseline script here.

[Non-deploying candidate](candidate-07P.json) contains the web/index.html diff against e9296f2. Recreate in a disposable test checkout at the matching web revision by joining patch entries with LF and appending one final LF, then `git apply --check` and `git apply`. Verify the file SHA-256 before measuring. Never apply over newer web changes. This record is replaced at each repair checkpoint, keeping earlier attempts in history. Eight project-memory records and qa/phase-07/{RIDER.md,07P-ground.json,candidate-07P.json} only. Initial 07-P1 local link check rejected an incorrect relative path, corrected before publication.

Next action: Fit the digit chains to the steering frame. Verify skin contact and recheck the full recovery set.

Verified parent 84031f79a4d4dbea571356e027181ada5a13c6ef.

## 07-P3

All 30 local digit rotations exercised. Riding palm p95 under 6.50 mm on each side. Remount transition and strain failed review.

The 54-joint rig had 30 digit chains with no driven local rotations. The wrist was solved to a fixed offset and fixed pitch. Mixed palm and fingertip weights complicate flexion. The candidate rotates in the steering frame, including wrist roll, distinct closure limits, thumb opposition, brake and shift cover, release and regrip. It reuses the original skeleton. See [attempts and ranges](07P-gloves.json) and [candidate](candidate-07P.json). H1 clipped 15 mm into the grip. H2–H6 explored angle, offset and opposition. H7a adjusted the weighting ramp. A first isolated menu shot hid the rider. Use the race after 520 ticks. Two unversioned baseline harness starts failed the Git check, then the baseline ran against the isolated e9296f2 checkout.

Run `node tools/bike-audit/vela/motion.cjs OUT full --contact` for the unmodified baseline and `node tools/bike-audit/vela/motion.cjs OUT full --articulated` for the isolated patch. Existing defaults retain the static check. contact.cjs projects actual glove vertices in the steering frame against the finite rubber and polyline control geometry. ID 5597 and 7650 track the same two surface points to the upper rubber throughout, independent of wrist targeting. Riding p95 fell from 50.15 and 52.42 mm to 5.55 and 6.50. All 8,570 ticks read 30 local rotations relative to bind. No missing road vertices. H7a shows 1.466 rad across the start of mounting and increased peak near-wrist edge strain. The previous cross-bar transfer needs actual contact checks. No motion sign-off. Source .blend and Blender 4.3.2 not found on this host. Original 07-O exports preserved. Modified eight memory files, this report, two JSON records and two QA scripts. No web publication.

Next action: Repair the glove deformation and lift transition, remeasure the entire run and review the matched film.

Verified parent a6789a9663f2897ce2feade446c8e951af8ae3a3.

## 07-P4

Road peak 4.875 mm. Both working palms below 6.14 mm p95 during lifting. Three-run regression and surface review pending.

The old transfer moved the wrist between opposite bars through the chassis. H7a also snapped the inactive hand from walking to riding. Follow the near grip through steering, tilt and mounting. Counter-shift the boots under the lowered pelvis, guide the elbow around the stance and transport rotation up the forearm. Actual rider and bike root heights were never raised as a workaround. The near wrist slides inward while the clip-on is low. The other arm braces on the tank before reaching back. The controls have no independent lever pivot, so interaction is finger motion against a fixed lever.

[Measured attempts](07P-lift.json) and [candidate](candidate-07P.json). H8 repeated H7a when an external authoring script stopped. H8a resolved settling gaps and reduced edge strain, but still missed the bar. H9 and H10 were arm-length probes. H11 hit the road by 20.77 mm with the low glove. H12 corrected the depth but missed lift p95. H13 overflexed the knee by 26.80 mm. H14 corrected contact with a 0.93 rad step. H15 anticipates the crouch, with a remaining peak of 0.49 rad during recovery and up to 46.47 mm lift anchor error at initial reach. Walking drift peaks at 5.52 mm. No sign-off on natural motion or intersections. Read 07-P3 for replay commands.

Matched recording uses `node tools/bike-audit/vela/contact-film.cjs OUT` after motion.cjs, same output directory. Initial missing telemetry field and scenario carryover (two trailing sharp ticks missing) failed frame identity checks. Now reproduce the entire seed sequence and terminal read blocks. 972 verified baseline frames across six sequences. `node tools/bike-audit/vela/file.test.cjs OUT` checks Gradle TEST file layout, independent rig sweep and simulated app callback. First bridge test incorrectly expected a route string. Confirmed WebGameScreen.kt and the web game table both map slot 13 to Velocity. Corrected assertion passed with nine gates and one result and exit. Eight memory records, this report, two JSON files, motion harness, file probe and film script only.

Next action: Complete the series, compare evaluated triangle intersections, inspect the matched film and measure performance.

Verified parent 7ae73e8cd9d21473e931a3c5151eeb26c1ceb229.

## 07-P5

Rise support tightened after reviewing the footage. All 8,570 road samples meet the peak limit. Three new runs started on H20.

H15 passed 19 local commands including 1,440 handling rows but the film showed loss of support during the rise. H16 counter-rotated the sole, exposing a 25.14 mm toe sweep. H17–18 calibrated the sole envelope during the transition. H19 moved the pelvis laterally to improve the early bar reach but inverted the knee by 2.83 rad. Removed that translation. H20 retains gaze blending into the reach and limits the largest measured joint step to 0.489 rad. Across six fixtures the highest minimum surface during Ground recovery fell from over 110 mm in H15 to 10.33 mm or less. All settling endpoints within 5.1 mm. A rear-impact bounce still opens a brief gap. [Measured attempts including preflight](07P-support.json). H15 does not count toward the final streak.

Run motion.cjs as in P3, then `node tools/bike-audit/vela/contact.test.cjs OUT` for finite coverage, inherited ground and palm checks and the six working hands through return. Run `node tools/bike-audit/vela/overlap.cjs OUT` independently in both arms on the full motion folder. This script uses the bundled Three.js and the same 30 assemblies. Counts noncoplanar edge/face crossings. Original range reproduced 1,647–1,742 mounted pairs vs H20 at 1,122–1,536. Contact is improved but residual overlaps remain. No Blender regeneration attempted. No asset, license or gameplay rule changes. Modified the [inert web candidate](candidate-07P.json), eight memory records, this report, support JSON and two audit scripts only. No web path in this checkpoint.

Next action: Verify the new local runs, film and performance. Resolve the remaining contact, posture and release checks before publication.

Verified parent c6638dcd982abcca35ed49fff4251ada9ddbc33c.

## 07-P6

Helmet crossings during lifting found and corrected in the registered snapshots. Additional wrist, boot and recovery checks remain open. No playable publication.

H20 had 364 and 627 helmet crossing pairs at ticks 997 and 1008. Its contact metrics alone missed them. The [trial log](07P-brace.json) retains six focused alignment tests, including the L2 failure. The new torso solve follows the tilted steering assembly as the rider crouches. L4 removed sampled helmet and forearm hits. H21 and H22 still flipped the shoulder during the approach. H23 delayed blending through the opposing heading and mixed from neutral. H24 positioned the free hand toward the tank after reach, then cleared it in an arc. Keep the free wrist and elbow under review. Worst step 0.653 rad. Mounted contact improved but near-wrist deformation and early reach are still visible.

[Reconstruction](candidate-07P.json) now identifies H24. H20 cycle A passed 20 of 21 commands. Voice listener 0 measured 0.0430 residual vs 0.3887 spoken, exceeding the release check. H15 preflight passed it. No change to voice, assertion or thresholds. Run on H24 from a fresh browser, using the installed Chrome channel. H20 remains a failed attempt. Tests on different builds never combine into a passing sequence. Files changed here are the inert diff, QA report and brace JSON, plus the eight memory records.

Next action: Finish the same-build regressions, review free-arm motion, compare wall-clock timing and verify independent recovery.

Verified parent 103fe62213f071048832dcabc906efd4b7594d65.

## 07-P7

H26 reduced peak skinned penetration to 6.362 mm with 30 moving digit joints and six recovery returns. This is an isolated reconstruction only.

[Measurements](07P-contact.json) cover 17 scenarios × their registered lengths, 8,570 ticks total. H25 softened the free arm and H26 eased both reaches near extension. Peak joint step fell from 0.653 to 0.489 radians. No sampled head or forearm crossings during lifting or mounting. Planted drift fell from 120.84 to 5.52 mm. Mounted palm p95 is 5.55 / 6.50 mm using two fixed vertices. Wrist-region edge ratios, initial free-hand approach and body intersections still need review. Measurements alone cannot certify natural motion. No change to the 54-bone rig or Lance bytes.

[H26 reconstruction](candidate-07P.json) targets web/index.html on e9296f2, SHA-256 7596b9f3517a4a37b834b7c0dcc3571294c0f39faaaa8a29c506f0cf145141e2. Cycle B on H24 passed 20/21. Voice listener 0 recorded 0.0444 residual on 0.3854 spoken. Preserve both failed attempts. Changed the inert JSON, measurement record, this report, eight memory files and added tools/bike-audit/vela/cost.cjs for the paired CPU comparison. No web changes on test.

Next action: Compare the two perf runs, review the matched films, reproduce the voice failure with unmodified code and retain all same-build suite attempts.

Verified parent 7578910c1582745677f7420c3bea5f4aff96131d.

## 07-P8

H28 resolves transient glove entry and reduces cuff stretch. The deployable game remains at 07-O. Three runs are required on this new candidate.

The [all-tick sweep](07P-sweep.json) caught a transient even with passing mounted p95 values. 3,117 original and 52 H26 ticks exceeded 10 mm inside the rubber. 16 were on initial H26 separation and 36 on mounting. The wrist was rotating in the falling torso frame while the steering moved away. H27 transforms both hands through the live chassis and releases the thumb around the rear of the grip. On mounting, swing the thumb behind the bar before closing. H28 smooths the bind-space transition over the cuff. Thumb weights extended 32–37 mm up the sleeve on short 4 mm edges. The initial extra edge probe needed an output path and a Vector4 read on Three r160. Mounted p95 peak absolute edge strain L/R changed from 1.140 / 1.319 original via 1.637 / 1.624 H26 to 0.472 / 0.603 H28. Strain means absolute fractional change from bind length, including in the older contact file. Some edges still exceed 30%. The first impact-left snapshot fell from 1,412 pairs via 2,000 to 1,086. The per-tick maximum depths now measure 5.691 mm inside the rubber and 5.941 mm inside lever tubes. Guard both surfaces during release as well as engagement. Road depth is unchanged. Rig, controls and bike bytes retained.

[Corrected diff](candidate-07P.json) SHA-256 after reconstruction 663c77735f92c3e391f6abd6fd825ba93669bc5156e85157140d066a5efc56b7. [Regression record](07P-regression.json) retains H15 through H26. C also failed the voice release threshold, with residual 0.0509 on 0.3825 spoken. The same command passed three times in isolation on e9296f2. No cause established. For the new series run voice before long room simulations. No changes to voice or assertions. From a disposable checkout with the diff applied, run `PLAYWRIGHT_CHANNEL=chrome node tools/bike-audit/vela/regression.cjs OUT` with Playwright available, configured eslint and tsc on PATH and a fresh external absolute directory each time. This executes 21 commands including the stricter contact check. R01 source rebuild, visual review and R10 are separate. Changed four QA scripts (channel, regression, contact.test, overlap), three JSON records, this report and eight memory files. The patch is data only.

Next action: Repeat the complete local suite three times on H28, compare the final matched captures and check GitHub recovery. Recover original approved source for R01.

Verified parent 1b1df7fbbfeae770fbce6746344f2351fd6fd222.

## 07-P9

H32 plants both palms during the prone rise. The release stays on hold for same-build regressions, verified source export and visual review.

At tick 295 the H28 toe was within 2 mm of the road but the gloves were 149 and 167 mm above it as the torso rose. The sole minimum hid the missing upper-body support. H29 corrected the height with vertical fingers. H30 turned the wrists flat but left the original fingertip radius, producing 101 mm of clearance. H31 rolled support from the finger pads to the palms. H32 eased the transition and released as the knees came in. The same gloves at tick 295 are now about 1 and 4 mm above the road. No global height correction. Full-precision hand extrema during the ground recovery stage across five prone fixtures are −3.03 to +7.13 mm. The sixth (rear) rises from the back. `node tools/bike-audit/vela/support.cjs OUT` observes all six. [Support and trials](07P-plant.json) · [17 full traces summarized](07P-after.csv) · [reconstruction](candidate-07P.json). Step comparisons start on the second tick because no previous pose exists on tick one. Final playable SHA-256 738da259e29374a7501149333e9d35af234cafb03c5939c3a2984f91a3185bfc.

The [voice controls](07P-regression.json) now include two alternating matched pairs with the same runner settings. Both original and H28 passed once and failed once. e9296f2 listener 1 received 0.0411 after 0.3972 spoken. H28 listener 0 received 0.0495 after 0.3803. The issue reproduces without rider edits. Cause unresolved, no permission to change voice. No assertions bypassed. D on H28 failed voice. H32 needs new runs. Changed this report, four measurement or patch files, eight memory records and the support probe. No web publication.

Next action: Verify the H32 footage, CPU and frame times. Complete the E/F/G regression sequence and independent checkout. Resolve outstanding source and voice blockers.

Verified parent 6eba9eefec9db0b423c367d89e55c401079bdee0.

## 07-P10

H32 recorded and timed on Apple M5. The 17 traces and 972 matched frames verify the repair locally. No TEST release.

[CPU, frame times and heap](07P-perf.json) · [capture hashes](07P-media.json) · [D and earlier attempts](07P-regression.json). D failed voice, 20/21. The 21 commands are a local subset of the 16 acceptance groups, not the full release gate.

macOS 26.6, M5 via ANGLE Metal, Chrome 159.0.8154.113, WebGL2 Three r160. Node 24.24, Playwright 1.62.1, ESLint 9.39.1, TypeScript 5.9.3. Repeat `node tools/bike-audit/vela/compare.cjs OUT --lance-only` on original and patched copies. The new switch exposes the exact `trial('V',60)` used through a local wrapper, checked byte-for-byte against the original trial function. The default multi-trial run is unchanged. Full film, preset 0 tier 2, no adaptive scaling, 1280 × 720 DPR 1, actual 1792 × 1007, Skyline GP, four racers, same seeds. Paths can differ with frame timing. Five-second warmup then one 60 s sample per arm. Both 3,600 frames at 60.00 FPS. Frame p95 16.8 → 16.7 ms, p99 16.8 → 16.8 ms. Physics p95 0.2 ms each, submit 1.7 ms each. Draws p95 132 → 131, triangles p95 378,128 → 378,064. Geometries 121 → 122 with one cached glove-weight copy, textures 49. JS heap p95 60.63 → 67.77 MB. No GPU memory, soak or device claim.

Separate `node tools/bike-audit/vela/cost.cjs OUT`, 768 × 432, one warmup plus three batches of eight fixtures. 23,358 ticks per arm. Mean microseconds per wrapped call include clock overhead. Tick 5.977 → 6.028, bodyStep 2.154 → 1.824, contactPair 0.108 → 0.110, player pose 4.666 → 10.477, recover 5.486 → 11.289, mount 4.526 → 11.174. These samples overlap. Small differences can be timing noise. Poses cost more. No physical iPhone or Android available.

Matched films via contact-film.cjs on both traces with 768 × 432 viewport, 1075 × 604 source, 1440 × 624 composite, 972 frames, 24 fps. Encode `ffmpeg -framerate RATE -i film/%04d.jpg -r 24 -an -c:v libx264 -threads 5 -preset fast -pix_fmt yuv420p -crf 17 -movflags +faststart rider-RATE.mp4` at RATE 24 and 6. Decoded 972 and 3,888 frames per arm. IDs, ticks and stages match across the complete paired sequence. Local Lance-video-review.zip SHA-256 7eedfd5770555eed79fecd5fcbd185ffd95d5b9e76caa4eaba90bd3a8cce8aec. Open Lance-review.html after extracting. Playback, stepping and all 14 selectable still pairs tested in Chrome. Re-render from the scripts on another host if heavy local evidence is unavailable. Selectable comparison UI is external. Files in Git are the reports, eight memory records and the additional comparison switch only.

Next action: Finish E/F/G on the same playable bytes. Verify reconstruction from GitHub and document any remaining release blockers.

Verified parent 437533d74d3cb6ca7dafe271b0625c9331ff23ee.

## 07-P11

H40 protects the free elbow through stabilizing and mounting. Ground depth is 6.362 mm with 30 active finger joints. The zero-failure release gate is still closed.

A fresh single-branch full-history GitHub clone passed remote verification at 78e4969. Applying the H32 reconstruction in that disposable clone produced identical web bytes, digits, overlap and contact reports. A local TEST file-layout race reached 66 km/h. Independent frame review then found a new elbow collapse. Holding a fixed point while the shoulder came over it folded the free elbow to 14.38° for an instant and left it under 30° for 63 ticks per front return including stabilization.

[Sampled reach attempts and all six traces](07P-arm.json) · [H40 per-scenario measurements](07P-after.csv) · [patch data](candidate-07P.json). H33 and H37 moved through the tank. H34 and H35 lost the brace. H36 and H38 improved the extremes but left sampled crossings. H39 sweeps the contact forward during the rise. At the same time an early change to knee direction caused a 0.756 rad step at lateral 562. H40 keeps support until the chassis starts to rise, then turns the knees over the feet. Peak lift knee spacing 833 → 601 mm versus 603 original. Minimum included elbow angle across both arms on all six remounts 14.38 → 44.94 degrees. Stabilizing 20.97 → 63.28 degrees. Added a 40-degree diagnostic floor against recurrence, not an owner acceptance threshold. H40 peak across all joints 0.489 rad/tick. The high boot swing over the tail and procedural gait still warrant owner review. Historical attempts are retained. A formatting error in the first external stance reporter was corrected before reading the same captured data. No new design or skeleton.

[Attempts](07P-regression.json) E and F on H32 passed 20/21 each, failing voice. A separate read-only sender/receiver observation on e9296f2 recorded two enabled connections before release and zero at +31 ms. Listener 1 energy went from 0.37915 at +17 ms to 0.41925 at +117 ms then 0.42088 by the end. Receiver energy can continue growing after track disable. This observation does not establish the exact network or timing cause. WebKit 26.0 and Chromium climb checks passed three times. Additional WebKit gameplay reached all 14 iPhone screens but failed tests/web/gameplay-interactions.test.js line 390 on original and all three H32 attempts. Three columns instead of six after resizing to 1280 × 800. No home or audio edits. The live Firebase checks create external rooms. Only isolated room tests were run.

H40 SHA-256 2e31c9028f44062b22f4b579fb63ec74ee725574b404cfaf188da871467a1923. Run `node tools/bike-audit/vela/regression.cjs OUT --parallel --webkit` for each new directory. PLAYWRIGHT_CHANNEL=chrome. Set WEBKIT_NODE_PATH to the CI Playwright 1.58.2 modules and WEBKIT_CACHE to its browser cache (WebKit revision 2248). Each run isolates staging and voice, then four independent groups with fresh browser processes, 23 commands and a complete ledger. The original sequential option remains. One external code-generation script failed syntax checking before writing the new runner and was replaced. Modified two QA scripts, four QA data files, this report and eight memory records. No published game changes.

Next action: Verify the final matched footage, all three H40 cycles H/I/J, timing and independent GitHub reconstruction. Retain the voice, WebKit and R01 blockers.

Verified parent 78e4969f40d5a235fd49d67496c40aa4b715ef75.

## 07-P12

H40 is independently recoverable from e158c46 and verified locally. H passed 21/23 commands. Shared voice release and WebKit menu layout failed.

Fresh `git clone --single-branch --branch test` of GitHub with core.autocrlf=false and full history, followed by `node docs/aaa-motorcycle/qa/verify.mjs --remote` on a clean checkout at e158c461f2dc4b305be9067b2e41c897751ef3f8. Confirmed no changes to web, app, tests/web, workflows or agent rules since e9296f2. Recovered the H40 patch in that disposable clone and verified its SHA-256. Fresh motion, contact and overlap commands reproduced byte-identical sizes, digit ranges, contact checks and all 75 intersection snapshots. The offline TEST-layout copy using those index bytes and bundled images loaded Lance, accelerated past 65 km/h and accepted a camera switch in Chrome. No public deployment or installed app test.

[H40 recordings](07P-media40.json) and [test record](07P-regression.json). The new 972 verified frame sequence supersedes H32. Exact same frame IDs and stages as the original. The comparison viewer passed step, seek, speed and image checks at 1440 and 390 CSS widths. Local Contact-review.html and Lance-07P-videos.zip (SHA-256 bf3bd6fccc6f395a3a8f277eb3b6c7f9c7e4a27d8e9c8eff1bb5f983f9734b18) contain the new pair. Lower body alignment at frame 0435 and tank brace at 0456 improved. The recovery still shows a low twisted lift, high leg swing and stiff run. Intersections remain in the mounted geometry. This is not an unconditional visual pass.

H completed all 23 commands including 1,440 handling rows, no falls, 720 positive and 720 negative boost controls. Voice recorded 0.0415 residual with 0.3865 spoken. WebKit observed 3 home columns against 6 expected after resizing. Both failures were reproduced on original code. During the rolling checks the older H32 G run also timed out in the Ludo intro at line 1168. H40 H passed all intros. H32 G results are never counted toward H40. This checkpoint adds the latest hashes, run ledger, review and eight memory records.

Next action: Finish I and J, preserve superseded G and all other failures, then collect matched H40 timing. No site or APK publication.

Verified parent e158c461f2dc4b305be9067b2e41c897751ef3f8.

## 07-P13

I completed 19/23 commands. Voice passed this time. WebKit and three Chrome timeouts remain recorded. The release is blocked.

[All commands](07P-regression.json). I reused the exact H40 payload. Intro animation timed out at gameplay-interactions.test.js line 1140 (2 s), studio at velocity-inspection.test.cjs line 38 (.vx-go, 12 s) and multiplayer at velocity-room.test.cjs line 74 (speed >5, 30 s). Multiple browsers were running simultaneously. Do not infer a cause from load alone. The identical commands passed H. WebKit still returned three columns instead of six. I contact, motion, all 1,440 handling rows, boost, Quay, preview, PWA, diagnostics, lint and type checks passed. One timing out does not excuse another.

Supplementary check using copies of the untouched test scripts pointed at the staged TEST distribution. H steering and race passed. The extra Quay run did not get Retry after suppressing only vx-quay-frame.js. That script normally exercises the standard pack. TEST loads vx-vela.js without needing the fallback. Verify a real dual-pack outage separately and preserve the original result. No change to either game or test assertions. Changed this report, ledger and the eight handover documents.

Next action: Complete J, finish staged cross-checks, repeat failures separately, verify timings after browser activity stops and preserve the final ledger.

Verified parent 9eb13fb4b4f080e6e59ae176494e258219c0cd38.

## 07-P14

H40 is on hold. Nine of 16 required groups passed, five failed and two are blocked. No complete passing run.

### Final H40 rider checks

[Regression runs](07P-regression.json) · [separate staged and isolated checks](07P-rechecks.json) · [desktop comparison](07P-perf40.json) · [motion](07P-after.csv) · [media](07P-media40.json) · [inert reconstruction](candidate-07P.json).

| Group | Result | Observation |
|---|---|---|
| P1 | PASS | Evaluated skin road depth across 17 scenarios and 8,570 ticks fell from 256.015 to 6.362 mm. No global lift. |
| P2 | PASS | 0 to 30 local digit rotations with independent opposition, flexion and lever coverage. |
| P3 | PASS | Mounted palm p95 5.55 and 6.50 mm. Worst intrusion into grip 5.69 mm and lever 5.94 mm. Fixed levers, current low-detail gloves and a sampled proxy surface limit the claim. |
| P4 | FAIL | Planted drift improved from 120.84 to 5.52 mm and lift elbow minimum from H32's 14.38° to 44.94° or more. Remaining intersections, torso twist, high step and stiff gait fail visual acceptance. |
| P5 | PASS | Matching 972-frame comparison at both speeds, supporting close-ups and overlay checks. This is an evidence check only. |
| P6 | PASS | Single matched 60 s sample per arm plus separate replay timing. Hardware phones unavailable. |
| R01 | BLOCKED | Payload checks pass. Three re-exports require the actual A study studies/A/Vela.blend, SHA-256 f8f463b9b09940268c2dfcae58bb76430d0c2168e9eb2250121eab8e7f1b3270 and Blender 4.3.2. |
| R02–04 | PASS | Asset selection, fallback, suspension, race controls and cameras. |
| R05 | FAIL | Registered TEST preview and standard Quay succeeded. Extra staged TEST Quay failed H/I/J when only the stock frame was suppressed. Lance remains available so the standard script's expected Retry never appeared. Actual dual outage passed separately. Retain the discrepancy for explicit review. |
| R06 | FAIL | Studio start timeout I. H, J and isolated repeat passed. |
| R07 | PASS | Version, offline and file-layout bridge checks. |
| R08 | FAIL | Room timeout I. H, J and isolated repeat passed. Each H/I/J handling run had 1,440 cases, zero steering-only falls, 720 positive and 720 negative boost cases. All six returns passed. |
| R09 | FAIL | Voice H, intro I, WebKit home resize H/I/J. Voice and WebKit failures reproduced on the unchanged baseline. No changes to unrelated games or test expectations. |
| R10 | BLOCKED | Public TEST and Android publication withheld by the zero-failure rule. Independent reconstruction passed. |

H 21/23, I 19/23, J 22/23 command results. These are components of the 16 groups, of which 14 executed and none were untested. Additional staged handling, race and room passed all three. H40 reconstructed at e158c46 and all three H40 motion runs matched the original H40 sizes, digits, overlap and contact-checks files byte for byte. The owner asked to keep activity focused on Moto Apex. No further unrelated suite runs in this closeout. The older 02-R failures and blocks remain separate.

Chrome on M5, 1792×1007, five seconds warm then 3,600 frames in each 60 s run, 60.002 FPS both. Frame interval p95 16.8 → 16.7 ms, physics p95 0.2 → 0.2 ms, submit p95 1.7 → 2.2 ms, 132 → 131 calls, 378128 → 378144 triangles, p95 heap 60631829 → 67771190 bytes. Wrapped pose mean 4.67 → 10.02 µs and contact pair 0.108 → 0.136 µs. One run cannot establish a performance trend. The compare.cjs --lance-only entry failed duration parsing in measure.cjs before launching. As for baseline, load compare.cjs up to its run function and invoke trial("V",60) with just the output directory argument, then run node tools/bike-audit/vela/cost.cjs OUT independently. The timings exclude screenshots and the new style study.

The owner supplied references for a high-detail glossy sport bike, warm garage, sunlit grid, cockpit, night reflections and convincing animation. Treat these as visual targets for a separate original local rendering study. They are stills, not motion measurements or licensed model sources. Preserve the playable Lance and continue to hold subsequent phases. Changed this report, ledgers, timing record and eight handover documents only.

Next action: Recover the approved editable Lance source for R01 and resolve the remaining posture and regression checks before any release. Review the requested look separately.

Verified parent 055557a438bff361cfcc20d435b6dc1affa183d5.

## 07-P15

Offline Lance visual study ready for owner review. The H40 rider gate remains closed at 9 passed, 5 failed and 2 blocked.

The owner requested comparable bike detail, clarity and motion to the supplied stills. Created an optional QA scene around the original Lance with three locations, five paints, six cameras and separate scripted motion. Rebuild with `node docs/aaa-motorcycle/qa/phase-07/study/restore.cjs ../Lance-Studio` in a verified full checkout. Details in the study README and evidence.json next to that helper. The local study does not replace the actual race or the H40 comparison. No claims of reference parity.

Chrome 159 offline passed both desktop and touch-emulated checks. Confirmed 3840 × 2160 drawing buffer and dimensions for all six stills. Decoded 690 frames at 1920 × 1080, 30 fps, 23 s of scripted playback. Full resolution artifacts remain local. No physical device pass. Rider materials, gait and intersections, crowd and track fidelity, approved Blender source and prerequisites remain open. No race code, site or Android release. Preserved the 07-P14 ledger and all historical failures. Changed eight handover documents, asset credits, this report and the self-contained study sources, verification and rebuild instructions only.

Next action: Review the offline study. Recover the exact approved source and address open rider and regression failures before any TEST delivery.

Verified parent 66ea5043c64d0badd4112d5b409ea83472e30d15.

## 07-P16

Owner requested resolving the failed and blocked checks and integrating the 3D study bikes into the actual Moto Apex game on TEST.

Scope extended by the owner to the actual game on TEST. Retain 07-O Lance and the 07-P14 baseline and ledger, 16 mandatory groups, the 07-P release conditions, other games, saves, signing and production. Integrate the study bike on the existing game route with steering, moving chain, real wheel speed, suspension, rider controls and cockpit. No scripted driving in the game. Preserve standard and TEST fallback paths. Exercise real staged game, studio and Quay, measure contacts, historical regressions and performance. Check required source recovery independently. Treat missing assets as blockers. Owner has not accepted any other phase.

Clean 0621155d1503381e3a18829acc21537da87e823c matched origin/test, `node docs/aaa-motorcycle/qa/verify.mjs --remote` succeeded, V3 manifest and 89 files matched. Seven diagnostic tests passed. Work based on disposable matching test clone. Before integration, R05 extra outage check blocks a fallback which is not needed in a successful TEST load. Preserve stock negative controls and exercise the actual two-pack outage. The previous failed checks remain in the P14 and P15 reports. Changed eight memory records and this QA log only.

Next action: Connect the study detailing to the live rig, cockpit and race state in an isolated copy and verify the failures before promotion.

Verified parent 0621155d1503381e3a18829acc21537da87e823c.

## 07-P17

Integrated the locked Lance with Moto Apex in an isolated candidate. Owner authorized a marked TEST-only preview with disclosed open cases after gameplay checks and the single shared WebKit container fix.

The owner retains the full acceptance gate and authorized a temporary Blender 4.3.2 run. These are additional instructions after the [repair brief](../../phases/phase-07-P.md). No production or phase approval. [Reconstruction](race-07P.json) carries a patch against the parent. Join patch lines with LF and add a final LF, then use git apply --check and git apply in a disposable clean copy of that revision. Verify every SHA-256. The earlier H40 study input is unchanged. This checkpoint updates the eight memory records, this QA log and the reconstruction only.

Candidate changes web/index.html, web/arcade.css and tests/web/velocity-quay.test.cjs. Installs H40 glove and ground work plus G lift and heel corrections. Reuses existing original study materials, bay, moving links, rotor details, cockpit and two independent mirror feeds. Race distance, braking, view, player paint, gear controls and pause remain with the real game. The TEST grid uses a shared reduced Lance with separate skeletons. Quay shares the new finishes and moving details. Single underlying bike with six extra finishes. No additional model claims. Existing stock fallback retained.

Preliminary node tools/build-site.mjs web local-lance OUT/stage web 3419be2a9dcf, node tools/bike-audit/vela/ride.test.cjs OUT/stage and MOTO_QUAY_DIR=OUT/stage/test node tests/web/velocity-quay.test.cjs passed on the first integration. Subsequent edits include G recovery, clearer preview framing and two paint banks to correct portrait overflow. Recheck the final hash. WebKit froze desktop breakpoints when two inline-size containers nested on the shared home. Removing just the unused outer declaration restored 3 / 6 / 3 columns in isolation. Original Quay failure blocked the unused fallback. Test both one-pack outages, a combined outage and Retry.

R01 still lacks the approved A source. The official temporary Blender 4.3.2 run rebuilt 1,570 objects. Three audits each passed 21 checks. Three fresh exports matched one another. The reconstructed pack hash 9359cdf6a9e1a219a54cadbacdc4e33d667fe46d75797840e9e11a09701b6861 differs from approved 3dd5ddbf056507eb2d9a4c00c373431eabcea90cfcbbf0d4c1b20a3f67839f52. Eleven batches differ with 2.041 mm peak sampled surface difference. Keep approved bytes. External evidence archive Lance-R01-regenerated.zip SHA-256 2a9422fdf8ef58883b1d9ec94b07f9d5e4c2fc9fb26cf3675fbb77d11c1c8c3f. P4 still shows an exaggerated remount and intersections. Retain all historical failures.

Next action: Run the registered suites, verify the final moving game and review pending evidence before publishing the authorized preview only.

Verified parent 3419be2a9dcfb26ff79bf3994feedb25ea488e20.

## 07-P18

Owner-authorized TEST visual preview of Lance in Moto Apex with rider corrections and six new finishes. Playback verified locally. Production, acceptance and Phase 08 remain on hold.

Scope follows the additional owner authorization at 07-P17. The locked model remains unchanged. Only the TEST build selects Lance, with a marked preview, matching grid, workshop, rolling tyres, moving roller chain, auxiliary lighting, paired mirrors and cockpit. The ordinary channel retains its original model. Keep the approved one-line home CSS repair. The eight memory records, this report, license log, [rider metrics](07P-road-rider.json), [matched frames](07P-road-media.json), web/index.html, web/arcade.css and tests/web/velocity-{browser,quay}.test.cjs are included.

Final web/index.html SHA-256 14a2c3568f78c93887fb16e925b5c808e6c1c95b3b8a1357494ae14bfdca1d44. The capture candidate 51ab24503b12a727e7567c5e5804980b1eeb46aeb93ac38fd9bb9c4058cab1db differs only in the final CSS for compact menus. Paired 972-frame capture and five decodes succeeded. Recheck the final code. Local Chrome, Apple M5. The final staged build passed extended MOTO_QUAY_DIR=OUT/stage/test node tests/web/velocity-quay.test.cjs, MOTO_RACE_DIR=OUT/stage/test node tests/web/velocity-browser.test.cjs and node tools/bike-audit/vela/ride.test.cjs OUT/stage, including both sets of six finishes, startup, tuning, AI, replay, frozen links, four views, independent mirror feeds, braking, dual outage, offline, laps, podium and retry. All menu controls fit at eight viewport sizes from 320 to 1440 CSS pixels after correcting grid track sizing.

Local gate status pending the full runs. P1 improved 256.015 to 6.362 mm, P2 improved 0 to 30 active finger joints. P3 worst grip entry increased from 5.691 in H40 to 9.009 mm during right approach, inside the 10 mm check. P4 still fails visual posture and intersections. P5 footage is evidence only. R01 source remains blocked. Prior regressions retained. Deep lean can crop one hand and some projected AI names overlap. No real phone or native 4K claim. No source substitutions or independent bike design claims. Production before deployment 7be03b749a71b583e05019fb57f2e7beb0f2406a, root SHA-256 3711e5e6562e31d392b692b72f3b24379079bdb854e433ac62178098e69985a7.

Next action: Check public TEST release SHA, asset hash, active race, offline, deployment and Android CI. Finish the regression and timing ledgers. Recover from a fresh clone.

Verified parent 0423b25c54e9c771b9d1c4b3e1b4bc45ed9bc9fc.

## 07-P19

Verified the deployed Lance TEST preview and Android CI at 7a9e7a05b224b0f4b99fb70000ee5a0e002b5228. No production change. Acceptance remains open.

[Public verification log](07P-public.json) includes local staged controls and the separate public Chrome sessions. Site https://gameweplay.com/test/#velocity-x. Select Lance beside the original six paint choices, then Citron. Use the camera control twice for the live cockpit. Chrome on macOS with an Apple M5, 390×844 touch emulation and 1440×900 desktop. No physical phone claim. The updated menu fits eight staged sizes. [Website workflow](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52839762257) and [Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52839762293) passed.

Verified public HTML, service worker, CSS and motorcycle pack by comparing downloaded bytes with tools/build-site.mjs output for the release SHA. Production root fingerprint and live SHA match the values recorded at P18. A fresh full-history test clone had zero divergence, verified the new checkpoint via node docs/aaa-motorcycle/qa/verify.mjs --remote, matched the four changed sources and bike bytes and passed all seven diagnostic unit tests. Public node tools/bike-audit/vela/ride.test.cjs --test RELEASE and MOTO_EXPECT_SHA=RELEASE node tests/web/velocity-inspection.test.cjs --test passed. Real offline reload, both camera taps, brake, portrait Quay, orbit, mount, saved build and exit verified. Replayed the original handling and four-player browser checks from a local staging tree with the four served files substituted. 1,440 cases, zero falls, 720 boost requests and 720 controls. Four-player completion succeeded in the local fake transport, not a real online room.

Preliminary regressions retained. Shared WebKit now passes the home grid and stops on a trailing newline in the unrelated Play label. Parallel failures include a missing animation sample, an audio release assertion and a room recovery timeout. No unrelated game or test alterations. First public film acquired out-of-order frame timestamps under contention. Encoding rejected it. Repeat in isolation. Independent still checks for desktop and touch succeeded. No production or phase approval. Eight memory records, this log and public evidence only. The TEST service worker should retain P18 while later docs commits advance origin/test.

Next action: Finish the three post-layout regression cycles, isolated timing, room repeats and replacement public recording. Keep R01, P4 and R09 open.

Verified parent 7a9e7a05b224b0f4b99fb70000ee5a0e002b5228.

## 07-P20

Lance is playable on TEST at 7a9e7a0. Twelve of sixteen groups passed. P4, R08 and R09 failed, R01 remains blocked. No phase acceptance.

The owner-authorized visual preview is available at [Moto Apex TEST](https://gameweplay.com/test/#velocity-x). The playable commit is [7a9e7a05](https://github.com/shararajat1823-tech/MobileApp_FreeGame/commit/7a9e7a05b224b0f4b99fb70000ee5a0e002b5228). Later QA commits do not replace the TEST build. Existing production and unmodified motorcycle source bytes were verified independently. [Deployment and staged checks](07P-public.json) · [regression commands and error tails](07P-road-runs.json) · [rider comparison](07P-road-rider.json) · [matched captures](07P-road-media.json) · [timing](07P-road-perf.json) · [public movie and room repeats](07P-road-recheck.json).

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

Next action: Review the TEST preview with the owner. Recover the exact original A source or agree on a separately approved replacement. Resolve posture, multiplayer timing and shared regression findings before claiming full verification.

Verified parent 8fdc0c8363c8b4e859d88380e179b481a0b89bd7.


## 07-P21

Searched all 2,306 blobs reachable through the fetched repository references for the exact SHA-256 of the original editable study A and the owner’s review ZIP. Neither digest matched. Mounted project file storage contained no matching source. The GitHub releases contained two APKs. R01 remains pending.

Run `python3 tools/bike-audit/vela/verify-source.py <file>` on the recovered source or review archive. The verifier streams the raw file or a single `studies/A/Vela.blend` member, including ZIPs with an enclosing directory, and compares the source digest against `f8f463b9b09940268c2dfcae58bb76430d0c2168e9eb2250121eab8e7f1b3270`. A raw test file and an archived copy produced the same digest. A ZIP containing two candidate sources and an unrelated file both failed verification as expected.

The last complete ledger still records 3 failed, 12 passed and 1 pending. The rider, private-room and shared-browser corrections require subsequent retests.


## 07-P22

The [candidate patch](07P22-repairs.patch) applies to TEST revision `3726899cd8503188eeb04a5ae22af70950d594d5`. Its SHA-256 is `448bed615a3be13dbd9469267831b00acb8f21812769ee397d7d595d9205118d`. Reproduce in a clean disposable checkout with `git apply --check`, then `git apply` using that patch. The packed Lance bike still has SHA-256 `3dd5ddbf056507eb2d9a4c00c373431eabcea90cfcbbf0d4c1b20a3f67839f52`.

- **P4.** Measured the moving rider against the actual bike meshes, including a stationary rider supporting the bike with one boot. Three preceding candidate cycles each passed all 8,570 ticks, 30 moving digits, six recoveries, palm and road limits and the 90-pose offline handlebar check. Three deep-lean samples still had six right-calf–swingarm triangle intersections each. A separate geometry sweep found none of those intersections at a 40 mm inward boot adjustment. The checkpoint incorporates that adjustment and a lower crossing boot. Full repeats are pending.
- **R08.** Reproduced dropped or delayed race state in a real four-window Chromium session using the local Firebase fixture. The host-generated start was queued behind repeated voice roster writes. Later trials still timed out at grid startup under CPU rendering. The patch preserves the first drive received during construction, waits for the start to reach the service, limits superseded snapshots, and reattaches recovered riders independently of camera culling. The local transport batches ordered operations and retains individual results.
- **R09.** The original voice release failure reproduced. Two subsequent direct and backup voice tests passed. One measured run recorded 0.0021–0.0344 residual against 0.3708–0.4262 spoken energy for the six listeners. The full Linux WebKit gameplay run passed Arrow Escape through the final board. Memory Match then exposed a separate stopped audio source whose ended event was lost on immediate disconnect. The isolated mute sequence passed after moving disconnect to the ended event. The chess entrance now retains each landing through the last arrival. Shared Chromium also experienced a slow navigation timeout in an earlier concurrent trial.
- **Full suite attempts.** A superseded candidate ran 12 of the 23 registered commands before the Quay process was stopped. Six passed and six failed. The failed commands were file rig, offline, public-layout preview, shared Chrome, PWA and studio. The file rig subsequently passed all 90 poses in three cycles with a peak joint residual under 0.001 mm. The remaining failures require new runs. The candidate uses the existing assisted controls for the historical Skyline motion fixtures and the subsequently approved working launch boost at 3 m/s.
- **R01.** The source search and verification command remain recorded in [07-P21](#07-p21).

The last complete Phase 7 ledger is 3 failed, 12 passed and 1 pending. This checkpoint publishes documentation and a recovery patch only.

## 07-P23

Fourteen of the sixteen Phase 7 groups have passed. R09 shared gameplay remains failed. R01 editable source recovery remains pending. The [local test measurements](07P23-checks.json) identify the playable bytes and each recorded cycle. The candidate is recoverable from the 07-P22 patch. The following verdicts cover P4 and R08.

- **P4 passed.** Each of the three consecutive local runs completed 17 scenarios and 8,570 ticks, six recoveries, 30 moving finger joints and 90 offline steering, lean, tuck and brake combinations. The peak ground depth was 6.363 mm or less. The worst per-scenario p95 palm distance was under 6.50 mm. The new posture check compares actual suit and rigid bike triangles at seated, planted, deep-lean and mounting samples. It rejects the previous candidate's right calf striking the swingarm. Each final run passed all 34 seated and four mounting samples. Two camera angles across 97 timestamps showed the running footfalls, braced lift, lower leg crossing and return to the seat. The contact sheets and raw captures are retained outside Git.
- **R08 passed.** The original four-window room test finished three consecutive cycles in full Chromium 145 with a Mesa software renderer. Each covered four live participants, input, host and client recovery, rejoin, drop, finish, rematch and exit. Three handling cycles each exercised all ten circuits, twelve setups and 1,440 steering cases, including 720 boost requests, with zero falls.
- **R09 remains failed.** The broader suite passed the voice, offline launch, mounted rig and staged preview checks during this checkpoint. A full Linux WebKit gameplay run reached Arrow Escape but its audio assertion timed out. Record subsequent retests separately.
- **R01 remains pending.** A further GitHub search found neither the archive nor the Blender file in issues or pull requests. All 341 retained Actions artifacts carry one of the two Android APK artifact names. See [07-P21](#07-p21) for the verified source digest and import command.

Reproduce the rider results by running motion.cjs with full --articulated, contact.test.cjs, overlap.cjs and posture.test.cjs on a new external output directory, then file.test.cjs in a fresh subdirectory. For multiplayer and handling use tests/web/velocity-room.test.cjs and tests/web/velocity-handling.test.cjs. Preserve the 07-P22 trial record and the original 07-P20 counts as history.

## 07-P24

The normal TEST source tree contains the rider, private-room and shared-game repairs. The staged index has SHA-256 bd57e1d922a0180e3118e571d9818e99b4c9d7c46343e7b2d707b27378a58a49. No production or website workflow is requested by this partial checkpoint.

A full Chromium run verified the existing player asset, fallback, versioned cache, live circuit acceleration, cameras, brake, offline reload, Quay rider selection and acceleration. An earlier software-rendered Quay run advanced 11 frames in over 24 seconds while the intro clock still read zero. Auto graphics now selects the existing compact Quay settings on a software renderer, and slow paints on this path catch up in bounded 120 Hz steps. The original offline file and Android bridge fixture passed. The build, lint, types, diagnostic unit and shared web unit commands also passed.

Two outstanding shared checks were reproduced in Linux browsers. One direct voice listener accumulated 0.0376 additional inbound RTP energy after sending 0.3681 during speech. A WebKit run that reached Memory Match failed waiting for its win dialog. Three isolated legacy-save wins then completed. Later WebKit checks also exposed the running mock clock advancing during UI waits. The previous candidate's full run was superseded after twelve recorded commands, with eight passing and four failing (staged Quay acceleration, classic-scrollbar width, PWA Quay startup and the studio-to-race start). These failures and all wider verification remain open for the shared repair cycle. The P4 and R08 three-cycle results and pending source are recorded in [07-P23](#07-p23).

Sixteen groups, fourteen passed, one failed (R09) and one pending (R01).
