# S07 Vela • offline source review 05

30 December 2026 · Owner-authorized sequence exception · 07-E · REVIEW PENDING

## Delivery boundary

The [registered Phase 07 checklist](../../super-master-v3/phases/phase-07.md) remains unchanged. The owner authorized an offline model before acceptance of 06. Preserve 00-R1, the existing Three.js architecture and [02-R](../phase-02/CLOSURE.md). Leave 03–06 deferred and 08 untouched. This checkpoint does not authorize deployment, integration or acceptance.

- **Geometry and camera views — delivered locally.** Review.html opens the five orthographic views, two three-quarter views, three mechanical details, neutral clay, triangulated control wire, four matched comparisons, and the 120-frame turntable. Hero is native 3840 × 2160 Cycles CPU with 30 overlapping crops and 48 px render margins, assembled without scaling. Other stills are 960 × 540. H.264 orbit is 768 × 432 at 24 fps for five seconds, 3° per frame. No audio. A different production device may render differently.
- **Original asset — delivered locally.** S07-Vela.blend is the editable source, Study.blend is a first form, Dimensions.png is the pre-refinement drawing. Use Blender 4.3.2 portable Windows x64, the Python scripts in [vela](../../../../tools/bike-audit/vela/vela.py) and the supplied HANDOVER.md. Asset ID VELA-01. [Provenance and rights](../../ASSET_LICENSE_MANIFEST.md). Provisional name, colour and proportions. Distribution review pending.
- **Recovery — source on GitHub, binaries local.** Base 5b04060 includes the intervening 2048 work. 07-A b48ac0d defines [datums, thresholds and check IDs](DESIGN.md), 07-B c77e245 is the early form generator, 07-C 1fda9a0 introduced geometric checks, 07-D fc19e00 is the revised generator, inspection and render code. The separate full-history clone recovered 07-D, all 89 registered file digests and 75 original assignments. No approved remote binary location was supplied. Exact binary recovery needs the owner's ZIP. The generator preserves design intent and dimensions. Binary hashes may differ on regeneration.
- **Measurements — verified against the saved source.** See [results](results.json) and the package's evidence/measurements.csv, evidence/05volume.json, evidence/rest.json and pass1.json through pass3.json. Units are metres in the file, millimetres here. Each pass includes an object inventory, hierarchy and transforms for 20 empty reference objects, including root and ground-axis reference. All 1,588 motorcycle objects are evaluated as meshes with 19 local materials. Studio excluded. The unmodified base has 113,972 vertices, 93,621 polygons and 222,564 triangles. Evaluated totals are 480,828 vertices, 467,657 polygons and 956,276 triangles. Intentional density below the 2–10 million proposal preserves editable control surfaces and leaves final production detailing for its own phases.
- **Gate results — source only.** G01–G21 and V01–V04 passed three consecutive times using fresh Blender processes. 25 unique checks, 25 executed, 25 passed, zero failed, blocked or untested. V01 is an inspection of fixed rendered files. V03 adds triangle comparisons. The repeats validate the same media hashes and rerun measurement, clearance and decode checks. They are not three separate human opinions. No owner approval yet.

## Dimensions and inspection

| Feature | Proposal | Actual |
| --- | --- | --- |
| Wheelbase, rake, trail and perpendicular offset | 1445, 24°, 100, 31.480 | 1445.0002, 24.0000°, 99.9997, 31.4802 |
| Front and rear radii / widths | 302 and 329 / 120 and 200 | All within 0.00002 |
| Saddle / peg top | 830 / 386 | 829.653 / 386.0003 both |
| Seat-to-grip run, lateral and rise | 635, ±302, 43 | Within 0.001 of each target |
| Ground clearance | ≥135 | 141.634 at right blade |
| Length × width × height | 2076 ±5 × ≤760 × 1150 ±80 | 2076.000 × 754.734 × 1153.996 |

Ground error ≤0.00012 mm. The smoothed saddle sits 0.347 mm below its datum. The swept screen adds 3.996 mm over proposed height. Width is 5.266 mm inside the bound. Largest measured interaction offset 2.756 mm at the recessed display (limit 4). The wheel-centre deviation was below 0.00024 mm. Every evaluated motorcycle component passed paired edges, signed volume, degenerate and duplicate tests. Seams between separate components remain editable. Bonded joints and mounts intentionally meet or overlap.

No detected intrusion into the 5 mm expanded tyre envelope at 182 front samples (steering ±18°, fork stroke 0–65 mm) and 12 rear samples (0–55 mm axle rise). Nearest sampled *vertex* clearances to conservative cylinders were 39.234 and 8.280 mm. The separate triangle checks certify only the 5 mm sampled condition. 07-E extends the preflight rotor comparison to 0–360° at 30° intervals on each axle and limits rear arm tests to components on that carrier. No flagged contacts in the explicit front, bar, rear, rotor, port and dashboard groups. These are discrete surface comparisons. Continuous solid collision, loaded chain motion, hose flex, spring kinematics, rotor finishing, cable termination and small hardware remain unverified or unfinished. Owner to inspect screen, intake, knee area, chain and exhaust transitions. Secondary crops retain the edge of the studio floor. Small moving details can soften at movie resolution.

## Failures retained and remaining gates

- The early source had cropped views, seat bleed, datum, bevel, linkage and interference issues. Corrected the brace, chain layout, mounts, caliper gaps, neutral transform record, framing and test import. An overly conservative plane bound could not prove 2,296 front and 384 rear face samples. Retested using expanded 128-sided cylinders against actual triangles including the correct steering transform, retaining all limits. The first secondary render exhausted denoiser memory. The retry reused that log path. The observed error is in the package's attempts.md.
- Visual review of revision 04 caught the exhaust cutting through the painted blade and an irregular screen cap. Revision 05 rebuilt that return, introduced a recessed blade and socket and added a port check. All delivered views were rerendered. Read evidence/history, attempts.md, review.json and the matched stills in the ZIP.
- **Project and runtime gates remain open.** 02-R counted 1,507 mandatory units, 1,503 executed, 1,501 passed, two failed (SAVE-01 and original byte reproduction), one blocked (missing original archive), three untested (installed offline WebView, bridge and process restart). Three browser pairs passed then. Zero complete project passes. No fresh gameplay, on-device or runtime regression result claimed. No changes to app, web, tests, signing, CI, production or registered specifications. Last application [Android CI run](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52700509877) was successful. Checkpoint CI skipped to avoid publishing a build.
- **Next action.** Owner review of the local asset and decision on approved binary retention. Earlier acceptance gates, on-device work, authorization for gameplay fixes, original archive, rights review and integration evidence are still required. No Phase 08 work.

Record check during packaging initially rejected a directory link. Pointed it to the source file and reran the unchanged verifier. This documentation issue is separate from the source suite.
