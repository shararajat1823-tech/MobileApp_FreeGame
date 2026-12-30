# Live checkpoint

Phase: 07
Checkpoint: 07-P12
State: 07-P · NOT READY · controlled rider repair
Next action: Finish I and J, preserve superseded G and all other failures, then collect matched H40 timing. No site or APK publication.
Last confirmed remote SHA: e158c461f2dc4b305be9067b2e41c897751ef3f8

**07-P12** · H40 is independently recoverable from e158c46 and verified locally. H passed 21/23 commands. Shared voice release and WebKit menu layout failed. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Keep Lance, 00-R1, 02-R and the zero-failure rule. No previous gate accepted, Phase 08 or production work. Only TEST may receive a candidate after the mandated checks.

Fresh `git clone --single-branch --branch test` of GitHub with core.autocrlf=false and full history, followed by `node docs/aaa-motorcycle/qa/verify.mjs --remote` on a clean checkout at e158c461f2dc4b305be9067b2e41c897751ef3f8. Confirmed no changes to web, app, tests/web, workflows or agent rules since e9296f2. Recovered the H40 patch in that disposable clone and verified its SHA-256. Fresh motion, contact and overlap commands reproduced byte-identical sizes, digit ranges, contact checks and all 75 intersection snapshots. The offline TEST-layout copy using those index bytes and bundled images loaded Lance, accelerated past 65 km/h and accepted a camera switch in Chrome. No public deployment or installed app test.

[H40 recordings](qa/phase-07/07P-media40.json) and [test record](qa/phase-07/07P-regression.json). The new 972 verified frame sequence supersedes H32. Exact same frame IDs and stages as the original. The comparison viewer passed step, seek, speed and image checks at 1440 and 390 CSS widths. Local Contact-review.html and Lance-07P-videos.zip (SHA-256 bf3bd6fccc6f395a3a8f277eb3b6c7f9c7e4a27d8e9c8eff1bb5f983f9734b18) contain the new pair. Lower body alignment at frame 0435 and tank brace at 0456 improved. The recovery still shows a low twisted lift, high leg swing and stiff run. Intersections remain in the mounted geometry. This is not an unconditional visual pass.

H completed all 23 commands including 1,440 handling rows, no falls, 720 positive and 720 negative boost controls. Voice recorded 0.0415 residual with 0.3865 spoken. WebKit observed 3 home columns against 6 expected after resizing. Both failures were reproduced on original code. During the rolling checks the older H32 G run also timed out in the Ludo intro at line 1168. H40 H passed all intros. H32 G results are never counted toward H40. This checkpoint adds the latest hashes, run ledger, review and eight memory records.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
