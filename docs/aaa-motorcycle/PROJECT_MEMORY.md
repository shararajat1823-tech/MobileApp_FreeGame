# GameWePlay motorcycle project memory

Start here for any account working on Moto Apex (route `velocity-x`). Shared state lives in [MobileApp_FreeGame on test](https://github.com/shararajat1823-tech/MobileApp_FreeGame/tree/test). A fresh authorized checkout with full history is sufficient. No chat transcript, machine path, private key or account token belongs here.

## Resume before editing

1. Read the root [AGENTS.md](../../AGENTS.md), [CLAUDE.md](../../CLAUDE.md) and any instructions under your target path. Check `git rev-parse --show-toplevel` and `git status --short --branch --untracked-files=all`. In nested clones, check the exact root. Inspect fetch and push destinations privately and redact credentials. Both must identify `github.com/shararajat1823-tech/MobileApp_FreeGame`.
2. Only use the existing `test` branch tracking `origin/test`. For a new environment use `git clone --branch test --single-branch https://github.com/shararajat1823-tech/MobileApp_FreeGame.git` in an empty location. Do not switch a dirty checkout, touch production or discard unpushed work. A missing remote branch, unexpected remote, detached head or conflicting instructions require resolution first.
3. Run the following at the repository root. Fetch updates tracking data. It does not integrate files. If network or permissions fail, label the remote state unverified. Do not publish on a stale assumption.

```sh
git branch --show-current
git rev-parse --abbrev-ref --symbolic-full-name '@{upstream}'
git fetch origin test
git rev-parse HEAD origin/test FETCH_HEAD
git rev-list --left-right --count HEAD...origin/test
git log -6 --oneline origin/test
git log -1 --format=%H origin/test -- docs/aaa-motorcycle/LIVE_CHECKPOINT.md
```

4. The counts are local-only then remote-only. At `0 0` check that HEAD, origin/test and FETCH_HEAD agree. If only behind and clean on test, use `git pull --ff-only origin test` and recheck. If ahead, diverged, dirty or another session is active, inspect `git diff`, `git diff --cached` and `git log --left-right --oneline HEAD...origin/test`. Preserve work. Stop conflicting edits and coordinate ownership. Use `git show origin/test:docs/aaa-motorcycle/LIVE_CHECKPOINT.md` to inspect remote state without overwriting anything.
5. Read [current task](CURRENT_TASK.md), [checkpoint](LIVE_CHECKPOINT.md), [handover](HANDOVER.md), [progress](PHASE_PROGRESS.md), [owner context](CONVERSATION_CONTEXT.md) and [change history](CHANGELOG.md). Check intervening commits, decisions, defects, asset obligations and applicable phase and QA records. Treat a stale checkpoint or a mismatch with code as a finding. Verify affected claims and resume only the first unfinished authorized action. A pending brief is a stop, even if older records propose a next step.

## Save small recoverable changes

- Use one writer at a time. Record the phase, short subtask, scope, new instructions and observed remote base before a substantial edit. Save after a separable change, after meaningful testing, before a risky step, before an account switch and when pausing. For long tasks split the next verifiable slice early. A time or quota warning is a reason to checkpoint immediately, even mid-phase.
- Update CURRENT_TASK and LIVE_CHECKPOINT together. Give each checkpoint a unique ID. Record done, partial, untested, exact changed paths, decisions, commands, expected and observed results, errors, blockers, evidence, last confirmed remote SHA and **one exact next action**. Update HANDOVER and PHASE_PROGRESS at milestones, and CHANGELOG for each checkpoint. Record decisions, defects, licenses and QA when affected. Separate implementation from verification. Do not hide a failed test. A partial checkpoint must be safe on TEST. Keep unsafe work isolated from runnable paths and record how to recover it safely.
- Review `git status --short --branch -uall`, file contents, sizes, licenses and test results. Stage named paths only. Inspect `git diff --cached --stat`, `git diff --cached` and `git diff --cached --check`. Exclude secrets, unrelated files, local captures and unlicensed sources. Commit a small coherent unit with the phase and checkpoint ID. Never wait for phase completion.
- Fetch again before publishing. Require the remote to equal the recorded base. Check `git log --oneline origin/test..HEAD` for unexpected commits. With authorization, push only `git push origin HEAD:refs/heads/test`. A connected GitHub account may submit an equivalent reviewed tree on the verified parent and advance **test only** with the expected old SHA and force disabled. Compare file trees and fast-forward only a clean checkout. No force push, automatic conflict resolution, destructive reset or branch deletion.
- On a race or rejected update, preserve work and report the competing head. If write access is unavailable, keep the scoped diff and test evidence, mark it **local only**, and use the supported review path targeting `test` with owner approval. Never create a new branch or route changes to live to bypass access. An unmerged review is a separate recovery source. Give its URL and required approval explicitly.
- Fetch and verify after publication. Compare the intended SHA, `git rev-parse origin/test` and `git ls-remote origin refs/heads/test`. Inspect the remote checkpoint and changes. Record the confirmed SHA in the next checkpoint or a verification receipt and give it to the owner. Distinguish local, pushed, CI, deployed TEST and approved release. A commit cannot contain its own final SHA. The path-specific log above identifies the latest checkpoint commit, even after a receipt-only commit. Always inspect newer remote commits too.

## Scope and boundaries

The owner wants a high-fidelity motorcycle game for web, Apple App Store and Google Play. These are targets. The current approved workflow is TEST first. Keep the existing application and all other games working. No engine migration or production release without explicit approval. See [existing racing notes](../VELOCITY_TEST.md) and [historical audit](../bike-racing/qa/phase-01/README.md). Those records predate the new roadmap.

The protocol relies on a session actually saving its work. No background daemon, periodic job or chat synchronization is installed. Abrupt loss can destroy everything since the last remote save. Keep important reasoning, reproducible evidence and the next action in the repository, excluding private conversation content.
