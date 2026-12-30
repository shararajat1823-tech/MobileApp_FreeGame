# Live checkpoint

Phase: 07
Checkpoint: 07-P10
State: 07-P · NOT READY · controlled rider repair
Next action: Finish E/F/G on the same playable bytes. Verify reconstruction from GitHub and document any remaining release blockers.
Last confirmed remote SHA: 437533d74d3cb6ca7dafe271b0625c9331ff23ee

**07-P10** · H32 recorded and timed on Apple M5. The 17 traces and 972 matched frames verify the repair locally. No TEST release. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Keep Lance, 00-R1, 02-R and the zero-failure rule. No previous gate accepted, Phase 08 or production work. Only TEST may receive a candidate after the mandated checks.

[CPU, frame times and heap](qa/phase-07/07P-perf.json) · [capture hashes](qa/phase-07/07P-media.json) · [D and earlier attempts](qa/phase-07/07P-regression.json). D failed voice, 20/21. The 21 commands are a local subset of the 16 acceptance groups, not the full release gate.

macOS 26.6, M5 via ANGLE Metal, Chrome 159.0.8154.113, WebGL2 Three r160. Node 24.24, Playwright 1.62.1, ESLint 9.39.1, TypeScript 5.9.3. Repeat `node tools/bike-audit/vela/compare.cjs OUT --lance-only` on original and patched copies. The new switch exposes the exact `trial('V',60)` used through a local wrapper, checked byte-for-byte against the original trial function. The default multi-trial run is unchanged. Full film, preset 0 tier 2, no adaptive scaling, 1280 × 720 DPR 1, actual 1792 × 1007, Skyline GP, four racers, same seeds. Paths can differ with frame timing. Five-second warmup then one 60 s sample per arm. Both 3,600 frames at 60.00 FPS. Frame p95 16.8 → 16.7 ms, p99 16.8 → 16.8 ms. Physics p95 0.2 ms each, submit 1.7 ms each. Draws p95 132 → 131, triangles p95 378,128 → 378,064. Geometries 121 → 122 with one cached glove-weight copy, textures 49. JS heap p95 60.63 → 67.77 MB. No GPU memory, soak or device claim.

Separate `node tools/bike-audit/vela/cost.cjs OUT`, 768 × 432, one warmup plus three batches of eight fixtures. 23,358 ticks per arm. Mean microseconds per wrapped call include clock overhead. Tick 5.977 → 6.028, bodyStep 2.154 → 1.824, contactPair 0.108 → 0.110, player pose 4.666 → 10.477, recover 5.486 → 11.289, mount 4.526 → 11.174. These samples overlap. Small differences can be timing noise. Poses cost more. No physical iPhone or Android available.

Matched films via contact-film.cjs on both traces with 768 × 432 viewport, 1075 × 604 source, 1440 × 624 composite, 972 frames, 24 fps. Encode `ffmpeg -framerate RATE -i film/%04d.jpg -r 24 -an -c:v libx264 -threads 5 -preset fast -pix_fmt yuv420p -crf 17 -movflags +faststart rider-RATE.mp4` at RATE 24 and 6. Decoded 972 and 3,888 frames per arm. IDs, ticks and stages match across the complete paired sequence. Local Lance-video-review.zip SHA-256 7eedfd5770555eed79fecd5fcbd185ffd95d5b9e76caa4eaba90bd3a8cce8aec. Open Lance-review.html after extracting. Playback, stepping and all 14 selectable still pairs tested in Chrome. Re-render from the scripts on another host if heavy local evidence is unavailable. Selectable comparison UI is external. Files in Git are the reports, eight memory records and the additional comparison switch only.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
