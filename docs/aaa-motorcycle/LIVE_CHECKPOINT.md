# Live checkpoint

Phase: 07
Checkpoint: 07-P18
State: 07-P · NOT READY · Lance race integration and rider repair
Next action: Check public TEST release SHA, asset hash, active race, offline, deployment and Android CI. Finish the regression and timing ledgers. Recover from a fresh clone.
Last confirmed remote SHA: 0423b25c54e9c771b9d1c4b3e1b4bc45ed9bc9fc

**07-P18** · Owner-authorized TEST visual preview of Lance in Moto Apex with rider corrections and six new finishes. Playback verified locally. Production, acceptance and Phase 08 remain on hold. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Owner permits a labelled TEST-only preview of the locked bike with disclosed open checks after playable verification, plus the single shared WebKit layout fix. The zero-failure acceptance rule, 00-R1, 02-R and other holds still apply. No phase acceptance, Phase 08 or production work.

Scope follows the additional owner authorization at 07-P17. The locked model remains unchanged. Only the TEST build selects Lance, with a marked preview, matching grid, workshop, rolling tyres, moving roller chain, auxiliary lighting, paired mirrors and cockpit. The ordinary channel retains its original model. Keep the approved one-line home CSS repair. The eight memory records, this report, license log, [rider metrics](qa/phase-07/07P-road-rider.json), [matched frames](qa/phase-07/07P-road-media.json), web/index.html, web/arcade.css and tests/web/velocity-{browser,quay}.test.cjs are included.

Final web/index.html SHA-256 14a2c3568f78c93887fb16e925b5c808e6c1c95b3b8a1357494ae14bfdca1d44. The capture candidate 51ab24503b12a727e7567c5e5804980b1eeb46aeb93ac38fd9bb9c4058cab1db differs only in the final CSS for compact menus. Paired 972-frame capture and five decodes succeeded. Recheck the final code. Local Chrome, Apple M5. The final staged build passed extended MOTO_QUAY_DIR=OUT/stage/test node tests/web/velocity-quay.test.cjs, MOTO_RACE_DIR=OUT/stage/test node tests/web/velocity-browser.test.cjs and node tools/bike-audit/vela/ride.test.cjs OUT/stage, including both sets of six finishes, startup, tuning, AI, replay, frozen links, four views, independent mirror feeds, braking, dual outage, offline, laps, podium and retry. All menu controls fit at eight viewport sizes from 320 to 1440 CSS pixels after correcting grid track sizing.

Local gate status pending the full runs. P1 improved 256.015 to 6.362 mm, P2 improved 0 to 30 active finger joints. P3 worst grip entry increased from 5.691 in H40 to 9.009 mm during right approach, inside the 10 mm check. P4 still fails visual posture and intersections. P5 footage is evidence only. R01 source remains blocked. Prior regressions retained. Deep lean can crop one hand and some projected AI names overlap. No real phone or native 4K claim. No source substitutions or independent bike design claims. Production before deployment 7be03b749a71b583e05019fb57f2e7beb0f2406a, root SHA-256 3711e5e6562e31d392b692b72f3b24379079bdb854e433ac62178098e69985a7.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
