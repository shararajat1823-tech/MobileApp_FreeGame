# Moto Apex on TEST

## Opening and garage

**TEST only.** Open [Moto Apex](https://gameweplay.com/test/#velocity-x). The catalogue also accepts searches for “bike”, “motorcycle” and “Velocity X”. Bookmarks, saved progress and online rooms keep the original identifiers. LIVE needs separate owner approval.

For the full opening, tap the game tile in the [TEST catalogue](https://gameweplay.com/test/). With sound and cinematics enabled, the starter plays as the rev counter sweeps, followed by two revs during a 3D reveal. If a bookmark opens without a user gesture, **Tap for sound** enables audio and replays the reveal. Reduced motion keeps the camera still during the reveal.

Drag the motorcycle to rotate it, choose one of six finishes, or open Garage to tune a build and choose a separate suit colour. Start Race uses the displayed circuit. Tap its name to choose another circuit. Quick Race → Quay Circuit still offers five conditions.

Use RIDE 5, MotoGP, Asphalt Legends Unite and Real Racing 3 as visual quality benchmarks. Use original or properly licensed assets and keep proprietary art and branding out of the game.

- Require authored glTF or GLB motorcycle geometry with mechanical detail and an anatomically proportioned skinned rider. Preserve the rig and use skeletal blending and inverse kinematics. Connect acceleration, suspension, rider movement, camera motion and wheel rotation to the simulation.
- Use albedo, normal, ambient occlusion, roughness and metallic maps, optimized 2K or 4K surface sources and device-specific texture sizing. Use HDR environment lighting, contact shadows, occlusion and cinematic tone mapping.
- Require textured asphalt with surface wear, detailed terrain, vegetation, architecture and a purpose-built racing interface. Reject primitive bikes or riders, box buildings, flat roads, artificial or repetitive scenery, generic panels, excessive glow and placeholder art. If assets or a renderer are missing, report the issue and offer a retry.
- Record the running build, compare it with the supplied racing references and inspect geometry, materials, light and shadow, environment, rider motion, camera, HUD, frame stability and mobile performance. Functional tests alone cannot pass the visual gate.

## Shared motorcycle and Quay Circuit

The [credits file](../web/vx-quay-credits.txt) lists authors, licenses, source URLs and adaptations. The on-demand JavaScript packs carry binary data for the offline Android WebView. The frame and drive strings concatenate to one Meshopt-compressed GLB. The suit is a gzipped GLB with its bind skeleton. The district contains five consecutive GLBs. The vendored loader bundles Three.js r160's GLTFLoader, RGBELoader and Meshopt decoder under MIT licenses. The light pack is gzipped linear RGBE at 512 × 256 derived from the 2K Shanghai Riverside HDRI. Each optional theme loads a separate sky and matching 512 × 256 probe from 2K or 4K sources. The Android build embeds WebGL images in its copy of the light pack to support the WebView's opaque file origin. The 2K road maps are delivered at 1536 px and sampled at 512, 1024 or 1536 depending on the device. The bike uses tiled 512 px detail maps and the rider retains its 1024 px texture. Materials use WebP. KTX2 is still an option for reducing GPU memory.

The V4 Street uses licensed mechanical meshes by Jamie Hamel-Smith with new bodywork, split lighting, twin winglets, mirrors, stepped saddle and wheel accents. It has about 246,000 triangles. Drag in the garage to inspect it and tap **Rider** to see the riding position. The garage stores paint on the selected build in `gameweplay.velocity.v1`. Existing players inherit their earlier `miniplay.vx.quay.finish` selection on first use. Pause on Quay and choose **Bike & Theme** to change the conditions.

Day, Night and Rain share the city. Rain draws a reflection from below the road at reduced resolution. Snow and Desert replace the city with snowy trees or rocky terrain on the same racing line. The web app caches each theme after first use. The APK bundles all five.

Steer with A / D or the arrow controls. The bike accelerates automatically. W or the accelerator overrides the corner speed assist, S or the brake pad slows the bike. Escape pauses and resumes. The preview uses one closed lap and leaves career progress unchanged.

### Comparison with the supplied motorcycle and racing references

| Area | Assessment |
| --- | --- |
| Motorcycle and rider | The fork, chain, drilled rotors, tyres, tank creases and split headlight read clearly. The engine, swingarm and exhaust differ from the supplied V4 S views. Fine controls and the contact between fingers and grips still need close-up review. |
| Texture and lighting | Mapped asphalt and concrete, a physical sky probe, projected rider shadows and a contact mask ground the motorcycle. The roadside lighting lacks the full building and tree shadows visible in the references. |
| Environment | Glass towers and low-rise facades provide depth. Some buildings repeat and foliage still uses camera-facing cards. The skyline and desert ridges are less varied than the reference scenery. The snowbanks and tree silhouettes repeat. |
| Animation and camera | The fitted skeleton blends into a tuck and projects each limb toward the controls. A 120 Hz step drives lean, sprung mass, bank and wheel travel. Steering follows a spline with lateral input. This is an assisted arcade simulation. |
| HUD | The custom gauge, lap clock and route overlay are drawn separately from the 3D scene. Check their clearance on narrow screens and phones with safe-area insets. |
| Frame pacing | Local browser results are below. Device heat, GPU presentation, sustained memory use and shimmer on actual phones still need review. |

### Frame pacing and checks

About 15 seconds of real-time animation callbacks on an Apple M5 Mac, from launch through the first bends. Touch emulation used a 430 × 932 viewport at device scale factor 3. The separate 22.55-second silent 1280 × 720 capture shows all five conditions with scripted input and fixed 60 Hz simulation time.

| Browser | Mean callback rate | 95th percentile | Longest interval | Median triangles in the main render and shadow pass |
| --- | ---: | ---: | ---: | ---: |
| Chrome touch, day | 60.0 Hz | 16.7 ms | 16.8 ms | 1,183,557 |
| Chrome touch, rain | 59.9 Hz | 16.7 ms | 33.3 ms | 1,183,557 |
| WebKit touch, day | 59.7 Hz | 18 ms | 20 ms | 1,183,557 |
| Chrome desktop, day | 60.0 Hz | 16.7 ms | 16.8 ms | 1,302,385 |

Initial touch runs hit a 300–348 ms stall during the orbit. The table shows repeats after warming the district geometry and shadow pass with a small scissored draw. The rain triangle count excludes the extra reflection render. These samples measure animation callbacks on a desktop. Real phones, WebView frame delivery and sustained thermal performance still need verification.

Run `node tests/web/velocity-quay.test.cjs` with Playwright to check the real model and rig, six finishes, orbit, five themes, failed weather loading, acceleration, steering, braking, pause, lap completion, restart, menu, missing assets and retry. The PWA browser test covers lazy loading and offline re-entry with rain.

## Main Moto Apex race

The ten original circuits retain their indices. The Skyline GP and Sakura Nights hairpins have wider radii to prevent the inside edge folding back. Tree placement checks canopy width against every segment of the closed course. The chase camera limits its turn ahead of the bike. Personal records remain saved. Ghosts with a mismatched route length are skipped. Website and Android WebView load the same models. The initial online load caches the core game for offline web play. Quay and its weather packs load on demand.

## Art and rendering

Both environments use a shared rig with skinned leathers, two-bone limb solvers, sprung bodywork and separate front and rear axle pivots. The player uses the full mesh. Other racers and the time trial ghost use a lighter version of the same GLB in `web/velocity-glb.js`. To regenerate it, install the dependencies pinned in `tools/vx-model.cjs`, run `node tools/vx-model.cjs` from the repository root with Node 22.15+, and copy the printed revision into `vxScript` in `web/index.html`.

The garage retains twelve selectable tuning packages for one bike. Changes update the current frame materials and rider shader in place. The opening screen and standard garage view show the bike by itself. During a race, switch to cockpit view for the actual bars and GLB mirrors. Sound On enables engine ignition, the red-light countdown, launch, finish and victory effects through Web Audio. With Cinematics on and reduced motion off, the camera moves from a low front view to the chase view, follows the finisher and cuts to the podium. Skip leaves race timing intact.

On supported hardware the renderer uses a linear HDR probe, projected planar reflections, screen-space ambient occlusion, bloom, depth and speed effects. The Low preset bypasses the reflection and postprocessing passes. Daylight bikes cast a single soft shadow mask that moves with lean, pitch and sun direction.

Start Race opens on Skyline GP. Quick Race still offers all ten circuits and career progression is unchanged. Skyline GP, Alpine Rush and Polar Ridge use two original ImageGen texture atlases for distant panoramas and trees. The trees occupy camera-facing planes at fixed positions along the 3D course. The road, barriers, bikes and riders remain geometry. An incomplete asset load offers Retry. Both WebP assets are loaded on demand, cached for offline play and included in the Android bundle.

The catalogue back button is visible on the Moto Apex opening screen. Use the local navigation in submenus and Pause → Menu during a race.

## Race and recovery upgrade

The changes apply to the main Moto Apex circuits under the existing `velocity-x` identifier. The separate Quay time trial retains its own riding model. No changes to the live release, account data or signing configuration are required.

### What to try

1. Enter from the TEST catalogue with sound on. Watch the starter dial, hear the engine and rotate the bike. From a bookmark, tap **Tap for sound** if the browser requires it.
2. Open **Garage → Rider**. Choose Alex 01, Rey 17, Kai 36 or Noor 82, a suit pattern and a colour. These profiles change the bib, helmet detail and riding posture. They share the same human rig. Switch builds to preview any of the twelve bike setups.
3. In **Settings**, try ABS, automatic braking and adaptive opponents. Automatic braking works with auto throttle in solo and AI races. W or the accelerator overrides the brake assist. Private rooms use one host-controlled ruleset.
4. Start a race. Check the grid orbit, position list, moving name tags, lap timer, best lap, progress line, rev counter, speed, gear, nitro and map. C or the camera button cycles chase, close, cockpit and helmet views. Automatic crash framing returns to the selected camera.
5. In the game, steer hard into the side barrier at speed. Watch the separate paths, slide, stand, return, lift and remount. A gentle scrape should only unsettle the bike. Pause freezes recovery. Restart clears it. The normal race clock runs while a rider is down.
6. Cross the finish for the orbit, sound effects, results and podium. Select the next race or retry. Check saved progress and the time trial ghost after reopening.

The steering arrows or A and D steer. W accelerates, S or Space brakes, and Shift boosts. Touch uses independent pointers. A browser with a standard gamepad mapping supports the left stick or D-pad, RT or A for gas, LT or B for braking, RB or X for boost, Y for the camera and Start for pause and resume. Controller menu navigation depends on the browser.

### Implementation and assets

The existing Three.js scene, GLB fleet, joint chains, circuits, Web Audio graph, private rooms and saves remain in place. No new runtime library was added. `web/vx-stands.js` contains the new generated crowd cheer. It loads on demand, caches for offline use and ships with the Android web bundle. The engine, shifts, sliding tyres, impacts, starter and celebration use the game's audio graph. Model sources and licences are in [the art credits](../web/vx-quay-credits.txt).

The 120 Hz simulation now tracks tyre slip, braking limits, load transfer, spring compression, wheel travel and lean. A fall separates the rider and motorcycle into independent moving bodies. Gravity, bounce, friction, yaw and roll determine the landing sites. Joint targets animate the rider back to the fallen bike. The host sends compact fall poses to guests. A fixed pool of 128 spark segments and 56 smoke particles is reused across the field.

Each opponent uses a braking profile calculated backwards from the corners, individual pace and risk, nearby riders, available passing space and bounded difficulty adjustments. A ten-event championship with automatic throttle completed all thirty laps. Computer riders passed other racers, fell and returned to the race. The player finished second at Alpine Rush and Desert Storm and first on the eight other courses in this run.

### Scope and verification

This is a track-guided motorcycle simulation. It uses authored skeletal motion and contact rules in road coordinates. It has no general-purpose ragdoll solver, injury model or deformation. At extreme contact angles, limbs and motorcycle parts can intersect. The detailed motorcycle has twelve setups on a shared chassis. The four rider profiles share one mesh. Adaptive resolution can lower the drawing buffer under sustained load. A screen's physical resolution still limits visible detail.

The browser suite exercises a real front contact, independent bike and rider travel, both AI and player recovery phases, pause while down, a low-speed side fall, passing, controller inputs, suspension, wheel locking, live timing and restart. The four-player room test includes a remote rider falling and remounting, followed by reconnect, a departure, a finish and a rematch. Standard gamepad input and room transport were simulated. Offline file loading used a Chrome test with the Android asset list and app bridge. Physical gamepads, real mobile hardware, long battery runs and public network conditions still need testing.

## Main game measurements

Approximately 12.7 seconds per run with Auto graphics on Skyline GP in local Mac browsers. The samples cover the introduction and first acceleration with four racers. The first three callbacks were excluded. Touch layouts used an emulated screen. These timings measure animation callbacks. Physical GPU frame delivery, battery use and thermal throttling remain open.

| Browser | Viewport | Buffer width | Median triangles | Mean callback rate | 95th percentile interval | Longest interval |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Chrome touch | 430 × 932 | 1,290 | 636,337 | 60.0 Hz | 16.7 ms | 16.8 ms |
| WebKit touch | 430 × 932 | 1,290 | 636,337 | 60.0 Hz | 18 ms | 28 ms |
| Chrome desktop | 1366 × 768 | 1,912 | 652,867 | 60.0 Hz | 16.7 ms | 16.8 ms |

Before preloading the particle effects the longest sampled WebKit interval was 113 ms. The new grid shot prepares the buffers and shaders before the first skid. The repeat recorded one 28 ms interval in WebKit. Both touch runs used 3× display scale. Chrome also rendered a 3840 × 2160 drawing buffer in the studio and during a race on Ultra. Auto reduces its pixel budget on memory-constrained devices. Sustained slow frames can lower the internal resolution on any preset.

The review recording captures the game and its audio, including a crash triggered by held steering, the complete recovery and re-acceleration. The test harness advances to the final straight to show victory in the same short clip. The full races and championship checks run separately without that jump.

## Historical garage and circuit measurements

Local Apple M5 Mac samples used Auto graphics and four riders, from the opening shot through the first turn for about 13 seconds. Touch viewports simulated 430 × 932 at device scale factor 3. The desktop viewport was 1280 × 720. Draw calls and triangles are medians across complete frames including reflections.

| Circuit and browser | Buffer width | Draw calls | Triangles | Mean callback rate | 95th percentile interval | Intervals over 25 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Skyline GP, Chrome touch | 765 | 152 | 348,254 | 60.0 Hz | 16.8 ms | 0 |
| Alpine Rush, WebKit touch | 765 | 159 | 328,978 | 59.4 Hz | 18.0 ms | 3 |
| Alpine Rush, WebKit touch without captures | 765 | 159 | 328,978 | 60.0 Hz | 18.0 ms | 0 |
| Neon Metropolis, Chrome touch | 765 | 133 | 338,496 | 59.9 Hz | 16.7 ms | 1 |
| Skyline GP, Chrome desktop | 1280 | 182 | 419,058 | 60.0 Hz | 16.8 ms | 0 |

The WebKit run with screenshots had a 131 ms outlier. The longest interval on the repeat without screenshots was 20 ms. These samples measure browser callbacks on a Mac. Physical phone frame delivery and sustained thermal performance still need testing. The gameplay recording uses a fixed 60 Hz simulation clock and scripted steering.

## Earlier portrait rendering measurements

Auto on touch devices draws to the antialiased canvas and skips the full-screen film pass. Wet roads reflect the buildings, lamps and barriers. Filtering those reflections before applying the ripples reduces shimmer from small light sources. The garage retains its vehicle reflection. The moving bike, rider and chase camera advance together through the fraction of a 120 Hz simulation step left over at display time. Adaptive resolution tolerates regular 30 Hz callbacks and returns to full quality after sustained recovery.

These local Apple M5 Mac samples used a 430 × 932 touch viewport at device scale factor 3, Auto graphics and four riders in Neon Metropolis. Each sample includes about 13 seconds from the start of the intro through the first bend. Draw calls and triangles are medians from Three.js counters reset at the start of each rendered frame, including reflection passes.

| Build and browser | Buffer width | Draw calls | Triangles | Mean callback rate | 95th percentile interval | Intervals over 25 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `9214993` Chrome | 507 | 401 | 784,908 | 60.0 Hz | 16.7 ms | 0 |
| Updated Chrome | 765 | 152 | 345,704 | 59.9 Hz | 16.8 ms | 1 |
| Updated WebKit | 765 | 152 | 345,704 | 59.7 Hz | 18.0 ms | 3 |

The old build also reached 60 Hz on the Mac. The counters show reduced geometry and submission work at higher resolution. They cannot establish a speedup on physical phones. The separate portrait clip uses controlled 60 Hz simulation time with scripted steering and boost.

## Original Phase 5 measurements

Local Playwright sessions ran sequentially on an Apple M5 Mac with 16 GB RAM. Chrome and WebKit used their own rendering engines. Each run sampled requestAnimationFrame timestamps over 11.3 seconds in a four-rider race after the countdown and initial acceleration. The mobile profiles used touch emulation and device scale factor 2. All five samples contained 680 callbacks.

| Browser and viewport | Circuit | Graphics | Render buffer | Average FPS | 95th percentile interval |
| --- | --- | --- | --- | ---: | ---: |
| Desktop Chrome 1280 × 720 | Neon Metropolis | Auto | 1280 × 720 | 60.0 | 16.8 ms |
| Desktop Chrome 1280 × 720 | Neon Metropolis | Ultra | 1280 × 720 | 60.0 | 16.8 ms |
| Chrome touch 844 × 390 | Neon Metropolis | Auto | 995 × 460 | 60.0 | 16.8 ms |
| WebKit touch 844 × 390 | Neon Metropolis | Auto | 995 × 460 | 60.0 | 18.0 ms |
| Chrome touch 844 × 390 | Alpine Rush | Low | 675 × 312 | 60.0 | 16.8 ms |

The first Neon-only check measured 60.0 FPS with a 16.7 ms 95th percentile before the other circuits received the changes. The Ultra sample followed the last crowd and motion refinements. The other samples preceded those final refinements. Callback timing measures browser scheduling and does not certify GPU presentation, startup stalls or sustained performance under thermal load.

The matching gameplay captures use scripted steering and boost, with the clock advanced at a fixed frame rate. The 1152 × 532 comparison covers 13 seconds on Phase 4 and 14.2 seconds on Phase 5, allowing for the new opening shot. The capture rate is separate from the measurements above.

## Regression checks

All checks below passed locally.

- `node --test tests/web/pwa-contract.test.js` ran seven release, manifest and cache checks.
- `node tests/web/velocity-browser.test.cjs` exercised the model, adaptive resolution, manual throttle cue, cinematic skips, graphics settings, cockpit, helmet view, garage, upgrades, controls, progress, ghosts, championship, finish, replay and cleanup.
- `node tests/web/velocity-room.test.cjs` exercised a four-player room with the in-memory transport, including input, reconnect, dropout, rematch and exit.
- `node tests/web/pwa-browser.test.js` verified lazy loading, offline acceleration, updates, score preservation and result screens.
- `node tests/web/gameplay-interactions.test.js` checked the existing game interactions and shared controls.
- Chrome rendered each of the ten circuit previews and the opening straight of each race. Additional visual checks included the workshop, rider, live mirrors, finish orbit and podium.

## Remaining acceptance checks

Physical Android WebView and iPhone Safari testing remains open. Check cold start, a full race on battery, suspension and resume, offline restart, an actual multiplayer connection and frame pacing on lower-end phones. A sustained 30 FPS fallback on such devices has yet to be measured. Keep this build on TEST pending review.
