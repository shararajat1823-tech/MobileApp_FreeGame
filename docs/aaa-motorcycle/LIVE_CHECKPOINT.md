# Live checkpoint

Phase: 00
Checkpoint: 00-C
State: partial
Last confirmed remote SHA: d0f1e03dca0b9e608cdae4f892a7339f0551163e

Verified Ultra, rain and published TEST against the unchanged game. Indexed 79 external evidence files and documented replay and test commands.

**Files.** CURRENT_TASK, LIVE_CHECKPOINT, HANDOVER, CHANGELOG, PHASE_PROGRESS, qa/EVIDENCE_00.md and qa/phase-00/{profiles.cjs,ultra.json,wet.json,test-parity.json,test-smoke.json,media.sha256}. See [evidence](qa/EVIDENCE_00.md) for commands and results.

**Results.** `profiles.cjs OUT ultra` and `profiles.cjs OUT wet` each recorded 3,600 frames. The first wet menu selector failed. Corrected the QA button to `mode0` and reran successfully. `smoke.cjs OUT --test` verified the TEST release and keyboard boost, and the remote browser fixture matched the main race code and 12 loaded assets. All nine external MP4s decoded. Mobile hardware remains untested. No game changes or deployment. Asset clearance, engine choice and future work remain open.

Next action: Complete the technical report, compare all five architecture options, record the owner approval gate and verify the final handover.

Only the [Phase 00 audit](phases/phase-00.md) is authorized. No runtime edits, engine migration, purchase, production release or Phase 01. The previous numbering is historical.

Resolve the checkpoint itself with the path-specific Git log in [project memory](PROJECT_MEMORY.md). The [receipt](qa/REMOTE_RECEIPT.md) records the most recent verified handoff and can trail a working checkpoint.
