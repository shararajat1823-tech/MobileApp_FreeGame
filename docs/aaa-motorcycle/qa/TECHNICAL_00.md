# Phase 00 · Technical findings

28 December 2026 · [Exact task](../phases/phase-00.md) · [Run evidence and capture index](EVIDENCE_00.md) · [Decoded mesh data](phase-00/mesh.json)

All line numbers refer to the [audited game source](https://github.com/shararajat1823-tech/MobileApp_FreeGame/blob/678a8eb85a7c16bbbd6f4b3fb8182333e2f25d15/web/index.html) at `678a8eb`. The project already ships an interactive 3D racing game with real imported geometry, a skinned rider and procedural motion. The largest close-up problems are visible even in the neutral inspector. Race lighting and faster frame rates cannot correct the contact errors.

## 1 · Repository and runtime

**Verified scope.** The tree at the baseline contains 349 tracked paths, including 185 under `app/`, 86 under `web/`, 23 under `tests/`, eight under `tools/` and five workflows. Review covered repository layout, manifests, instructions and memory, delivery, relevant app code, assets, tests and the motorcycle runtime. The count includes unrelated games and binary resources. No claim of line-by-line review of unrelated games. No standalone Xcode project, native iOS game, Unity/Unreal project, Capacitor shell, editable Blender/FBX or loose source GLBs were identified in this tree.

`package.json` supplies development lint and type-check tooling for shared web code. There is no npm game engine build step. The shipped dependency is `web/three-160.min.js`. The actual renderer reported THREE.REVISION 160 and WebGL 2 via ANGLE Metal. `web/vx-quay-loaders.js` supplies the glTF loader and Meshopt decoder. Model data is packed into local JavaScript. No separate rigid-body middleware was found in the race path. The networked mode and optional Quay route deserve separate regression tests. Quay is a different scene, not an indicator of what all ten race circuits render.

```text
Website route #velocity-x                 Android VelocityDescriptor
        |                                             |
        |                                 Compose / WebGameScreen
        +-----------------------> web/index.html <----+
                                     |
             lazy scripts + image decode -> cached vxFleet templates
                                     |
  keys / touch / gamepad ----> vxRace and session <---- saves / room
  rival route and pass logic ------> |                       |
                              120 Hz tick <---------- network state
                                     |
              drive, suspension, contacts, recovery, gates
                                     |
        racer values -> rig / IK / wheels / detached rider / cameras
               |                    |
          HUD, audio, replay    Three.js scene, optional passes -> canvas
```

| Source in `web/index.html` | Responsibilities and maintenance implications |
| --- | --- |
| 11778–11865 | `vxPacks`, `vxDecoders`, `vxLoad` and cloning. Decode base64, combine frame and drive GLB, unpack gzipped suit with `DecompressionStream` and build the environment. Validate rig and material names. Cache templates across tracks. A replacement with different pivots or labels needs a tested adapter. |
| 11884–12174, 12193 onward | Paint and emblem shader hooks, wheel groups and rider skeleton. Historical TEST inspector exposes side, hand, peg, fork, mount and skeleton views. Review it separately from race camera output. |
| 12544–12615, 12785–12966 | Twelve tune choices, ten track definitions, `gameweplay.velocity.v1` saves, controller, procedural Web Audio and race initialization. Preserve state keys, existing controls and accessibility options. |
| 12967–14200 | HDR environment, lighting and passes, road, props, weather and shadow proxies. Geometry, visual detail and quality policy are interleaved in one closure. |
| 14202–14512, 14765–15386 | Vehicle presentation, garage lights, replay, menu/HUD, session and multiplayer. Recording or replay must cover rider state as well as vehicle position. |
| 15425–15682 | Bot anticipation, speed planning, passing and boost feed the same vehicle logic. Player input, drivetrain, grip, wall and pair contact are custom JavaScript. |
| 15688–16039 | Detached bodies, approach path, return gait, lift, mount, handoff and crash camera. Timed state changes influence both the transforms and visible messaging. |
| 16040–16335 | Tick, HUD, resize, fixed-step accumulator, animation, rendering and disposal. Frame delta limited to 0.1 s. Simulation advances in 1/120 s steps while visual blending also uses frame time. Replays and network corrections require separate ownership tests. |
| 16336 onward | Optional `vxQuay` loads its own district and theme assets. Keep its working packs and path independent. |

Input, simulation state and render state share mutable racer objects. Animations can read fresh values directly and the HUD has an existing source of truth. The integration risk is changing one use of a joint, transform or time step without updating replay, garage, AI and multiplayer. Any later extraction should first lock these behaviors with replayable inputs. In the bike frame X is lateral (positive to the rider's left for limb targets), Y is up and +Z points to the front axle. Racing uses station `s` along the circuit and lateral `x`, metres, seconds, radians and speed in m/s. Inspect the road frame when comparing a rendering coordinate with a joint target.

## 2 · Asset ledger

[Original file hashes, dimensions, credits and materials](../../bike-racing/qa/phase-01/assets.json) were regenerated and compared byte for byte. The eight embedded models are two bike variants, one rider and five district buildings. None includes an authored animation clip. [Live loader probe](phase-00/mesh-probe.cjs) counts GPU position entries and indexed faces in the three racing assets. These counts precede runtime attachment of extra lights, accessories and effects. UV seams can duplicate vertices.

| Model and packed file under `web/` | GLB bytes after unpacking | Vertices | Triangles | Meshes / materials | Images |
| --- | ---: | ---: | ---: | --- | --- |
| Player · `vx-quay-frame.js` + `vx-quay-drive.js` | 2,215,896 | 186,202 | 245,754 | 31 / 18 | 10 at 512² |
| Grid · `velocity-glb.js` | 656,400 | 52,971 | 69,799 | 31 / 18 | 10 at 512² |
| Rider · `vx-quay-suit.js` | 1,683,056 | 12,474 | 21,039 | 1 / 1 | 3 at 1024² |

The player plus rider totals 266,793 triangles, matching the visible inspection count. One player and three grid copies with four riders total 539,307 potential triangles before visibility, props or additional passes. This explains why the whole-scene counters vary with camera. The lower-cost grid is useful evidence of a second mesh budget. It does not demonstrate distance-based LOD switching or a distinct bike for every tune. `vx-quay-district.js` contains five models with 2,923 / 2,792 / 7,329 / 5,805 / 25,612 triangles. The main run requested 12 game-specific resources totalling 8,045,756 bytes of file content, excluding HTML, browser overhead, compression in transit and temporary decoded buffers. No production bandwidth forecast follows from this sum.

## 3 · Human model and deformation

**Construction.** The credited Peter_D racer is one indexed skinned surface (`Object_7`) with one physical material, base color, normal and packed surface input. Helmet, boots, gloves, collar and suit read as parts of the same asset. Numbering, panels and color regions are added in bind-space shader logic at 11952–12003. No authored face controls, morph targets or separate animation actions were found. A dark closed visor hides the face. The evidence cannot establish detailed anatomy beneath the visor. An exposed podium face would require a separately validated head, eyes, expressions, hair and likeness clearance.

**Scale and proportions.** `vxRider` applies 0.38 scale. The measured helmeted bind envelope is 0.998 × 1.803 × 0.337 m, including outstretched parts. Left-to-right shoulder and hip joint spans are 0.308 and 0.222 m. Upper arm, forearm, thigh and shin segment lengths on the left are 0.272, 0.252, 0.449 and 0.427 m. These are pivot distances. They do not establish external shoulder breadth, a complete body scan or anthropometric accuracy. The side view shows a very narrow waist, abrupt inward torso bend, prominent helmet and an almost level forearm. Some silhouette comes from the folded pose. Compare neutral and tucked views before altering body proportions.

**Topology and weighting.** 10,548 unique exact positions. Of 33,458 indexed edges, 3,799 occur once. Joining coincident positions for analysis leaves 53 single-use edges of 31,585 and zero with more than two uses. Much of the initial count is consistent with split vertices. Inspect seams and disconnected shells in source before inferring holes or welding anything. The vertex counts with one, two, three or four positive weights are 5,926 / 2,484 / 2,275 / 1,789. No invalid active bone index or negative weight was found. Maximum sum error was about 4.47×10⁻⁸. Valid sums alone cannot ensure a good elbow crease.

The 54 entries run from `_rootJoint` and `Bip001_01` to pelvis, spine, spine1, spine2, neck and head. The clavicles branch from neck into upper arm, forearm, hand and five three-link digits per side. Thighs branch from the first spine into calf, foot and toe. This parentage matters for retargeting. The root and both Finger41 entries have no positive vertex weights. A joint can still transform a weighted child. The [full parent and weight table](phase-00/mesh.json) includes every bone. No dedicated forearm twist chain, facial rig or cloth simulation was identified.

**Measured deformation.** The probe evaluates skinned world positions with the shipped renderer after each procedural pose. It compares 32,998 indexed edges with bind length at least 2 mm. A ratio below 0.7 or above 1.3 is a diagnostic flag, not a biomechanical acceptance threshold. Hotspots use the dominant weight of one endpoint. See the versioned [Three r160 vertex calculation](https://github.com/mrdoob/three.js/blob/r160/src/objects/SkinnedMesh.js) and [quaternion comparison](https://github.com/mrdoob/three.js/blob/r160/src/math/Quaternion.js).

| Programmed pose | Upright | Tuck | +0.85 rad | −0.85 rad | Brake | Half mount L | Half mount R |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Edges changing over 30% | 2,597 | 3,030 | 2,930 | 2,885 | 2,521 | 2,958 | 2,920 |
| Digit joints rotated locally over 0.0001 rad from bind | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

Tuck p1/p99 length ratios were 0.537 and 1.995. Inspect upper spine, calves, thighs and upper arms first. Articulation legitimately stretches some fabric and compresses folds. The measurement locates where to review the mesh. It cannot alone diagnose bad weights. The hands view shows an open fan of fingers over both levers and a sharp inner elbow. The probe initially required normalization of both quaternions to avoid false tiny rotations from floating point drift. With normalization, **all 30 digit joints keep their local pose** across the samples. Fingers move in world space with the wrist. They do not curl around the throttle.

**Contact mechanism.** At 12013–12062 a two-link solve follows trunk transforms. Wrists target (±0.307, 1.148, 0.260) m and ankle pivots (±0.255, 0.480, −0.327) m. All four end errors round to zero at 10⁻⁵ m in the five riding tests. The result establishes pivot reach. Hand pitch, finger mesh clearance, palm pressure, animated lever travel, sole pressure and moving bar contact need their own tests. A toe joint exists on each side. The sampled riding logic largely pitches the boot as a unit. At the static bank fixture, the lower knee joint centre remains roughly 0.247 m above the nominal plane with the other around 0.851 m. The slider is a surface some distance from that joint. No measured, load-bearing knee contact was demonstrated.

**Why motion reads as mechanical.** Hardcoded poles, a fixed hand orientation, minimal pelvis shift, correlated torso angles and static finger curl constrain the silhouette. The suit has no corrective shapes for a compressed elbow or seat fold. All grid riders use the same proportions. During recovery the pose follows timing and endpoint paths, so grip, foot support and the changing weight of the bike can look disconnected even when a stage completes. The calibration order should be seat and bar fit, palm and sole surfaces, weights and joint limits, then action-specific captured or hand-keyed motion. An increase in polygon count alone leaves these causes intact.

## 4 · Motorcycle model and controls

The player model measures approximately 0.900 m wide, 1.319 m tall and 2.113 m long in the runtime survey. The adapted bike has modeled engine cases, fasteners, exposed frame tubes, exhaust routing, a sculpted tank, stepped seat, tail, rear drive, spokes, brake discs, forks and controls. This is a naked street-bike silhouette. The sport-bike reference calls for different packaging, fairing layers, integrated cooling apertures and a matching riding triangle. The existing twelve selectable tunes reuse a common base.

| Area | Verified implementation | Visible consequence or test to run |
| --- | --- | --- |
| Engine, frame, tank and fairing | `Body_Alloy` 56,971 triangles, `Body_Onyx` 49,873, `Body_Graphite` 31,378, `Body_Cast` 21,078. These labels batch materials across physical parts. `Body_Paint` 3,868 triangles and 1,958 position entries, with programmed emblem and stripe mask. | The engine reads clearly in profile. Large red surfaces have broad, smooth highlights. No independent motor subassembly motion was identified. Triangle totals per material do not identify an engine or tank in isolation. |
| Rubber, rims and discs | `Front_Grip` 8,866 triangles and `Rear_Grip` 8,800. Front and rear prefixes are reparented to two hubs at 11891. Front radius 0.3066 m, rear 0.315 m, Z offsets ±0.7462 m, wheelbase 1.4924 m. | The inspection profile resolves tread, spokes and a perforated rotor. Travel spins the hubs separately at 16216. Lock stops front travel and slip affects rear travel. No dynamic contact-patch deformation or separate hydraulic actuation was identified. Verify rotating versus stationary parts at the caliper with a slow-turn close-up. |
| Fork, shock and swingarm | `Suspension_Fork` 1,426, `Suspension_Ti` 64, `Suspension_Alloy` 1,429 and `Body_Shock` 656 triangles. Remaining bike nodes are under the sprung group. Front hub yaw at 14243, body height and pitch at 14252–53. | The chassis visibly pitches, but the rig lacks a complete steering stem with linked bars and telescoping sliders, rear linkage and articulated swingarm. No individual shock compression pivot was located. |
| Hand and foot controls | Grips, reservoirs, lever shapes, pegs and pedals are visible. The skeleton solves toward fixed targets. The shift signal gives the left boot a short pitch change. | The throttle and brake fingers stay open. No coupled bar, lever, throttle tube, clutch and foot-control travel was found in the rig. Replacing the tank or bars would invalidate the current programmed targets. |
| Chain, final drive and exhaust | Profile shows links, rear sprocket, collector and exhaust. `powerUnit` has a reduction and ratio. Jet shader and lights animate with boost. | No closed chain path advancing around two timed sprockets or changing tension with suspension was identified. The exhaust effect responds to boost while the underlying pipe remains rigid. |
| Surface specification | Player meshes with a UV attribute account for 66,798 triangles (27.2%), grid 8,768 (12.6%). Several large metal batches have no image maps. Paint uses standard material, normal, AO, roughness and metalness inputs with shader tint. | UV presence measures potential map coverage by triangle count, not area or texel density. A larger texture alone cannot add seams, anisotropic machining, weld detail, layered paint, drilled hardware or sensible roughness variation to an unmapped part. |

A replacement brief should name each rotating and non-rotating assembly, axle, steering shaft, fork axis, seat, left/right grip centreline and circumference, peg, control pivot, chain run and collision envelope in metres. Verify full left and right steering, fork stroke, hub speed and rider size together. Preserve a low-cost grid variant with matching anchors.

## 5 · Riding, physics and impact evidence

### Driving and rider reactions

`drive` integrates around the course rather than simulating every rigid link in world space. The aggregate mass is 198 + 77 = 275 kg. It includes speed-dependent drag, drafting, rolling loss, gearing, tire demand, filtered lateral response, lean and track limits. `gripCoefficient` is 1.46 dry, 1.12 wet and 1.18 winter before adjustments. The friction budget limits acceleration or braking with lateral demand. ABS, lock, rear slip and load are scalar approximations. There is no independent pair of tire contact-patch force curves, steering geometry solution, measured tire telemetry or chassis roll inertia validation.

| Audit case | What happened | Boundary |
| --- | --- | --- |
| Acceleration and posture | In 270 isolated drive ticks (2.25 s), station 12 m from rest reached 27.605 m/s over 30.008 m. U sampled 17.70–56.19 m/s and tuck 0.251–0.926. | Engine response, torso fold and pitch are present. This is an input fixture with a game tune, not a measured production bike acceleration figure. |
| Braking, load, suspension | From 56 m/s at station 12 the brake fixture ended at 17.689 m/s over 80.741 m. Two damped scalar springs use longitudinal acceleration, 0.56 m centre height, 1.492 m wheelbase and synthetic ripple. U front offset −54.2 to +13.9 mm and rear −40.5 to +6.0 mm. | These are simulation offsets, not measured slider lengths. Pitch and heave animate a common assembly. There is no solved rider push against the tank. |
| Transmission and head | Six forward ratios, thresholds around 12,600 and 7,900 RPM, 87 ms cut, audio and foot pitch. U used gears 1–4. Head orientation combines tuck, roll and look. Look signal spanned −0.995 to +0.989. | No proof of fifth/sixth shifts in that run. A look parameter does not measure a stable gaze point. No action-specific hand choreography. |
| Both corner directions | U roll −0.9855 to +0.9970 rad. Isolated slalom peak 0.6664 rad. Alternating steer at the tight bend from 56 m/s gave 0.9928 rad and assistance 0.99997. The pelvis moves 22 mm per radian of pose input, spine twists and the inner knee pole moves outward. | Lean and anticipation respond. Modest lateral seat movement, fixed hand attitude and limited pelvis rotation produce a rigid profile. There is no sensor for knee slider clearance or contact. |
| Assisted turns and boost | No falls in the four isolated fixtures, U, W or the steering matrix. Assisted traction reduces power and can add brake. Impacts can still eject. Optional Pro and AI errors enable sustained grip-loss paths. Boost uses an 8 m/s threshold, 81 m/s cap, 0.16/0.13 s rise/decay, 2.8 capacity and 1.35 s lockout. | Preserve the default steering safeguard, cooldown, grip limits and actual impact response. The keyboard smoke and lockout suite passed. Steering fixtures cannot guarantee every possible track or collision outcome. |

### Separation, ragdoll and return

**Verified behavior.** Wall contact clamps the lane and checks lateral and forward speed. Pair resolution considers relative motion. A hard impact separates the bike and rider. Different kind, side, severity, drag and initial velocities affect the outcome. `releaseBody` and `bodyStep` steer torso pitch and bank toward targets including a possible fast front tumble. Four chains integrate elbow/knee and end points with damping, gravity, five constraint passes and ground limits, then drive skeletal IK. This is a reduced procedural ragdoll. The constraints do not protect the full skinned volume or model all anatomical joints, self-collision and rider/bike interpenetration.

**Reproduction.** Initial positions and velocities are seeded after the start. The existing contact logic triggers the fall. Left/right frontal fixtures place the player at 54 m, 43 m/s behind a rival at 55.9 m, 14 m/s and ±0.1 m lateral offset. Rear swaps the fast and slow vehicles. Wall fixtures use station 37, lateral ±7.349 m, 10 m/s forward and ±3.6 m/s sideways. Lateral sets both to 24 m/s with opposing 4 m/s side motion. See [recorded inputs and frame events](phase-00/runs.json). Six sequences reached racer control again, including the involved AI. Test cases deliberately construct impacts. They provide no crash incidence estimate.

For `impact-left`, sampled simulation times were 0.225 s separation, 1.092 impact, 1.192 slide, 2.625 kneel, 2.925 stand, 3.558 run, 8.258 gripping, 8.458 lifting, 9.392 mounting, 10.758 restarting and 10.858 racing. First wall-right walking sample was 2.292 s. Front and mirrored front timings were identical at this sampling rate. The rider shrinks substantially on screen as the camera accommodates the stopped bike and the distant body. The player can follow the broad action but loses a useful view of landing and the first rise.

**FAIL · surface integrity.** `tools/bike-audit/contacts.cjs` checks all 12,474 skinned positions against the road strip triangles at 30 samples/s and raycasts the worst vertex against the full asphalt mesh to within 0.00001 m. No missing ribbon samples were reported for these trials. Depths below are worst vertical differences in millimetres. More negative values represent deeper penetration. These three numerical tests are a subset of the six visual scenarios.

| Fixture | Fall/slide | Rise | Return | Lift | Mount |
| --- | ---: | ---: | ---: | ---: | ---: |
| Front left | −253.9 | −178.3 | −10.1 | −5.5 | −2.0 |
| Wall right | −172.6 | −188.6 | −9.0 | −5.5 | −2.1 |
| Wall left | −174.1 | −190.7 | −9.0 | −5.5 | −1.4 |

At 1.358 s the worst front-left vertex was 8798, dominated by `Bip001_L_Calf_050`. The rise minimum was on a left toe. The numeric result is stronger evidence than the distant chase view. Check segment radii, ground frame and the blend from constrained endpoints into the first get-up pose. Increasing the rider root height globally would also lift otherwise supported feet.

**Return motion.** A path leads to a point beside the stopped bike. The gait derives steps from distance, switches to running beyond 3 m and uses periods of about 0.232 s running and 0.29 s walking per step. Swing arcs, foot heading and support-foot travel compensation are present. Kneeling, rising, locating and alignment are scheduled transitions. Lift uses two repositioning steps and a timed bike pose over 1.42 s. Mount lasts 1.48 s. One boot loads the peg and the other follows a high curve over the tail. The side view at 0.74 s shows an extended arm and raised rear leg. Restart fires at 92%, then first gear, 1.36 s grace and a rejoin ramp take over. Grid and garage also expose mount motion.

The surface probe measures vertical clearance only. Stance-foot horizontal drift, palm grip forces, obstacle clearance over the tail and pose continuity at handoff remain unverified. The bike can follow the lift timer without confirmed grip contact. Natural motion needs weight-bearing key poses, heel/toe transitions, contact events, adjustable anchors for both sides and end-effector tests during the transitions.

## 6 · Graphics and environment

- **PBR and exposure.** Standard/physical materials, a 512×256 unpacked half-float environment, directional and hemisphere lighting and ACES filmic tone mapping at exposure 1.04 are present. Environment application is conditional on WebGL 2 and float render target support. The rider's glossy helmet, printed suit and black visor share a small atlas. A broad specular region on the red tank obscures material variation. Validate neutral gray, backlight and rain before changing overall exposure.
- **Contact and shadow.** Inspector and showroom enable PCF soft shadows, with a 1024 or 2048 showroom map. Main track shadows include a projected analytic road mask using simplified wheel, chassis and rider shapes at 14071 onward. This is inexpensive but cannot match every silhouette and every separated limb. Evaluate beneath tires and the fallen rider in an unfiltered side view.
- **Reflection and ambient shading.** Wet tracks and the garage use projected reflections with filtered targets and selected content. Cockpit has a separate rear view. Packed AO and optional screen-depth occlusion support contact. The rain image shows a bright blue-white streak and repeated reflected arrows. The image is legible at speed but wetness looks broad across the lane. Check reflections at road edges and across elevation changes before adding another pass.
- **Road and scenery.** Generated 2048² or 1024² road color is combined with 1536² normal and packed AO/roughness/metalness maps. The painted paths, curbs, rumble markings, barriers and tire marks supply speed cues. Forest and horizon sources are 1774×887. Repeated vegetation cards, barrier intervals, distant mountain imagery, instanced structures and spectator effects reduce cost. Repetitions are obvious on the straight. Close foreground vegetation, road repairs, local drainage, elevation details, parallax and bespoke landmarks would improve scale. Additional Quay sky and bank maps belong to its separate themes.
- **Weather and cameras.** Track indices 0, 4, 5 and 9 select wet/night, with 7 also night. Rain lines, lamps, reflection and changed grip distinguish them. No verified continuously evolving storm or depth of standing water. Menu orbit, grid, chase, cockpit, crash, replay and finish views exist. The crash shot needs a framing rule that keeps the rider legible throughout separation without losing the bike location.
- **Post-processing and resolution.** A depth-based neighbourhood pass provides soft focus, peripheral speed blur, occlusion, glow, vignette and saturation. `postFX` requires tier above 1, fine pointer and WebGL 2. The larger than 4.2 megapixel path excludes the film pass. `vxDensity` caps preset pixels and DPR. Sustained slow frames can reduce quality to 0.77 and restore it in stages. The measured U buffer stayed at 3840×2160. That result covers the existing scene with film off. No 4K hero textures, full-effect 4K performance or mobile 4K claim.
- **GPU limits.** Reported texture and renderbuffer maxima were 16,384 per axis, maximum samples 8, vertex uniform vectors 1,024, anisotropy 16 with 8 selected. [Capabilities](phase-00/mesh.json) include texture compression extensions. A supported format says nothing about the actual residency of current decoded images. The loader is built around packed images and GLB. No active basis transcoding path was identified in this race. Validate extension fallbacks, texture color spaces, warm-up, shader variants and double-buffered memory on each device.

## 7 · Mobile integration and delivery

**Website.** `web/index.html` is shared with the app. `web/sw.js:87` names the lazy game assets. A new pack must work on a cold site, after cache replacement and offline where supported. `tools/build-site.mjs` stamps the service worker release and prepares the isolated TEST pages. `.github/workflows/test-site.yml` watches `web/**` on test and delegates to `pages.yml`. The monitored release and matching hashes are recorded in [TEST evidence](EVIDENCE_00.md). This audit changed only project records and QA files. No deployment was requested or initiated.

**Android.** `app/src/main/java/com/miniplay/app/games/velocity/VelocityDescriptor.kt` hands the existing game ID to `core/web/WebGameScreen.kt` in the same package tree. Compose hosts a WebView with JavaScript and the app bridge. Around lines 80–134 it opens `file:///android_asset/web/index.html#<slug>` and restricts external resource requests. A new CDN-only model path would fail offline. `app/build.gradle.kts:23–28,137–194` sets min SDK 24, compile/target 35 and copies a named list of files. Keep `com.miniplay.app`, save keys, TEST suffix, result bridge and the signing identity. Never duplicate game logic in Kotlin.

`.github/workflows/android.yml` runs on pushes, including documentation pushes, with JDK 17, Gradle debug assembly, unit tests and conditional TEST packaging. This can produce an automated TEST APK even when the game is unchanged. That path does not establish Play release readiness. `pwa-validation.yml` is separately path-filtered. `deploy-live.yml` is outside this task. No production action. Local Android build and signing were not run.

**iOS.** No native Xcode project, app entitlements, iOS packaging workflow or measured WKWebView path was found. Browser delivery alone leaves packaging, lifecycle, offline asset resolution, safe areas, sound interruption, bridge security, store compliance, signing and TestFlight validation open. Developer tooling on this host reported Command Line Tools without full Xcode. Java discovery failed and no usable local Android toolchain, attached test phone, Blender, Unity or Unreal editor was established. These are environment limitations, not a determination that no organization-owned tool or device exists.

**Shared regression checks.** ESLint 9.39.1 and TypeScript 5.9.3 ran the commands specified in `package.json` with existing external executables. Both exited zero. `node --test tests/web/{arcade.test.cjs,pwa-contract.test.js,firebase-peer.test.mjs,voice-codec.test.mjs}` passed 19/19. Their scope is shared logic. See [the browser suites](EVIDENCE_00.md) for game behavior. No change to dependencies or CI.
