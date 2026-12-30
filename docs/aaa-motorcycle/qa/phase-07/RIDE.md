# Option 05 · playable TEST integration

## 07-I · Scope · 30 December 2026

Owner authorized “Implement on TEST” for riding the selected Option 05 motorcycle. This expands the [07-H source](OPTION-05.md) boundary to a playable TEST preview only. Verified origin/test bf08fd77b2f5f1a3c3e1e9f64e5c7e9afafa1a18 before editing. Keep 02-R and 00-R1. No acceptance, production merge, other gameplay changes, SAVE-01 repairs or Phase 08. Keep the Blender file and media local. Publish only the compact derived asset, its rebuild tool and required integration. Respect all previous rights limits.

Use the existing Three.js renderer, rider, material customizations, controls, tracks, grid and saves. Scope the player model to TEST. Preserve the original motorcycle as a recovery path. Maintain the offline cache and test WebView bundle. Use the same on-demand asset loader on the circuit, inspection page and Quay. No new libraries.

### Mandatory preview checks

Count each ID once. Require three uninterrupted successful complete local runs on the same code. Keep every failure. Public and hardware checks are separate.

1. R01 · Generate the asset from the validated revision with metric coordinates, finite indexed surfaces and separate wheel, steering, suspension, light and paint groups. Stay within 120k triangles and below the previous 2,954,756-byte player payload.
2. R02 · Stage both release channels. TEST selects Vela. Ordinary website retains prior motorcycle. Neither home nor another game requests Vela. Failed Vela request uses prior bike.
3. R03 · Original rider, wheel contact and rotation, steering, fork, rear suspension, illuminated bars and exhaust socket on the TEST bike. Original opponent geometry. Distinct paint finishes and no shader errors.
4. R04 · Mounted track launch and control input. Exercise cockpit, braking, return and repeat opening. Test both mobile orientations and inspect a real render.
5. R05 · Quay uses the same selected frame. Verify travel, rider controls and original asset error handling.
6. R06 · Studio hero, grid, rider, orbit, mount and responsive layouts. Assert exact topology counts, 54 joints and unchanged saved progress.
7. R07 · Offline, version isolation and PWA regression. No new dependency for non-racing games.
8. R08 · Existing circuit, handling and multiplayer checks. Preserve the rider and gameplay assertions.
9. R09 · Shared gameplay and web checks, configured lint and types. Watch for regressions and preserve the known [02-R findings](../phase-02/CLOSURE.md).
10. R10 · Verify public TEST marker, optimized bytes, player vehicle and running race, Android CI, independent repository recovery and unchanged production. Real-device performance and installed WebView remain distinct from desktop evidence.

Stop after the scoped TEST preview. Do not infer production, full phase or device readiness.

## 07-J · Isolated export

Existing Chrome inspection passed before changes. Blender 4.3.2, opened source SHA dcdc9e314e55cbb18a27590f9ab72b5a88d65efbb6b39e319448f2ad53d6fa39. [Mobile export](../../../../tools/bike-audit/vela/ride.py) runs in a new read-only source session. Command from the root with explicit local paths follows.

```
blender -b --factory-startup S07-Vela.blend --python-exit-code 1 -t 6 -P tools/bike-audit/vela/ride.py -- vx-vela.js
```

The first export measured 1,119,905 bytes. Aligned normal and colour attributes to four bytes per vertex for WebGL. Final preflight 1,137,437 bytes, 93,554 triangles and 30 draw groups. SHA-256 c54165a3230520417569f17cdbe4f7619f8fd69837783fddb9c2b5b76428b886. Derived directly from the original S07 mesh with fewer subdivisions, fasteners, grooves and small fittings. Flat grouped surfaces carry their original colours. +X forward becomes +Z, +Y left becomes +X, +Z up becomes +Y. Axles straddle the origin at ±0.7225 m. Riding quality and compatibility remain untested here.

## 07-K · TEST integration and preview publication

Parent 919faffa02407c4bbde9ed8750b0b0c389a60941. Owner authorized TEST, including the scoped preview and tests. Runtime changes are confined to web/index.html, web/vx-vela.js, web/sw.js and the TEST branch of app/build.gradle.kts. Existing signing and bridge logic, race physics, profile IDs, saves, opponents, campaigns, other games and production branch preserved.

