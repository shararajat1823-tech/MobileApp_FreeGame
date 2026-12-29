# AAA motorcycle directive

**29 December 2026 · 02-A.** The owner accepted Phase 01 as a technical baseline after verification of 01-E and Android CI and explicitly authorized Phase 02 defect instrumentation only. See the [scope and evidence plan](qa/phase-02/SCOPE.md). Earlier stops are historical. Keep open failures, 00-R1 and all phase gates. Stop for review before Phase 03.

**29 December 2026 · Phase 00 accepted as a technical audit only.** The [owner’s decision](CONVERSATION_CONTEXT.md) establishes [00-R1](TECHNICAL_DECISIONS.md). Three.js remains the primary candidate subject to controlled visual quality and performance benchmarks. All [failed, blocked and untested findings](KNOWN_DEFECTS.md) carry forward. Phase 01 was subsequently authorized for baseline reconciliation only.

**00-H · 29 December 2026.** The owner supplied [Super Master v3.0](super-master-v3/README.md). Apply the complete [technical standards](super-master-v3/standards/TECHNICAL_STANDARDS.md) and [execution protocol](super-master-v3/standards/EXECUTION_PROTOCOL.md) to each explicitly authorized phase. Retain all substantive [original requirements](super-master-v3/reference/ORIGINAL_MASTER_V2.txt), including Appendix A sections 28–29 on assisted steering and boost. V3 replaces historical phase numbering and automatic kickoff or continuation. Stop for owner approval after every phase.

The following 00-G instruction to await delivery is fulfilled. All restrictions remain in effect.

> Await the complete 80-phase AAA Super Master Development Package from the owner. This directive records enduring objectives. It grants no authority to draft the package, start development, run benchmarks, install tools, purchase assets, migrate engines or release the game.

## Permanent quality objectives

GameWePlay targets the website, Apple App Store and Google Play Store. Use MotoGP, RIDE 6 and The Crew Motorfest as quality references only. Use original or properly licensed content. Do not extract proprietary assets, circuits, interfaces or motion.

**First priority.** Develop one premium hero motorcycle, one realistic rider and one high-quality track before expanding the asset library. Judge the result in motion, at close range and under race conditions. Polygon counts alone cannot prove visual quality.

- **Human anatomy and motion.** Build a professionally constructed, anatomically realistic human mesh with clean topology, skeletal rigging and natural joint deformation. Use motion-capture-quality animation, inverse kinematics and articulated fingers that grip the handlebars and operate the controls.
- **Motorcycle and production.** Use detailed motorcycle geometry with independently moving mechanical components. Retain high-density editable sources in a Blender-compatible workflow and optimize runtime meshes and levels of detail for each target.
- **Handling and recovery.** Show believable acceleration, braking, cornering and body-weight transfer. Preserve sharp assisted turns without steering-only falls and fully functional boost mechanics. Make crashes physically believable through separation, landing, settling, rising, returning to the bike, lifting, remounting and safe rejoining.
- **Image quality and performance.** Aim for photorealistic physically based materials, lighting and environments. Target native 4K rendering on capable desktops and scalable graphics and performance on iOS and Android. Confirm resolution, effects, sustained frame times and thermal behavior on the relevant hardware.

## Standing rules

- Work on the existing `test` branch of `shararajat1823-tech/MobileApp_FreeGame`. Follow [AGENTS.md](../../AGENTS.md), [CLAUDE.md](../../CLAUDE.md) and [the checkpoint protocol](PROJECT_MEMORY.md). Restrict work to the authorized scope. Coordinate handoffs. Never overwrite another session's changes or use destructive Git commands.
- Preserve every existing game, route, saved-progress identifier, app bridge, signing setup and unrelated integration. Keep cross-platform compatibility in view. No engine migration without explicit approval. No credentials, signing material, account details, raw chat transcripts or secret-bearing logs in project memory.
- Use documented original or licensed assets with rights for the intended distribution. Preserve attribution. Do not assume payment, license, subscription or dependency approval.
- Verify the actual result. Record factual baselines, comparable captures, devices, controls, tests, failures and uncertainties. Never fabricate evidence. Compiling alone cannot demonstrate visual or motion quality. Maintain separate local, remote, deployed and accepted status.
- Validate game changes on TEST. Preserve the existing deployment controls. Never promote, merge to live, trigger a production workflow or publish to a store without explicit owner approval. A request to continue work does not authorize release.

## Intake for later phases

Follow the [permanent phase continuity protocol](PROJECT_MEMORY.md) before every phase. Use the [phase register](phases/README.md) to locate the supplied brief. Record its source date, prerequisites, acceptance criteria, authorization and scope in the live records. Distinguish proposed targets from approvals. Update progress, decisions and evidence with links. If the new instructions conflict with the protected workflow or introduce a material scope change, surface it before proceeding. Keep historical evidence and mark superseded directions explicitly.
