# Evidence recovery and playback

The owner download contains actual WebGL footage, JPEG pairs, a local viewer, raw sensor files, control traces, profiles, logs and credits. Extract first, then open index.html. No server or installation is required. Files are external to Git. A fresh checkout includes the measured [skin](summary.json), [mechanical](mechanics.json), [source](test.json), [asset](model.json) and [offline contract](contract.json) records plus the drivers. It can reproduce observations but cannot recover the exact owner pixels without the archive. No new asset rights granted. Keep [credits](../../../../web/vx-quay-credits.txt) and the [rights register](../../ASSET_LICENSE_MANIFEST.md).

## Repeat from a clean test checkout

Use installed Node, Playwright and a WebGL-capable browser, with FFmpeg for the optional MP4 encodes. Never point output into a checkout. The reproduction host was Debian Linux x86-64, two CPU allocation, Chromium 156.0.8078.79, Node 24.22.3, Playwright 1.62.1, ANGLE Mesa llvmpipe LLVM 19.1.7. Reproduce [the tick and control pairs](PROBES.md) first, then the [mechanical and offline checks](MEASUREMENTS.md). Run one browser job at a time, especially during profiling. Keep the original full benchmark outcomes separate from short race-window checks.

```sh
D=tools/bike-audit/diagnostics
node "$D/verify.cjs"
node --test "$D/checks.test.cjs"
MOTO_LOW=1 node -r "./$D/linux.cjs" tools/bike-audit/measure.cjs "$OUT/desktop" 60
MOTO_LOW=1 node -r "./$D/linux.cjs" tools/bike-audit/measure.cjs "$OUT/touch" 60 --touch
MOTO_LOW=1 node -r "./$D/linux.cjs" "$D/profile.cjs" "$OUT/solo-desktop" 20
MOTO_LOW=1 node -r "./$D/linux.cjs" "$D/profile.cjs" "$OUT/solo-touch" 20 --touch
# Only needed to repeat inspection without recapturing the whole sequence
MOTO_LOW=1 node -r "./$D/linux.cjs" "$D/capture.cjs" "$OUT/media" --geometry-only
cp web/vx-quay-credits.txt "$OUT/credits.txt"
node "$D/review.cjs" "$OUT"
cd "$OUT/media"
ffmpeg -framerate 10 -i raw/%04d.jpg -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart normal.mp4
ffmpeg -framerate 5/2 -i overlay/%04d.jpg -vf fps=10 -t 104 -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart slow.mp4
for v in normal.mp4 slow.mp4; do
  ffmpeg -v error -xerror -i "$v" -f null -
  ffprobe -v error -select_streams v:0 -show_entries stream=width,height,duration,nb_frames "$v"
done
```

## Interpret the archive

- `ticks/NAME.before.json` is the instrument-free control on the same replay clock. `ticks/NAME.json` carries rows and 54 ordered bone poses per row. Use model.json for parent order and channel units, or the .csv and .bones.csv files. `mechanical/NAME.json` and .csv are a second pass with the same control checks. Only scanned ticks carry intersection counts. The review index hides mechanical readings without matched state.
- `media/raw/` is untouched game canvas output without DOM controls. `media/overlay/` is the same underlying frame copied to a second canvas with projected readouts. Orange connects nominal IK points to nearest sampled skin positions, including large separations during a fall. The pink marker is the actual lowest sampled vertex. This is an X-ray overlay, so hidden joints can be visible through surfaces. It never changes the race camera or the image in the game.
- `media/frames.json` has real camera position, stage, tick, simulation time and per-frame resolution. Four uninterrupted fixtures at 10 sampled frames per simulated second, reset at each cut. Front-left frames 0000–0117, wall-right 0118–0193, sharp 0194–0219, drive 0220–0259. Normal playback lasts 26 s. Quarter speed repeats each captured frame four times for 104 s with no invented intermediate poses. Both are silent. The camera sample at tick 144 is close to the impact-left peak at tick 148. Use 120 Hz data for exact extrema. An elapsed time or completed mount cannot prove natural support.
- All 260 JPEG pairs were read back. Each raw frame was distinct within its clip. Each of 258 common samples matched the control telemetry exactly. The final frame of each impact clip goes past the corresponding control window. Those two are excluded from the control comparison. No pixel identity assertion across separate runs.
- Wireframe and glove inspection use a separate terminal orthographic camera and the actual mounted mesh. An early wire view cropped the helmet and included auxiliary geometry. Exclude it. Repeat on the drive pose at tick 480 with a wider field, depth prepass and only the rig under inspection. Do not compare this diagnostic camera with a race performance sample.
- `desktop/` and `touch/` contain the original failed 60-second runs with competing CPU work. `solo-desktop/` and `solo-touch/` use the [separate timing probe](../../../../tools/bike-audit/diagnostics/profile.cjs) with the same [existing monitor](../../../../tools/bike-audit/measure.cjs). Advance the countdown before starting wall-clock observation. No manual stepping, capture or skin probing during the measurement window. Resource timing is local loader and browser time. It is not network latency on a phone. Neither type of run establishes thermal stability.