- The web build uses the existing TEST marker. Only the TEST Android build bundles the new script and sets a flag inside its embedded light pack. Both racing paths use the current GLB decoder. The asset uses gzip, shader-compatible vertex attributes, 30 batches, indexed geometry and linear vertex colours. Cache key c54165a32305 keeps releases apart. A failed Vela load falls back to the previous two-part bike. Non-TEST runs still select that bike. A later production release needs its own decision about selecting the asset.
- All local tune profiles keep the selected paint, upgrades and original profile names. The human seat gets the new shape and each remote opponent retains the existing grid geometry. See the player in [inspection](https://gameweplay.com/test/?inspect=1#velocity-x) and [race](https://gameweplay.com/test/#velocity-x). The test studio calls the bike Vela 05. It measures 93,554 triangles or 114,593 with the existing 54-joint rider. Original grid counts remain 69,799 and 90,838 with rider.
- Wheel travel divided by actual 0.302 m and 0.329 m radii. Front steering rotates the bars around a raked axis. The lower fork, brake and fender yaw with the front hub. Rear arm follows the original sprung frame by pitch. Retain the simulation’s heave, lean, impacts, rider mount, tuck, crash and return. Brake and headlight materials, exhaust socket, rim and finish follow the authored panels. Two cockpit displays preserve the rear camera in the absence of mirror glass on the design. These are animation approximations. No tire contact simulation change.
- Source loader and rig preflight used the existing Playwright Chrome tests against the build staged with tools/build-site.mjs. Inspection, six paints, circuit and replay, ghost, recovery, multiplayer reconnect, restart, original Quay, 1,440 steering cases, PWA, 37 Node checks, seven diagnostic tests, lint and types passed during preflight. New [ride checks](../../../../tools/bike-audit/vela/ride.test.cjs) cover exact GLB indices and vertices, true TEST and ordinary branches, missing file, cached payload digest, moving race, braking, offline restart and Quay. The public mode accepts --test followed by the deployed SHA. No injection into the public game.
- Failure record. The first shared gameplay run reached a TypeError reading clientWidth of undefined at the old victory test. The unchanged 07-H tree already excluded tiles from winEffect and used its own crown. The historical 02-R runs preceded the 2048 change. The test now exercises an actual 1024 + 1024 merge under normal motion. It checks that no shared overlay is created and that the earned Bronze crown is visible with distinct transform keyframes and positive duration. The original reduced-motion, progress, score and other animation checks remain. The affected full gameplay suite then passed. No 2048 product or unrelated runtime edits.
- Rider review. The initial stationary wrist residual reached 111 mm on the outside arm under a combined lean and steering input. An isolated adjustment brought the sampled worst residual to 9 mm. Refit the wrist offset relative to the glove and the lower clip-ons. The final offline file check projected the two hand goals across 90 samples (bank 0 and ±0.75, steering 0 and ±0.15 radians, 0–100% tuck in quarters, brake off and on). The largest bone target residual was under 0.001 mm. This measures joint targets only. Finger contact, collision-free animation, cable deformation and hardware performance remain unproved. Two wheel travel checks gave ten radians for 3.02 m and 3.29 m. Rise and steering also moved the fork and rear arm. The desktop file fixture copied the Gradle asset inputs, applied the TEST flag and produced one simulated bridge result and exit after nine gates. No claim of an installed app.
- QA and checksums. The previous inspection topology assertions were updated to the exact new player counts with an explicit asset identity check. Existing geometry counts for opponents and the rider skeleton are retained. Unmodified V3 specs, earlier evidence and 02-R are still authoritative for the older gates. No approval or phase change. This checkpoint is the owner-requested preview. Public verification, CI and repeated checks follow.

## 07-L · External verification · 30 December 2026

Verified the [ride release 600ac36](https://github.com/shararajat1823-tech/MobileApp_FreeGame/commit/600ac36c60b00a3d42f478914b9255e90afdf525) on test. A fresh checkout fast-forwarded from bf08fd7 to the exact release and matched HEAD, tracking ref and remote. The registered 89-file package and 75 assignments remained intact. The original Phase 02 disposition is unchanged.

- [TEST workflow](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52748263804) and [Pages publication](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52748287182) succeeded. The combined site retained production at 7be03b749a71b583e05019fb57f2e7beb0f2406a with the same root HTML SHA-256 3711e5e6562e31d392b692b72f3b24379079bdb854e433ac62178098e69985a7 before and after. No push to the live branch. The initial TEST release marker still read 5b04060 during propagation. A subsequent fresh browser read the regular service worker as test-600ac36c60b00a3d42f478914b9255e90afdf525-7be03b7. HTTP 200 for the new asset with all 1,137,437 bytes and the expected hash. The same hash was verified from the actual service worker cache.
- [Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52748263735) built, verified the certificate, ran unit tests and published the test-debug APK. It skipped production publication. No physical device check.
- Public browser inspection verified the checkout code, actual asset and counts, pose, snapshots, orbit, aspect changes, saved build and race start. The motion test verified the actual public URL in a separate, clean browser profile, including a warmed offline reload and a 390 × 844 Quay start without the old frame. Use PLAYWRIGHT_CHANNEL=chrome with MOTO_EXPECT_SHA set to the ride release. Run node tests/web/velocity-inspection.test.cjs --test and node tools/bike-audit/vela/ride.test.cjs --test followed by the same full SHA.
- Three final offline fixture runs and three staged preview runs passed. See 07-K for setup. Local screenshots and detailed logs retained with the owner. The first complete group of final riding checks including the staged studio, circuit, original Quay regression, 1,440 steering inputs and four-player reconnect passed. Remaining shared repetitions pending. No store submission, phase advancement, hardware performance claim or approval.

## 07-M · Final TEST evidence · 30 December 2026

Verified release 600ac36 remains on the ordinary TEST URL, including the full 1,137,437-byte Vela asset at its versioned address. The following are documentation-only commits. The same production release and homepage digest were observed again. No release to live.

| Counted group | Result | Evidence |
| --- | --- | --- |
| R01 | PASS | Asset hash, payload size, axle floor, indices, positions, inspection |
| R02 | PASS | Staged standard and TEST branches, 2048 opened without Vela, absent asset recovery |
| R03 | PASS | 90 wrist target poses, axle travel, fork yaw, arm pitch, lamp materials, outlet and 54 joints, six finishes |
| R04 | PASS | Circuit start, controls, podium, cameras, crash, remount, replay and saved build |
| R05 | PASS | Portrait TEST Quay, rider, movement, stock Quay lap, weather and retry |
| R06 | PASS | Exact counts, player and AI, mount from both sides, orbit, phone and desktop viewport sizes |
| R07 | PASS | Real worker, asset digest, offline navigation and restart, application update flow |
| R08 | PASS | All 1,440 handling rows and four-player room, input, reconnect, drop, finish and rematch |
| R09 | PASS | Full interaction suite with crown verification, 37 Node and seven diagnostic checks, configured lint and types |
| R10 | PASS | Public TEST run, independent recovery, certificate and signed TEST publication, production marker and content unchanged |

Ten unique preview groups. Executed 10, passed 10, failed 0, blocked 0, untested 0. R01–R09 passed three consecutive complete local repetitions after the last product change. R10 is an external deployment verification, counted once. See [attempt ledger](ride-results.json) for the precise grouping, timings and sanitized output digests. Keep the earlier failed shared test and early wrist measurements visible. The first shared gameplay process was already running at the time of the final wrist fit. It is excluded from the accepted series. Counted shared passes use runs 2, 3 and 4. Repeat runs are not additional cases.

Reproduction uses Chrome on Windows with the existing Playwright runtime and temporary browser profiles. Use a fresh output directory. Stage via tools/build-site.mjs with both web roots, then run velocity-browser, velocity-handling and velocity-room under tests/web in a disposable checkout pointing at the staged test web directory. Set MOTO_STAGED_DIR for velocity-inspection. Run velocity-quay against the standard branch to exercise its original missing-file case. Use ride.test.cjs with the staged parent for Vela, the ordinary and missing-file paths. The local file fixture extends the existing Phase 01 offline launch with the Gradle TEST flag and measured joints. Actual APK hardware was unavailable. Full gameplay-interactions and pwa-browser and the seven shared Node files use the standard checkout. No new runtime dependencies. Screenshots of the public run and test logs are included in the local Vela-Option05-TEST-QA.zip archive with a checksum list.

**Remaining gates.** These results cover only the scoped TEST ride. The full 02-R and 07 approval gates remain open. The last recorded 02-R gate remains 1,507 units with 1,503 executed, 1,501 passed, 2 failed, 1 blocked and 3 untested. Zero fully passing global cycles. No repair of SAVE-01 or recreation of frozen evidence. Original archive, physical iPhone and Android, runtime performance, full articulation and contact certification, prerequisites, production rights and owner review remain open. Stop before Phase 08.
