# Moto Apex · Phase 01 baseline

**Audit implemented · PASS for baseline collection · 28 December 2026.** The existing game launched locally and on [TEST](https://gameweplay.com/test/#velocity-x). The visual and motion targets remain open. A front impact put part of the left calf **25.4 cm below the asphalt**. The same test suite passes the current checks for returning to the bike. Both outcomes matter for future changes.

The first audit commit `b640745` added measurement tools and evidence. A follow-up adds [interactive inspection on TEST](https://gameweplay.com/test/?inspect=1#velocity-x) to review those same assets. See the [inspection checks](inspection.md). The measurements and line references below describe the baseline before that viewer. The ordinary race, assets, saves, Android, CI and production remain unchanged. The owner will supply Phase 02 separately. Appendix A and the detailed later phases were unavailable.

## Source and delivery

The measured source was `7d3e8a562317e3c0627d18b91107c1300b05000f` in `shararajat1823-tech/MobileApp_FreeGame`. The existing checkout was already on `test`. After fetching, HEAD, FETCH_HEAD and origin/test agreed, with 0 ahead and 0 behind. No tracked edits existed. The owner authorized continuing with two untracked images under `imgs/` and `web/serve.cjs` preserved. No switch, merge or additional branch.

- [Test website](../../../../.github/workflows/test-site.yml) dispatches [Pages](../../../../.github/workflows/pages.yml) for pushes touching `web/**`. Pages stages two checkouts. The [staging script](../../../../tools/build-site.mjs) rewrites TEST links, disables analytics, sets noindex, adds the badge and stamps the scoped worker. The observed [TEST worker](https://gameweplay.com/test/sw.js) reported `test-7d3e8a562317e3c0627d18b91107c1300b05000f-7be03b7`. The suffix identifies the live builder revision. The [dispatch](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52216778593) succeeded. The URL, badge, worker, main game source and 12 loaded race files were checked independently of workflow status.
- [Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52216778618) succeeded on that source, including assemble, certificate verification, unit tests and TEST release. It runs on any push. The web dispatch does not run for a documentation and tooling only push. This audit does not claim a deployment of its own commit.
- [VelocityDescriptor](../../../../app/src/main/java/com/miniplay/app/games/velocity/VelocityDescriptor.kt#L29) calls [WebGameScreen](../../../../app/src/main/java/com/miniplay/app/core/web/WebGameScreen.kt#L124) with `velocity-x`. [copyWebGames](../../../../app/build.gradle.kts#L124) bundles the page, scripts and images for file URLs. Future assets must work there and through the [service worker](../../../../web/sw.js#L87). Keep the bridge, channels, storage keys and signing material unchanged. Current workflows and CLAUDE.md supersede the older native-only instructions in RUNNING.md.
- Future authorized rollback uses `git revert <isolated-commit>` on test after reviewing the diff. No history rewrite. Retain the baseline and restore compatible asset revisions together if needed.

## What is running

Line numbers refer to [web/index.html at the measured SHA](https://github.com/shararajat1823-tech/MobileApp_FreeGame/blob/7d3e8a562317e3c0627d18b91107c1300b05000f/web/index.html). The main catalogue tile is game 13 at line 3188. The landing page links to `#velocity-x`. The optional `?quay=1#velocity-x` route at 12119/15969 has a separate renderer and district. The measurements below describe the main game unless marked Quay.

```mermaid
flowchart TD
  Entry[velocityX and vxSession] --> Load[vxPacks and vxLoad]
  Load --> Fleet[Cached GLBs, HDR probe and maps]
  Fleet --> Rig[vxClone, vxRig and vxRider per competitor]
  Controls[Keyboard, touch and vxController] --> Drive
  Planner[pilot and speed limits] --> Drive
  Room[Room host and guest snapshots] --> Frame
  Frame[requestAnimationFrame, dt capped at 100 ms] --> Tick[120 Hz tick and advancePack]
  Tick --> Drive[drive, traction, boost and suspension]
  Drive --> Contacts[Barrier and pair contacts]
  Contacts --> Recovery[fall, bodyStep and downed]
  Recovery --> Tick
  Tick --> Session[Sector gates, standings and finish]
  Tick --> Tape[20 Hz local snapshots]
  Session --> Stats[Local progress and appResult]
  Session --> HUD[HUD, timing and map]
  Tick --> Audio[Web Audio and spectator sample]
  Frame --> Pose[Pose, wheel travel, IK and crash camera]
  Rig --> Pose
  Tape --> Pose
  Pose --> Render[Three.js studio or world and optional passes]
```

| Area | Lines | Behavior and constraints |
| --- | --- | --- |
| Startup | 11704–11800, 12118–12230 | Lazy Three.js r160, bundled GLTFLoader and Meshopt, base64 GLBs, gzip suit, half-float HDR probe and WebPs. Eight decoded tasks. Intro waits at least 780 ms when enabled. Save key `gameweplay.velocity.v1`, Quay finish key retained. |
| Inputs | 12231–47, 14378–88, 14786–14821 | A/D or arrows steer, W/up accelerates, S/down/Space brakes, Shift boosts, C switches view, Escape pauses. Pointer capture supports holds. Standard controllers use stick or D-pad, triggers or face buttons, boost, pause and view edges. Blur and hidden page pause locally. |
| Circuit and physics | 12727–57, 15014–15320, 15673–15700, 15777–91 | Closed Catmull–Rom path, 2,400 arc divisions, 1,200 road stations. Positive s moves forward, positive x moves right. Speed is m/s, angles radians, time seconds, modeled mass 198 + 77 kg. Fixed 1/120 s updates, up to 12 ticks per callback. A long stall loses simulated time. Residual time projects position and wheel travel. |
| Racing and contact | 14937–15013, 15045–15162, 15250–15320 | AI plans from bends, braking limits, passes and nearby hazards, then uses the same drive loop. Room host simulates, guests predict and smooth. Assisted grip intervenes before overload. Pro or AI slip can trigger other falls. Barriers at ±7.35 m and pair thresholds use road coordinates. No general rigid-body solver or swept mesh collision. |
| Animation | 11818–12102, 13833–13909, 15323–15672, 15827–75 | GLB +Z forward, Y up, rotated π about Y into racing −Z. Wheelbase 1.4924 m. Front/rear radii 0.3066/0.315 m. Rider scale 0.38. Hip target at y 0.96, z −0.255 in sprung coordinates. Signed lean, gaze, tuck, shift, spring travel and two-link IK. After release, separate chassis and rider motion, guided torso rotation, constrained limbs, path, lift and leg swing. |
| Renderer | 12418–25, 12590–12698, 13718–74, 14089–14149, 15743–76 | WebGLRenderer, ACES, sRGB canvas art, linear data maps, HDR when supported. Studio uses PCF soft shadows. Racing uses projected capsules and patches. Optional rear view, wet/garage reflections, film pass on eligible fine-pointer displays up to 4.2 MP. Adaptive linear scale 0.77–1.0, capped pixel budgets. |
| Finish and lifecycle | 12248–12417, 13975–14088, 14400–14509, 15673–15742, 15941–64 | Procedural engine, shifts, slip and impacts plus crowd sample. HUD reads race state. Three gates per lap. Podium and results, local replay up to 7,200 samples, restart clears tape. Rebuild reuses renderer. Exit disconnects observers, audio and graphics resources. Loaded fleet templates persist. |

## Art inventory and deficiencies

[Asset inventory](assets.json) records shipped file sizes and SHA-256, decoded GLB hashes, embedded authors, source URLs, licenses, glTF-Transform versions, texture slots, dimensions, joint names and primitive totals. [Credits](../../../../web/vx-quay-credits.txt) give attribution and modifications. These are repository records. Original contracts, source scenes, independent license review and rights for additional artwork were unavailable. No new assets or dependencies were acquired.

| Asset | Geometry and materials | Deficit |
| --- | --- | --- |
| V4 Street · frame + drive | 245,754 triangles, 31 rigid meshes, 18 materials, ten 512² maps. Approximate bounds 0.900 × 1.319 × 2.113 m. | Fits the proposed showroom triangle range. Used at full detail throughout player racing, over twice the proposed LOD0 upper bound. Four materials have image maps. Paint has normal and packed ORM, no base-color texture or clearcoat extension. Large uninterrupted highlights and hard panel transitions are clear in the tank close-up. |
| AI grid | 69,799 triangles, same 31 groups, 18 materials and map sizes. [Generator](../../../../tools/vx-model.cjs) simplifies one source. | One lower mesh shared across rivals, no multi-distance chain. Twelve tune slots and six finishes use the same motorcycle and right-side exhaust. |
| Rider | One 21,039-triangle skinned mesh, 12,474 vertex entries, 54 joints including root and 30 finger joints, three 1024² textures, one material. Four independent skeletons on grid. | Below proposed rider geometry and map ranges. No embedded clips in any GLB. Wrist targets at 11983–87 do not curl fingers around the levers. The hand close-up shows open fingers, soft glove detail and a uniformly dark visor. Profiles and suit variations share anatomy. |
| Skyline GP | Generated 2048² road on this desktop, two 1536² asphalt data maps, 512 × 256 probe, 1774 × 887 forest and horizon atlases. | Lines 12700–18 mirror the horizon, 12758–12843 build the repeating road, 12917–13679 instance boxes, vegetation and primitive spectators. Repeating trees, identical crowd silhouettes, intensely colored lamp patches and simplified shadows are visible in chase and corner views. Ten layouts share families. No authored 4K asphalt set on this route. |
| Quay only | Five static tower assets with 2,923, 2,792, 7,329, 5,805 and 25,612 triangles respectively. The second also has one line. Separate asphalt, barrier, sky and weather packs. | Do not count these towers or weather packs as main-track detail. No tower rigs or clips. |
| Audio | Synthesized Web Audio and `vx-stands.js`, labeled original spectator recording. | No recorded multi-load motorcycle library found. The captured frame sequences are silent. |

The model metadata for Jamie Hamel-Smith, Peter_D and the five building authors identifies CC BY 4.0. Preserve attribution, license link and changes for adapted distribution. The credits identify Poly Haven maps and probes as CC0. The forest is identified as generated art. Prior project notes describe the panorama as in-house. Three.js and loader license notices are bundled. No tracked editable Blender/FBX scenes, independent GLB files, KTX2 sets or authored motion sources were found.

**Required intake before visual sign-off.** Obtain or author an original unbranded superbike with editable metre-scale source, UVs, 4K primary base color/normal/ORM and clearcoat where appropriate, 2K secondary maps, mobile variants and the specified LOD chain. Supply glTF 2.0 GLB with named axles, fork, swingarm, bars, levers, grips, pegs, seat, tank and exhaust sockets. Supply a compatible helmeted rider with 60–100 deform bones, articulated fingers and toes, independent visor, documented rest pose and calibrated contacts. Provide retargetable left/right reach, walk, run, ground rise, lift, remount and racing clips as GLB or editable FBX/Blender source with root motion, timing and contact markers. Retain the directive's targets. Require documented modification, retargeting, public repository distribution, offline PWA and Android embedding rights and attribution before import. Check one hero combination in the existing decoder and the same diagnostic views first. No purchase is authorized.

## Measured baseline

macOS 26.6 (25G72), arm64 Apple M5, eight GPU cores, 16 GiB RAM, 2560 × 1664 Retina panel. Headless Chrome 159.0.8154.113, ANGLE Metal Apple M5, WebGL 2, Three.js revision 160, Playwright 1.62.1, Node 24.24.0. Fresh context, DPR 1, Auto, dry daylight Skyline GP, V4 Street, Sport, automatic throttle, Assisted, chase view, three AI riders. The local fixture fulfills requests from disk and blocks third parties and service workers. Its cold start excludes internet transfer and installed-cache behavior.

| Measurement | Desktop | Touch emulation on the Mac |
| --- | ---: | ---: |
| Viewport / drawing buffer | 1280 × 720 / 1792 × 1007 | 844 × 390 / 1181 × 546 |
| Tier / film / scale | 2 / on / 1.00 | 1 / off / 1.00 |
| Navigation to first studio draw submission | 1060.6 ms | 1054.0 ms |
| Warm sample after 5 s of racing | 3,600 callbacks in 60 s | 3,600 callbacks in 60 s |
| Mean / median FPS | 60.00 / 59.88 | 60.00 / 59.88 |
| Median / p95 / p99 interval | 16.7 / 16.7 / 16.8 ms | 16.7 / 16.7 / 16.8 ms |
| Fixed tick block median / p95 | 0.1 / 0.2 ms | 0.1 / 0.2 ms |
| CPU render submission median / p95 | 1.1 / 1.6 ms | 1.6 / 2.5 ms |
| Sampled GPU median / p95 | 5.682 / 8.297 ms | 3.901 / 6.208 ms |
| Draw calls median / p95 / maximum | 92 / 133 / 188 | 94 / 134 / 191 |
| Submitted triangles median / maximum | 444,124 / 647,800 | 444,152 / 647,978 |
| Geometries / textures in renderer info | 122 / 59 | 121 / 57 |
| Peak reported JS heap | 65.54 MiB | 89.94 MiB |

Frame intervals are browser callback intervals. These do not certify physical display delivery. CPU figures cover the fixed loop and renderer calls separately. The [r160 counters](https://github.com/mrdoob/three.js/blob/r160/src/renderers/webgl/WebGLInfo.js) reset once per callback for totals across passes. [WebGL 2 timer queries](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/) sample one render interval every 30 frames when available. Heap includes the test logger. The initial scene contained 274 Mesh objects, four SkinnedMesh objects, 216 bones and 28 sprites. Direct material texture sources plus background and environment total an estimated 134.94 MiB using RGBA8 or RGBA16F and a 4/3 mip multiplier. This excludes shader-only bindings, GPU compression or allocation overhead, render targets, driver storage and CPU copies. GPU residency was not measured. The 12 requested race resources totaled 8,045,756 file bytes before transport compression.

**Ten-minute desktop stress run.** 36,001 callbacks, mean 60.00 FPS, p99 interval 16.8 ms, GPU p95 11.316 ms, peak reported JS heap 67.39 MiB. The buffer stayed at 1792 × 1007. Three races finished in 156.667, 156.658 and 156.658 simulation seconds, each with nine gates and zero player falls. A fourth reached six gates. Geometry and texture counters rose from 122/59 to 132/68 at the first podium and then stayed there. No growth across those retries was visible in those two counters. This does not exclude other leaks. The stress run shared the machine with independent capture jobs. Only the two shorter samples were isolated.

**Ultra sample.** The unmodified local and TEST pages both reported a 3840 × 2160 WebGL drawing buffer in the showroom and during acceleration at a headless 3840 × 2160 viewport. The real display is smaller. This verifies two sampling points only. The film pass has a 4.2 MP cutoff. Adaptive resolution can still drop. The UI does not expose the active scale. No sustained 4K rate or physical-phone result is claimed.

## Motion, contacts and repeatability

Station s and lateral offset x use metres. Scenario velocities v and dx use m/s. Use fresh storage. Environment seed 5309, aggregate noise 7981, reset seeds 3275, 3316, 3357, 3398. The track measures 1897.9265 m. The assessment does not assume deterministic rendering or audio across devices.

- **H1–H4** run 270 calls to the production drive function at 120 Hz. Start at s 12, x 0. Straight from rest reached 27.60 m/s. A 28 m/s slalom reversing every 45 ticks reached 1.273 m maximum offset. The same reversal at 56 m/s starting 7 m before the highest absolute sampled curvature (s 847.7405) peaked at 2.985 m offset and 0.993 rad lean. Full braking from 56 m/s ended at 17.69 m/s after 80.74 m of travel. No falls. The independent existing suite ran 1,440 cases over ten tracks, twelve setups, three speeds, both directions and boost on/off. Peak slip proxy 0.3084, roll rate 3.4 rad/s, zero falls. These cases do not prove all inputs safe.
- **Race** uses the scripted steering demand and boost criteria in [capture.cjs](../../../../tools/bike-audit/capture.cjs). The launch sequence covers the mount, grid, acceleration, boost, chase and turn. The middle laps use the actual tick loop in 20-tick batches. Continuous finish capture resumes within 95 m of the line. Nine gates, 156.375 s and first place. The two clips do not constitute an uninterrupted three-lap video. The result clock stops while the finish camera continues.
- **C1–C6** start with 520 fixed ticks after a fresh start. Inject only the listed incoming positions and velocities. The production collision solver initiates the falls. Each clip includes the starting frame and continues through at least one second after all affected riders rejoin. Recovery visibility is camera-dependent. Player and AI telemetry is present even outside the view.

| Capture ID | Player (s, x, v, dx) | Rival (s, x, v, dx) | Contact | Player active again, race seconds |
| --- | --- | --- | --- | ---: |
| C1 impact-left | 54, 0, 43, 0 | 55.9, 0.1, 14, 0 | front / rear | 10.858 |
| C2 impact-right | 54, 0, 43, 0 | 55.9, −0.1, 14, 0 | front / rear | 10.858 |
| C3 wall-right | 37, 7.349, 10, 3.6 | — | side | 6.658 |
| C4 wall-left | 37, −7.349, 10, −3.6 | — | side | 6.658 |
| C5 rear | 55.9, 0.1, 14, 0 | 54, 0, 43, 0 | rear / front | 7.025 |
| C6 lateral | 54, −0.4, 24, 4 | 54.6, 0.4, 24, −4 | side / side | 7.258 |

**Contact fidelity fails.** The states advance through separation, settling, rise, return, lift, mount and restart. Yet the calf disappears partly under the road. [contacts.cjs](../../../../tools/bike-audit/contacts.cjs) samples every player vertex using the [r160 skinning transform](https://github.com/mrdoob/three.js/blob/r160/src/objects/SkinnedMesh.js) at 30 Hz, interpolates road height on the actual triangles, then independently raycasts the deepest point against the entire road. All tested vertices projected onto the surface. Both methods agreed within 0.01 mm. The labels are the strongest skin weights, not anatomical diagnoses.

| Case | Worst signed vertical clearance | Race time / zero-based frame | Frames deeper than 5 cm |
| --- | ---: | --- | ---: |
| C1 left calf, sliding | −253.94 mm | 1.358 s / 37 | 47 of 321 |
| C3 left toe, ground recovery | −188.55 mm | 1.325 s / 36 | 32 of 195 |
| C4 right toe, ground recovery | −190.70 mm | 1.325 s / 36 | 33 of 195 |

The most severe observed errors occur before walking. Peak penetration during the C1 run was 10.1 mm and during C3 walking was 9.0 mm. The camera pulls far away during separation and the elbows remain sharply bent on return. Inference from lines 15323–94, 15499–15568 and 12048–12100: fixed pelvis height, a prescribed torso pitch and approximate limb constraints leave the final skinned surface unconstrained. Measure contacts again after rig calibration, including hand closure, boot sole travel, slope and side changes. Treat the 5 cm count as a diagnostic statistic only.

## Acceptance and next dependency decisions

| Phase 01 criterion | Implementation | Status | Evidence |
| --- | --- | --- | --- |
| Correct checkout, deployment mapping, preservation | Implemented | PASS | Matching fetched SHA, worker and TEST badge. Owner-approved untracked files excluded. |
| Test and build baseline | Implemented | PASS | 37 Node checks, seven browser suites, scoped lint and typecheck, isolated staging, existing Android CI. |
| Actual launch, smoke and repeatable captures | Implemented | PASS | Local and TEST real-clock menu, Shift boost, pause, Ultra. Same race code, assets and all 2,376 recorded state rows in controlled runs. |
| Architecture, models and deficit inventory | Implemented | PASS | Source trace, GLB inspection, diagnostic orthographic views, contact probe. |
| Timing and reproducible scenarios | Implemented | PASS | Two 60 s samples, ten-minute stress trace, H1–H4, C1–C6 and 1,440 steering cases. |
| Later visual and motion goals | Partial | FAIL | Unclosed hands, repeated scenery, shared rig, ground penetration. No Gate V or M sign-off. |
| Local Android build | Not started | BLOCKED | No installed JDK or Android SDK toolchain detected. Remote CI evidence above. |
| Physical Android, iOS, gamepad, battery and network | Not started | UNTESTED | Touch and controller emulation, local room transport only. |

The last three rows document product gaps and platform coverage outside the audit gate. No benchmark establishes visual approval. Keep the current renderer for the first comparison. Isolate resolution, capability fallback, resource lifetime and pass timing around the existing renderer before evaluating another engine. Keep the 120 Hz race clock, room authority and stable save/result bridge. Separate render-only pose interpolation from scoring and physics. Record tick IDs and structured events for one rider and one circuit before scaling variants. No engine, dependency or target change is approved or implemented here.

See [reproduction instructions](reproduce.md) and [measurement summary](measurements.json).
