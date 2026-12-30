# UI-TEST-02 · Startup, circuit preview, race grid and pause

## Scope and baseline

Owner feedback on UI-TEST-01 refers to a slow 7/8 loading screen, weak Midnight Circuit preview and race motion, and a cluttered pause overlay. Keep the existing TEST preview, assists, saves, bike selections and normal controls. Preserve all [prior holds](../phase-07/RIDER.md#07-p20) and wait after this review. No numbered phase acceptance.

Source at a8a8c87af583010ea1e30860e19e914c423db807. Run [flow.cjs](flow.cjs) from the repository root with Playwright on NODE_PATH. Use clean external output directories. The probe isolates Moto Apex and refuses unrelated traffic. Emulate 430 × 932 CSS pixels, DPR 2, Chrome 159, fresh contexts, service workers blocked. Local routing adds 120 ms of latency per asset request. This deliberately reproduces request dependencies without claiming the owner's network or iPhone timings.

```sh
D=docs/aaa-motorcycle/qa/full-ui-v3-2
node tools/build-site.mjs web local-probe "$OUT/before" web a8a8c87
node "$D/flow.cjs" "$OUT/base01" "$OUT/before/test" --before
node "$D/flow.cjs" "$OUT/base02" "$OUT/before/test" --before --load
node "$D/flow.cjs" "$OUT/base03" "$OUT/before/test" --before --load
```

Before the change the first rendered menu replaced the loader at 1269, 1272 and 1281 ms from navigation. In trial one the engine requested assets at 48 ms, the decoder at 198 ms, Lance at 325 ms and the textures at 394 ms. The last completion came at 586 ms. The intro enforces a parallel minimum of 780 ms. The counter only reports completion order. It cannot identify the last asset on the owner's device. The active race showed the reported overlap of Skip and the countdown at 1. This failed the overlap check. Six other flow checks passed. Original frames stay in local QA storage.

## Acceptance checks

Run the script without --before on each candidate to include both layout matrices. Compare median startup times under identical latency. Confirm Midnight uses the real spline and shows the road, city and animated course. Check controls and readability at small phone, tall phone, landscape and desktop sizes. Verify countdown, pause and settings, resume, restart, skip, menu, errors and captures. Retest the [existing menu, five editions and race suites](OPENING.md). Inspect consecutive simulated race frames and public TEST after verifying the release. Keep device and human quality sign-off separate.

## Implementation

- Start script requests, images and model parsing at the earliest valid dependency. The three-step wait for packs, decoder, then bike and textures is gone. Deduplicate pending scripts, retry failed requests and keep the file-hosted Android image source. Use native base64 decoding where available with a direct byte loop as fallback. Give the browser an initial paint during cold loading or a warm hub launch. No fixed intro timeout. The last pending job is named and the progress bar counts completed work.
- Follow the track spline with the camera and nearby lighting. Midnight gains distinct glass façades, tower tops, lit truss bridges, movement along the bridge lights, reworked wet asphalt and sharper reflected details. Existing route and physics are unchanged. Use the track arrows to change circuits. Each route thumbnail traces the spline. Career and cup locks remain active.
- The countdown and Skip have separate positions. Skip exits when the camera hands control to the race. The rider plants a boot at rest and lifts it with movement. Riders mount and look ahead at different times. The camera moves out from the grid and wheel and chain travel interpolate with lock and slip.
- Pause keeps the last picture and reports the current position or solo speed, lap and time. Keep one render on rotation and keep polling the gamepad. Throttle mode, audio, Resume, Restart and Exit remain available.

### Attempt history

1. The first integrated run stopped requesting frames while paused. Rotation stretched the previous image and Restart could not advance. Resume polling on every animation frame and render when the viewport changes. Verify drawing buffer aspect and that the clock freezes and then advances. The original layout check counted an off-screen scroll item as covering the previous control. Intersect item rectangles with the visible strip, keep all overlapping visible items in scope, and also hit-test button centres.
2. After that correction Chrome and WebKit passed 37 checks apiece. The existing race regression found cached hub re-entry could build the entire scene in one task before the dial painted. Yield the initial paint in parallel with asset loading. The original unmodified assertion and full race then passed.
3. An isolated motion probe caught wheels outside the phone frame during early camera work and the first scenery draft reflected bridge piers incorrectly. Adjusted the field of view during the handoff and kept the piers out of the reflection layer. Original P4 motion limitations still apply.
4. The installed FFmpeg did not accept newer variable-frame options or nanosecond source-file timestamps. Sort the original compositor frames by presentation time, sample them at 60 Hz by nearest frame and encode silent H.264. Keep all raw files. Playback repeats frames where needed. Capture FPS and game performance are separate.

### Repeat the scoped checks

Run the [previous 12 groups](OPENING.md#rerunning-the-preview-tests) with `af295b2` as the local label and include the following five groups. Run the day and night probes separately to start each with clean progress. Use the existing WebKit Playwright installation for the WebKit checks. Give each invocation a fresh directory. To verify the release, replace the stage/test arguments with `--public` on the browser probes after checking the published SHA.

```sh
node "$D/flow.cjs" "$OUT/night" "$OUT/stage/test"
node "$D/flow.cjs" "$OUT/day" "$OUT/stage/test" --skyline
node "$D/flow.cjs" "$OUT/apple-night" "$OUT/stage/test" --webkit
MOTO_QUAY_DIR="$OUT/stage/test" node tests/web/velocity-quay.test.cjs
MOTO_STAGED_DIR="$OUT/stage/test" node tests/web/velocity-inspection.test.cjs
```

For the separate isolated load comparison, repeat `node "$D/flow.cjs" "$OUT/cold1" "$OUT/stage/test" --load` three times with fresh output folders without other browser suites running. For continuous motion, `node "$D/capture.cjs" "$OUT/movie" "$OUT/stage/test"` records original browser frames with timestamps through pause and resume. The script uses the Chrome DevTools screencast protocol. The large stills, raw recordings and local review gallery stay outside Git.

### Local verification

All 17 scoped groups ran and passed in three consecutive cycles. Zero failed, blocked or untested groups in this preview matrix. See [timings, browser checks, hashes and results by run](race-screen-results.json). After the change the three isolated opens measured 813, 812 and 808 ms. Median time fell from 1272 to 812 ms, 460 ms or 36% faster in this controlled comparison. The change includes work before the first menu paint. It does not measure the owner's connection.

Inspected actual Midnight Circuit preview, launch and pause, Skyline GP pause and the recorded ride. The local ride has 558 compositor frames at 430 × 932 over about 15 seconds. View at normal speed or quarter speed for grid staging, launch, movement, pause and resume. This is desktop browser emulation. Physical iPhone and Android review and sustained performance testing remain open. Owner review is pending. See the [remote receipt](../REMOTE_RECEIPT.md) for the last independently verified TEST release.
