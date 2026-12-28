# Phase 00 · Runtime evidence and reproduction

28 December 2026 · Moto Apex, `velocity-x` · [owner's brief](../phases/phase-00.md)

The [00-F TEST recheck](phase-00/TEST_RECHECK.md) adds a browser-free deployment check, a second set of geometry measurements and a separate recovery clip.

## What was measured

The [local game and timings](phase-00/runs.json), [decoded geometry](phase-00/mesh.json) and [Ultra sample](phase-00/ultra.json) reference `678a8eb85a7c16bbbd6f4b3fb8182333e2f25d15`. The [wet sample](phase-00/wet.json) and TEST inspection reference runner `d0f1e03dca0b9e608cdae4f892a7339f0551163e`. Both have identical `web/` tree `13b677707507259e931b34ede4198f734595285a`. The benchmark is the baseline. There is no changed game to compare.

Chrome 159.0.8154.113, Playwright 1.62.1 headless, macOS 26.6, Apple M5 (10 physical CPU cores, 16 GiB), ANGLE Metal WebGL 2, Three revision 160, DPR 1. Viewports below are emulated windows. Display presentation, scanout and input latency were not measured. Each timing run uses four racers and the automatic throttle with steering and boost from the audit driver. Capture and profiling are separate. The local route serves checkout bytes through Playwright, blocks the service worker and excludes real network costs. Each real-time test warms for five seconds in race before the 60 s sample.

| Run and configuration | CSS and actual drawing buffer, pixels | Race samples | Mean FPS from callbacks | Frame interval median / p95 / p99, ms | Result |
| --- | --- | ---: | ---: | --- | --- |
| D · Skyline GP, day, Auto, tier 2, film on | 1280×720 → 1792×1007 | 3,600 | 60.00 | 16.7 / 16.7 / 16.8 | PASS on this host |
| T · same race, touch layout, tier 1, film off | 844×390 → 1181×546 | 3,600 | 60.00 | 16.7 / 16.7 / 16.8 | PASS layout run. Mobile hardware UNTESTED |
| U · Skyline GP, Ultra, tier 3, film off | 3840×2160 → 3840×2160 | 3,600 | 60.00 | 16.7 / 16.7 / 16.8 | PASS full buffer every sample |
| W · Neon Metropolis, rain, Auto, tier 2, film on | 1280×720 → 1792×1007 | 3,600 | 60.00 | 16.7 / 16.7 / 16.8 | PASS after fixing test selector |

Median callback rate was about 59.88 FPS. Scale stayed at 1. D/T start with seeds 3275, 3316, 3357, 3398 on the 1,897.93 m circuit. U has the same starting seeds. W uses 2227, 2268, 2309, 2350 on the 1,957.96 m circuit. Game time and AI state can diverge between runs. See each profile for the endpoints. Arrays in U/W contain minimum, median, p95, p99 and maximum. Initial W tried the absent home selector `tracks` and timed out. The QA script now uses Quick Race `mode0` then `map0` and asserts the loaded circuit. No application change was needed.

| D/T instrumentation | Desktop | Touch window on the same Mac |
| --- | ---: | ---: |
| Local first draw, ms from navigation | 1,123.4 | 1,041.8 |
| Tick CPU per frame median / p95 / p99, ms | 0.1 / 0.2 / 0.3 | 0.1 / 0.2 / 0.3 |
| Render submission CPU median / p95 / p99, ms | 0.9 / 1.8 / 2.0 | 1.4 / 2.6 / 2.9 |
| GPU query median / p95 / p99, ms | 8.018 / 10.992 / 11.366 | 2.774 / 3.224 / 6.606 |
| Draws per frame median / p95 | 92 / 133 | 94 / 134 |
| Submitted triangles median / p95 | 444,124 / 529,732 | 444,152 / 508,690 |
| Renderer geometries / textures, median | 122 / 59 | 121 / 57 |
| Used JS heap median / p99, bytes | 51,034,401 / 65,211,358 | 51,218,287 / 88,432,332 |

`measure.cjs` accumulates multiple submissions. Timer queries sample around every 30th frame, discarding disjoint queries. CPU and GPU work can overlap. Neither those counters nor heap size measure total device memory. Texture survey estimate ~135 MiB with mip assumptions. Scene inventory included 274 meshes, four skinned meshes, 216 bones and 28 sprites. The D/T counters cannot be attributed to U/W. No sustained thermal run, real gamepad, physical iOS, Android, Safari or alternative-engine performance measurement.

## Published TEST versus repository

PASS. An unmodified [TEST smoke run](phase-00/test-smoke.json) checked the TEST badge on [the test route](https://gameweplay.com/test/#velocity-x), Shift boost at 79 km/h, pause, settings, Ultra home and a 3840×2160 race at 66 km/h. Local keyboard smoke found boost at 78 km/h. The service worker release was `test-081902cc545b3494839bf27b78c6a29f01a31686-7be03b7`. Its test SHA equals the latest change to `web/` at audit time. A second [read-only comparison](phase-00/test-parity.json) matched all 12 requested motorcycle files by size and SHA-256 and the main Moto Apex source between the loader marker and `vxQuay` against local. The source digest starts `2332a4846a00`. `commit` in those JSON files identifies the checkout running the probe. The published release has its own identifier. No claim about unrelated site files, cached clients, installed APKs or a new deployment.

## Visual record

[SHA-256 inventory](phase-00/media.sha256) identifies 79 evidence files relative to the separately supplied archive. Original in-game screenshots, instrumented inspector views, logs and recordings stay outside Git under the [project rules](../PROJECT_MEMORY.md). The credits in `vx-quay-credits.txt` apply, including the Jamie Hamel-Smith motorcycle adaptation and Peter_D rider. No source models or commercial reference footage are bundled. The archive can be checked with `shasum -a 256 -c media.sha256` in its extracted directory. Without the archive, regenerate from the commands below. Timing, drivers, rasterization and encoder output may change hashes. The stored hashes certify identity only when the original files are available.

| Evidence in archive | How to review |
| --- | --- |
| `smoke/` and `test-site/` PNGs | Unmodified running game. Compare home, keyboard boost, Ultra home and race with the corresponding smoke JSON. |
| `inspection/profile.png`, `hands.png`, `wire.png` and `mid-mount.png` within inspection | Existing inspector with its historical phase label. Check the lower arm, finger fan, boot and peg, waist and leg arc. The overlay is part of the inspector. |
| `motion/diagnostic-*.png` | Controlled views of decoded player/rider, separate from unmodified gameplay. Check front rotor, frame, material joins and clothing. |
| `motion/menu.png`, `garage.png`, `grid.png`, `corner.png`, `boost.png` and `podium.png` within motion | Controlled game clock. Compare the same skyline and rider against `wet/wet.jpg` and `ultra/ultra.jpg` for lighting and density. |
| `video/launch.mp4` and `finish.mp4` | 450 and 174 frames. Grid to corner, then separate finish approach, orbit and result. The middle laps run through game ticks off camera. No continuous whole-race claim. |
| `video/impact-left.mp4` and `impact-right.mp4` | 352 frames each. First visible separation at sampled frame 3, sliding at 32, kneeling 75, run 103, grip 244, lift 250, mount 278 and race 322. `impact-left-quarter.mp4` gives a slower replay of the same images. |
| `video/wall-left.mp4` and `wall-right.mp4` | 226 frames each. Lower-speed hit, walk at 65 and remount at 151. |
| `video/rear.mp4` and `lateral.mp4` | 352 and 244 frames. Rear strike and opposing lateral motion. The harness waits for every involved racer to return. |

The eight original sequences contain 2,376 frames at 1280×720, sampled at 30 frames per simulated second. Frame numbers start at zero. Each `motion/<clip>.json` row records simulation time, racer and camera state. Countdown, pause and finish can differ from playback time. Silent H.264 copies were encoded from continuous JPEGs using FFmpeg 4.4. All nine MP4s decoded through the end. The quarter-speed copy is a timing aid with repeated frames. Use the original sequence for frame counts. Inspection included representative stills, event traces and a frame strip through the left impact. No claim of human review of every frame or audio quality.

## Reproduction from the repository root

Use an external empty writable directory in `OUT`. Use the existing browser test prerequisites, Node 24.24 and a resolvable Playwright installation. Run one GPU test at a time. The two new probes only exist in later QA commits. The audited game is unchanged through the audit.

```sh
export PLAYWRIGHT_CHANNEL=chrome
node docs/aaa-motorcycle/qa/verify.mjs --remote
node tools/bike-audit/assets.cjs > "$OUT/assets.json"
cmp "$OUT/assets.json" docs/bike-racing/qa/phase-01/assets.json
node tools/bike-audit/smoke.cjs "$OUT/smoke"
node tools/bike-audit/smoke.cjs "$OUT/test-site" --test
node -e 'const a=require("./tools/bike-audit/browser.cjs"); a.run(async open=>{const {meta}=await open({remote:true});a.write("parity.json",meta); console.log(meta.raceSHA256,Object.keys(meta.assets).length)})' audit "$OUT/test-site"
node tools/bike-audit/measure.cjs "$OUT/desktop" 60
node tools/bike-audit/measure.cjs "$OUT/touch" 60 --touch
node docs/aaa-motorcycle/qa/phase-00/profiles.cjs "$OUT/ultra" ultra
node docs/aaa-motorcycle/qa/phase-00/profiles.cjs "$OUT/wet" wet
node tools/bike-audit/capture.cjs "$OUT/motion" --motion
node tools/bike-audit/contacts.cjs "$OUT/contacts"
node docs/aaa-motorcycle/qa/phase-00/mesh-probe.cjs "$OUT/geometry"
MOTO_INSPECTION_DIR="$OUT/inspection" node tests/web/velocity-inspection.test.cjs
MOTO_APEX_CSV="$OUT/handling.csv" node tests/web/velocity-handling.test.cjs
node tests/web/velocity-browser.test.cjs
node tests/web/velocity-room.test.cjs
node tests/web/velocity-quay.test.cjs
```

For a representative playback encode, use `ffmpeg -framerate 30 -i "$OUT/motion/impact-left/%04d.jpg" -an -c:v libx264 -pix_fmt yuv420p "$OUT/impact-left.mp4"`. Preserve the JPEGs and timestamps when measuring contacts. The clock in `capture.cjs` is controlled inside the QA page. No production hooks are needed.

**Checks.** The inventory matched the 24-file historical record. All five browser suites exited successfully. The handling suite exercised 1,440 steering cases over ten tracks and twelve setups. Browser tests covered input, pause, finish, replay, ghost, garage, progress, boost lockout, contact, suspension, AI passing, gamepad simulation, restart and cleanup. Room tests covered four players, reconnect and host exit in the test harness. Quay tested separate assets including missing-pack recovery. These results support functional continuity. **FAIL** for surface clearance and grip realism survives the passing harness. See [phase and contact traces](phase-00/runs.json) and [rig data](phase-00/mesh.json).
