# Phase 01 · Baseline reconciliation

**29 December 2026 · Owner authorization.** The owner accepted package registration 00-H and explicitly authorized [Phase 01 only](../../super-master-v3/phases/phase-01.md). The supplied brief remains immutable. Its initial authorization flag describes registration. The owner supplement calls for the following additional evidence on the current game without dependence on the owner's Mac.

- Inspect human anatomy, topology, skin, bones, posture, movement, contacts and recovery. Inspect motorcycle structure, materials and mechanics, physical response and crash independence. Explain visible limitations with source locations.
- Compare actual lighting, resolution, shadows, reflections, textures, frame timing, memory and geometry. Cover desktop and mobile, AI, boost, camera, audio, lifecycle, licenses and production resources.
- Run the game and retain reproducible front, side, rear, detail and wireframe views of both subjects. Show launch, riding, both turns, sharp steering, boost, walking, crashing and remounting with normal and slow playback where supported.
- Report measured value, proposed target, gap, method, evidence, later phase and status. Provide raw evidence, GitHub links, independently verified recovery, confirmed remote SHA and Phase 02 recommendation. Retain failed, blocked and untested results.
- Continuous checkpoints on existing `test` only. No gameplay edits, new instrumentation in the product, asset redesign, purchases, tools installation, migration, changed architecture, production release or automatic continuation. Stop for owner review. Preserve [00-R1](../../TECHNICAL_DECISIONS.md), [standards](../../super-master-v3/standards/TECHNICAL_STANDARDS.md), [protocol](../../super-master-v3/standards/EXECUTION_PROTOCOL.md) and [V2](../../super-master-v3/reference/ORIGINAL_MASTER_V2.txt).

## Acceptance plan

| ID | Expected result and fixed comparison |
| --- | --- |
| A1 | Recover 00-H. Compare the audit and registration revisions to GitHub and the published TEST release. Account for all changed code and assets. |
| A2 | Reuse unchanged inventories. Reproduce the seven rider poses, 270-tick straight, slalom, hairpin and braking traces and existing full-surface crash probes. Preserve discrepancies. |
| A3 | Map input through output and trace both riders, six impacts, recovery, boost, turns, three laps and result. Retain timestamps, viewport, seeds and close-up evidence. |
| A4 | Measure real callback cadence and load separately from manual camera or capture work. Keep identical preset and hardware for repeats. Separate historical and current configurations. |
| A5 | Run available web build, existing checks for controls, saves, race state, offline behavior and unrelated routes. Check Android compatibility and record missing hardware. No runtime changes. |
| A6 | Link raw results, report limitations and recover the final checkpoint from a clean independent clone before review. |

## A1 · Verified starting state

`5a716e4c54807e1eb8091986c10d2157cd7cc04e` is the receipt for [00-H](https://github.com/shararajat1823-tech/MobileApp_FreeGame/commit/411cbc93d5947c80736a9a22056dada0024f7200). The [audit](../EVIDENCE_00.md) sampled `678a8eb85a7c16bbbd6f4b3fb8182333e2f25d15`. No differences outside motorcycle records and agent instructions since `081902cc545b3494839bf27b78c6a29f01a31686`. Web tree `13b677707507259e931b34ede4198f734595285a`, app tree `ddff9fe23dc576995253f01e6902fe3a5057c1bb`. The 24-file [inventory](../../../bike-racing/qa/phase-01/assets.json) reproduced byte for byte. No asset or dependency delta.

[TEST](https://gameweplay.com/test/#velocity-x) returned `test-081902cc545b3494839bf27b78c6a29f01a31686-7be03b7`. [Workflow](../../../../.github/workflows/test-site.yml) watches `web/**`. [Pages](../../../../.github/workflows/pages.yml) checks out test separately and [stages](../../../../tools/build-site.mjs) a test flag, badge and service worker stamp. Documentation commits do not advance the website stamp. [Observed source and all 12 assets](test-verification.json) match the Phase 00 hashes. The complete TEST HTML and worker also matched local staging via `cmp`. Their SHA-256 values were `7b1a42e77e0888322bfdf95ed00faa5d3653ac09501825faf21b1f68dff8c439` and `3dc86808d968d3925f52fdc1197f42536cfd970e564be2e2eb1b1fb8a3e1ed66`. Only a local staging directory was built. No deployment requested.

```sh
git fetch origin test
git rev-parse HEAD origin/test FETCH_HEAD HEAD:web HEAD:app
git rev-list --left-right --count HEAD...origin/test
node docs/aaa-motorcycle/qa/verify.mjs --remote
git diff --exit-code 081902cc545b3494839bf27b78c6a29f01a31686 HEAD -- . ':!docs/aaa-motorcycle/**' ':!AGENTS.md'
node tools/bike-audit/assets.cjs | cmp - docs/bike-racing/qa/phase-01/assets.json
node --use-env-proxy docs/aaa-motorcycle/qa/phase-00/verify-test.mjs
# Use a new disposable output path. The site builder replaces that directory.
node tools/build-site.mjs web 7be03b7 "$OUT/staged" web 081902cc545b3494839bf27b78c6a29f01a31686
node --test tests/web/{arcade.test.cjs,pwa-contract.test.js,firebase-peer.test.mjs,voice-codec.test.mjs,arrow-engine.test.js,brick-engine.test.js,climb-engine.test.js}
npm run lint
npm run typecheck
```

The last two checks require the ESLint and TypeScript versions declared in [package.json](../../../../package.json). Neither executable was available here. No package lockfile, local Android SDK, attached phones or iOS toolchain established. No setup or dependency downloads authorized. The seven Node test files passed. Retain the prior [Mac results](../EVIDENCE_00.md) separately.