## 02-D · Results

Recovered the output of the 29 December runs on 30 December 2026. Verified the previous clean 02-C parent from a separate GitHub clone. The two isolated [desktop](profile-desktop.json) and [simulated touch](profile-touch.json) trials ran sequentially after the frame captures. Their checked-out parent was 02-C. Timings use Low, film off, actual WebGL drawing buffers and observed intervals within one 20 s selection window each. Statistics use nearest rank. The number of timestamps is small. The p99 is the maximum here.

| Measurement | Desktop layout | Browser touch simulation |
|---|---:|---:|
| CSS and buffer range, px | 1280×720, 1087×611 to 1229×691 | 844×390, 649×300 to 844×390 |
| First draw and ready, ms | 23,697 / 30,885 | 18,270 / 23,509 |
| Frame intervals and total time, s | 20 / 19.966 | 28 / 19.483 |
| Callbacks/s | 1.002 | 1.437 |
| Interval median / p95 / p99, ms | 933.4 / 1,716.5 / 2,733.2 | 516.7 / 2,016.6 / 2,283.2 |
| Above 16.67 / 33.33 ms | 20 / 20 | 28 / 25 |
| Simulation / submission p95, ms | 3.3 / 46.1 | 4.4 / 52.7 |
| Median draws / triangles submitted | 212 / 666,047 | 213 / 666,071 |
| Median JS heap, decimal MB | 35.81 | 35.74 |
| Median geometry and texture objects | 118 / 56 | 118 / 56 |

**FAIL** against the proposed frame budgets on this CPU renderer. The software GL path and scheduling dominate wall time compared with tick work. Neither trial returned a GPU query in its selected window. No hardware GPU bottleneck can be isolated. Browser JS heap excludes GPU and much native allocation. The originals reported 35 desktop and 22 touch intervals over their 60 s windows at 0.613 and 0.375 callbacks/s. Both **failed** the gate-progress assertion. Other CPU work overlapped those trials. Short profiles demonstrate collection only and do not override the failures. No comparable benchmark delta against the Phase 01 GT 610 or M5 is defensible. No shipped instrumentation or change in product bytes. Other presets, repeated cold and warm performance trials and thermal stress remain untested here.

**PASS** for [frame pairing](frames.json) and local playback checks. Decoded both H.264 files through the last frame with FFmpeg. Normal has 260 frames and slow has 1,040, both 768 × 432. Reviewed separated rider, slide, walk, remount, sharp lean, corrected wireframe and finger detail. The small rider framing problem during separation persists. The [offline viewer](../../../../tools/bike-audit/diagnostics/review.html) passed opening all four clips, stepping, switching overlay and playback and a 390 CSS px overflow check in Chromium with local resources. This is separate from physical device QA.

The [consistency check](../../../../tools/bike-audit/diagnostics/verify.cjs) compares the recorded product hash and 12 local assets, all scenario totals, historical peaks, digit and contact findings, and paired state digests. Use it on this checkpoint. Subsequent intentional changes to the product or measurement population may invalidate this frozen comparison.
