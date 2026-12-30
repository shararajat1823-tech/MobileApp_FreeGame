# Live checkpoint

Phase: 07
Checkpoint: 07-P17
State: 07-P · NOT READY · Lance race integration and rider repair
Next action: Run the registered suites, verify the final moving game and review pending evidence before publishing the authorized preview only.
Last confirmed remote SHA: 3419be2a9dcfb26ff79bf3994feedb25ea488e20

**07-P17** · Integrated the locked Lance with Moto Apex in an isolated candidate. Owner authorized a marked TEST-only preview with disclosed open cases after gameplay checks and the single shared WebKit container fix. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Owner permits a labelled TEST-only preview of the locked bike with disclosed open checks after playable verification, plus the single shared WebKit layout fix. The zero-failure acceptance rule, 00-R1, 02-R and other holds still apply. No phase acceptance, Phase 08 or production work.

The owner retains the full acceptance gate and authorized a temporary Blender 4.3.2 run. These are additional instructions after the [repair brief](phases/phase-07-P.md). No production or phase approval. [Reconstruction](qa/phase-07/race-07P.json) carries a patch against the parent. Join patch lines with LF and add a final LF, then use git apply --check and git apply in a disposable clean copy of that revision. Verify every SHA-256. The earlier H40 study input is unchanged. This checkpoint updates the eight memory records, this QA log and the reconstruction only.

Candidate changes web/index.html, web/arcade.css and tests/web/velocity-quay.test.cjs. Installs H40 glove and ground work plus G lift and heel corrections. Reuses existing original study materials, bay, moving links, rotor details, cockpit and two independent mirror feeds. Race distance, braking, view, player paint, gear controls and pause remain with the real game. The TEST grid uses a shared reduced Lance with separate skeletons. Quay shares the new finishes and moving details. Single underlying bike with six extra finishes. No additional model claims. Existing stock fallback retained.

Preliminary node tools/build-site.mjs web local-lance OUT/stage web 3419be2a9dcf, node tools/bike-audit/vela/ride.test.cjs OUT/stage and MOTO_QUAY_DIR=OUT/stage/test node tests/web/velocity-quay.test.cjs passed on the first integration. Subsequent edits include G recovery, clearer preview framing and two paint banks to correct portrait overflow. Recheck the final hash. WebKit froze desktop breakpoints when two inline-size containers nested on the shared home. Removing just the unused outer declaration restored 3 / 6 / 3 columns in isolation. Original Quay failure blocked the unused fallback. Test both one-pack outages, a combined outage and Retry.

R01 still lacks the approved A source. The official temporary Blender 4.3.2 run rebuilt 1,570 objects. Three audits each passed 21 checks. Three fresh exports matched one another. The reconstructed pack hash 9359cdf6a9e1a219a54cadbacdc4e33d667fe46d75797840e9e11a09701b6861 differs from approved 3dd5ddbf056507eb2d9a4c00c373431eabcea90cfcbbf0d4c1b20a3f67839f52. Eleven batches differ with 2.041 mm peak sampled surface difference. Keep approved bytes. External evidence archive Lance-R01-regenerated.zip SHA-256 2a9422fdf8ef58883b1d9ec94b07f9d5e4c2fc9fb26cf3675fbb77d11c1c8c3f. P4 still shows an exaggerated remount and intersections. Retain all historical failures.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
