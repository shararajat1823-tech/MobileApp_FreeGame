# Live checkpoint

Phase: 01
Checkpoint: 01-B
State: In progress. Pose, handling and road probes reproduced.
Last confirmed remote SHA: 6cdc98b39d97c6f08eef3e57d14d89c05421137d
Next action: Capture local studio views and race evidence and compare them with the verified TEST recording.

**29 December 2026 · Moto Apex · test.** Owner accepted registration 00-H and authorized [Phase 01](super-master-v3/phases/phase-01.md) only. Keep [00-R1](TECHNICAL_DECISIONS.md), the game and the package unchanged. No Phase 02, installation, acquisition or release.

[Replicated the Phase 00 fixtures](qa/phase-01/PROBES.md). The full rider and inventory data and four isolated handling traces match. Grip motion and road clearance still fail.

PASS for the [01-A source checks](qa/phase-01/SCOPE.md), seven poses, four handling fixtures and three surface traces against verified TEST bytes. FAIL for product clearance and grip. All five browser regression suites exceeded default waits on software GL. Retry separately and record outcomes. Motion, profile, application checks and report remain pending. No hardware or rights claims.

**Changed paths** under `docs/aaa-motorcycle/` — `CURRENT_TASK.md`, `LIVE_CHECKPOINT.md`, `HANDOVER.md`, `CHANGELOG.md`, `KNOWN_DEFECTS.md`, `PHASE_PROGRESS.md`, `qa/phase-01/PROBES.md`, `qa/phase-01/contacts.json`, `qa/phase-01/mesh.json`. The SHA above is the verified parent. Fetch and run `node docs/aaa-motorcycle/qa/verify.mjs --remote` to resolve this checkpoint. See the [handover](HANDOVER.md), [change history](CHANGELOG.md) and [receipt](qa/REMOTE_RECEIPT.md). Earlier checkpoint records are retained in Git history.
