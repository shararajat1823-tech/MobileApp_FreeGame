# UI acceptance and zero-failure contract
Apply existing V3 and V3.1 contracts in full. Each UI package defines stable case IDs before implementation; keep an exact denominator and historical attempts. Screen coverage is not proof of gameplay correctness. Required checks below are cross-cutting and apply where relevant; mark nonapplicable with reason approved in scope, not silently skipped.

| ID | Gate | Evidence / expected |
|---|---|---|
| UQ01 | Real feature binding | Every control maps to actual handler/state; absent features labelled or not shipped |
| UQ02 | Route/lifecycle | Back, cancel, retry, exit, replay, refresh, deep link and native events work exactly once |
| UQ03 | Responsive | 320–430 phone widths, landscape, tablet, desktop; no overflow or hidden critical controls |
| UQ04 | Accessibility | Contrast, focus, labels, keyboard, touch, reduced motion, text zoom; manual review |
| UQ05 | Visual quality | Matching actual before/after screenshots, no clipping, readable HUD; owner signoff |
| UQ06 | Real motion | Actual game normal and slow video, no scripted stand-in |
| UQ07 | State integrity | Selection, score, settings, result and race telemetry match authoritative data |
| UQ08 | Performance | Matched hardware/preset/resolution; cold/warm entry, p50/p95/p99, memory, render/draws and input response |
| UQ09 | Error/offline | Missing model, service worker update, cold restart, recover or exit safely |
| UQ10 | Compatibility | Real supported browser/device, installed Android/iOS checks distinct from emulation |
| UQ11 | Protected product | Other games, existing IDs, saves, signing, physics, bridge and production unchanged except explicit scope |
| UQ12 | Recovery | Remote checkpoint, raw evidence hashes, durable source access, independent checkout |
| UQ13 | Full regression | Existing mandatory tests, new UI tests and three consecutive complete successful cycles after last correction |
| UQ14 | Deployment | Only when authorized: actual TEST release/asset/cache/Android CI verified; production unchanged |
| UQ15 | Acceptance | All mandatory checks pass, no missing evidence, owner visual approval; stop |

Run targeted tests after every change, then full applicable suites (1,440 steering cases, 720 positive and 720 negative boost, six recovery progressions, seven diagnostics, complete browser/PWA/gameplay, shared Node, lint/types/build and Android CI per existing contract). Use exact original assertions; no hidden timeout inflation, reduced visual quality, manipulated clocks, skip or fabricated evidence. Distinguish negative-control detection from failure. Retain global 02-R failures and all 07-P gaps until actually repaired and validated. No global pass claim based on scoped pass. If hardware, rights, archive or authorization is absent, record BLOCKED/UNTESTED and stop affected work. Three complete consecutive passes on the final unchanged candidate; not three selected passing subtests. If test infrastructure is flaky, isolate root cause, preserve attempts, correct only within scope; no endless retries. Keep proposed UI metrics separate from actual measurement.

Final report: GitHub TEST SHA, actual TEST release, Android CI, total/exec/pass/fail/blocked/untested, three full cycles, global status, production, readiness, actual evidence links, source/rights, defect assignments, exact next action and owner approval state. Independent visual review remains distinct from technical checks.
