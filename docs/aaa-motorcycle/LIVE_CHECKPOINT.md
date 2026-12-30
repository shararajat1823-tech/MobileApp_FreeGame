# Live checkpoint

Phase: 07
Checkpoint: 07-P19
State: 07-P · NOT READY · Lance race integration and rider repair
Next action: Finish the three post-layout regression cycles, isolated timing, room repeats and replacement public recording. Keep R01, P4 and R09 open.
Last confirmed remote SHA: 7a9e7a05b224b0f4b99fb70000ee5a0e002b5228

**07-P19** · Verified the deployed Lance TEST preview and Android CI at 7a9e7a05b224b0f4b99fb70000ee5a0e002b5228. No production change. Acceptance remains open. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Owner permits a labelled TEST-only preview of the locked bike with disclosed open checks after playable verification, plus the single shared WebKit layout fix. The zero-failure acceptance rule, 00-R1, 02-R and other holds still apply. No phase acceptance, Phase 08 or production work.

[Public verification log](qa/phase-07/07P-public.json) includes local staged controls and the separate public Chrome sessions. Site https://gameweplay.com/test/#velocity-x. Select Lance beside the original six paint choices, then Citron. Use the camera control twice for the live cockpit. Chrome on macOS with an Apple M5, 390×844 touch emulation and 1440×900 desktop. No physical phone claim. The updated menu fits eight staged sizes. [Website workflow](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52839762257) and [Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52839762293) passed.

Verified public HTML, service worker, CSS and motorcycle pack by comparing downloaded bytes with tools/build-site.mjs output for the release SHA. Production root fingerprint and live SHA match the values recorded at P18. A fresh full-history test clone had zero divergence, verified the new checkpoint via node docs/aaa-motorcycle/qa/verify.mjs --remote, matched the four changed sources and bike bytes and passed all seven diagnostic unit tests. Public node tools/bike-audit/vela/ride.test.cjs --test RELEASE and MOTO_EXPECT_SHA=RELEASE node tests/web/velocity-inspection.test.cjs --test passed. Real offline reload, both camera taps, brake, portrait Quay, orbit, mount, saved build and exit verified. Replayed the original handling and four-player browser checks from a local staging tree with the four served files substituted. 1,440 cases, zero falls, 720 boost requests and 720 controls. Four-player completion succeeded in the local fake transport, not a real online room.

Preliminary regressions retained. Shared WebKit now passes the home grid and stops on a trailing newline in the unrelated Play label. Parallel failures include a missing animation sample, an audio release assertion and a room recovery timeout. No unrelated game or test alterations. First public film acquired out-of-order frame timestamps under contention. Encoding rejected it. Repeat in isolation. Independent still checks for desktop and touch succeeded. No production or phase approval. Eight memory records, this log and public evidence only. The TEST service worker should retain P18 while later docs commits advance origin/test.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
