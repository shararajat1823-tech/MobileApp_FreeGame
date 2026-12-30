# UI-TEST-03 · Steering and blue boost

The owner requested optional automatic turning, off by default, blue exhaust fire and a much stronger speed increase. Publish the verified preview directly to the existing test branch and check the public TEST game. Wait for the owner afterwards.

## Baseline and checks

Start at aed386da95b3f39ab26c9ea5467c5537398f1d1d. The main race uses automatic track-relative steering even on manual throttle. Steering changes lane, bike yaw comes from the road, and lean includes curvature without input. The separate Quay ride has a similar lane model. Nitro has a 6 m/s² contribution before traction limits, a 4 m/s² extra force budget, an 8 m/s threshold and an 81 m/s cap. A brief touch can end before power has built up. Check acceleration against the same bike, circuit and elapsed race time with and without boost. Measure actual speed and inspect rendered exhaust during the burst and after braking.

Verify fresh and pre-existing profiles default to manual steering. Check straight travel without input through a bend, both direction inputs, returning to assisted steering, saved selection on reload, independent auto gas and auto braking, AI, private rooms, collision and replay. Preserve the existing assisted-mode regression assertions and add coverage for the manual default. Inspect phone and landscape pause layouts. Check player, bike variants, keyboard, touch and brake interruption. Record the deployment separately. Existing phase holds remain in force.

## What changed

- **Auto turn defaults to Off.** Use Settings or the pause switch in the main race. Only an explicit saved true opts in. Auto gas, auto braking, grip, ABS and steering sensitivity retain their own settings. The ten race circuits and the separate Quay ride read the same preference. Quay has no nitro control. Private race guests send the choice separately from their existing input mask and the host uses each rider's setting.
- In manual mode a change in road angle is subtracted from the bike's heading relative to the road. Only steering input or a contact redirects a moving bike within the forward-driving range. Curves still inform the speed assist and the rider's gaze. The camera, rider, lean, replay and longitudinal distance use the new direction. The existing guided line remains available. Opponents keep a safe passing lane when approaching a rider who is holding a different heading.
- **Boost responds to a tap or a hold.** A press gives up to 0.48 seconds of power. Hold the bolt button, Shift or gamepad X for a sustained burn. Power rises in 90 ms, with up to 24 m/s² of additional forward acceleration before grip management and drag. Online players use the same limits. AI retains its earlier force budget. The game still caps speed at 81 m/s, about 292 km/h. Braking interrupts delivery. Charge, cooldown, corner protection and recovery rules still apply.
- Animated nested blue exhaust meshes attach to the moving silencers. The Phantom tail gets two extra outlets. The blue core, turbulent tip, halo and road spill respond to delivered power. Reduced motion freezes flicker. Onboard views hide the player's own exhaust. Replay reads recorded delivery.

## Reproduction

Use the [17 previous groups](FLOW.md#repeat-the-scoped-checks) with local build label a7175d7. Run these three additional groups from the repository root with the same external staging directory. Give every run a fresh output folder. Keep all large captures outside Git.

```sh
D=docs/aaa-motorcycle/qa/full-ui-v3-2
node tests/web/velocity-room.test.cjs
node "$D/turbo.cjs" "$OUT/turbo1" "$OUT/stage/test" --movie
node "$D/jets.cjs" "$OUT/jets1" "$OUT/stage/test"
```

The room test uses local simulated peers. The handling suite sends discrete steering inputs around all ten tracks and checks three starting headings per track. It also runs the original 1,440 assisted cases. The original hands-free replay, friction and lap fixtures now explicitly enable Auto turn. The Quay test checks manual heading, both directions and persistence before the original assisted lap. No existing acceptance assertions were removed.

Use `--before` with turbo.cjs against the baseline. For the deployed browser run use `node "$D/turbo.cjs" "$OUT/deployed" --public --movie`. Its 430 × 932 touch viewport and CDP input read the game clock and speedometer in km/h. Compare accelerations over the same clock interval on Midnight Circuit in Time trial. The paired speed test explicitly enables auto turn to stay on the same line. The separate handling tests exercise manual steering. The camera and reduced motion checks in jets.cjs run locally with fixed steps.

## Attempts and corrections

1. Without input the old Quay lap fixture no longer finished within its allotted time. The player now has to steer. Added manual checks and selected the saved assist for the hands-free run. The initial passing test also exposed an opponent breaking off the pass when a manual rider moved out of its path. Extending only the initial timer failed. The revised code checks actual gap, closing speed and side clearance. The pass then succeeded with both steering modes.
2. The first measurement sampled the previous HUD after restart. Wait for zero race time and speed before measuring. Under heavy parallel load the brake probe reached automatic braking at 200 km/h before the test pressed the pedal. Press the brake as soon as Shift reaches full delivery and verify both live power before and falling speed after the press. The isolated jet probe now opens the compact menu before selecting Time trial.
3. Simultaneous Chrome suites timed out on screenshots, settings and the multiplayer recovery phase. One repeated side camera crop also differed at the pixel level. Preserved the failed logs and repeated the original checks with fewer browsers. No acceptance tolerances changed. A temporary shell runner was edited while two older local processes were reading it. Both reported a trailing command error after their final passing test. Run the unchanged runner from the start to confirm clean exit.

## Local result

All 20 scoped groups passed three consecutive cycles. Zero unresolved failures, blocked or untested groups within this preview matrix. [Captured measurements and source fingerprints](controls-results.json) include coverage for each group. The manual lap arrays contain distance divided by track length, maximum absolute lateral displacement in metres, steering input intervals and falls. The manual tests use an external test driver. No steering algorithm from the test runs in the game. All ten manual laps cleared the rails. The assisted suite passed 1,440 cases each cycle. The private race confirmed the first guest could enable auto turn independently of the two other guests.

Starting at 35 km/h, the previous boost reached 92 km/h in 1.15 s. On the revised build the three normal runs reached 78 km/h and the boosted runs reached 160, 161 and 161 km/h in that interval. Chrome showed blue exhaust from the side pipe and the additional Phantom outlets. Brake and release checks cleared the flames. These are observations for this scenario, not guaranteed speeds or physical phone benchmarks.

The [remote receipt](../REMOTE_RECEIPT.md) records the last deployment verified separately. Physical iPhone and Android tests remain open. No earlier 07-P20 gap or phase approval has changed.
