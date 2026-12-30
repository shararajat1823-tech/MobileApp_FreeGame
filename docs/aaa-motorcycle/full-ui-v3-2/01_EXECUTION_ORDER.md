# Full visual and UI execution order
The exact formal phase sequence is unchanged. See `reference-v3-1/01_EXECUTION_ORDER.md` and `reference-v3-1/08_PHASE_ORDER.csv` for all 80 formal phases, predecessors, reasons and targets. This companion adds early design reviews to avoid leaving the entire visual experience until the end.

| Order | Work | Why now | Stop gate |
|---|---|---|---|
| 1 | Current 07-P18 continuation | Preserve already authorized Lance study integration, rider corrections and preview scope | Verify release and remaining tests; retain all open gates; no Phase 08 |
| 2 | Phase 02 closure then 03–06 | Correct global regressions and establish renderer, asset pipeline, 4K presets and measurements | Mandatory checks pass; explicit acceptance |
| 3 | UI-A early design review (UI01–02 + clickable journey concept) and optional V-A | Lock complete player journey and look before creating polished assets | Separate authorization, no shipped changes, owner style choice |
| 4 | Phase 07 revalidation, 08–17 | Deliver the hero motorcycle, surface materials and mechanics | Bike quality gate |
| 5 | 18–28 | Build realistic human geometry, rig and contact | Human mesh gate |
| 6 | Optional V-B and UI-B integrated visual prototype | See a coherent bike + rider + track + interface before finishing all physics | Separate authorization; isolated real renderer, no formal phase credit |
| 7 | 29–45 | Natural animation foundation for real intro, riding and recovery | Animation gate |
| 8 | 46–59 | Real handling and recovery provide truthful state for HUD and effects | Dynamics gate |
| 9 | 60–69 | Final track, landscape, lighting, weather, audio, AI, camera | Real environment and racing dependencies |
| 10 | 70–72 with UI03–08 | Full entry, garage, customization, rider and track selection | Real state and assets; no fake options |
| 11 | 73 with UI11–13, 17 | Full HUD, touch controls, pause/settings and recovery UI | Input/telemetry and responsive gate |
| 12 | 74 with UI09–10 | Loading and cinematic grid bind to validated race state | Actual launch, skip and retry |
| 13 | 75–76 with UI14–15 | Finish and results rely on actual scoring and progression | Single result, data correctness |
| 14 | 77 with UI13,16,17 | Replay, restart, navigation and lifecycle | Real complete journey |
| 15 | 78–80 with UI18 | Expansion only after hero gates; global QA, platform and release evidence | Zero failed mandatory cases, 3 complete passing cycles, owner approval |
| 16 | Separate production/store approval | Website, iOS and Android release only when approved | No automatic production release |

UI-A/UI-B and V-A/V-B are optional isolated previews, not formal phase acceptance. No phase or preview automatically starts; verify dependencies and owner authority. For UI-B do not fabricate unavailable race states: wireframe or prototype-only screens clearly labelled; use real live inputs on an isolated staged race where permitted. Do not redesign unrelated games. New UI screens are permitted only where an existing feature supports them or owner separately authorizes a new feature. If a formal gate is blocked, save a checkpoint and ask for the missing prerequisite; no bypass by relabelling. Prior 07-P17 limited labelled TEST preview authority is not general permission to publish failed candidates or accept any phase.
