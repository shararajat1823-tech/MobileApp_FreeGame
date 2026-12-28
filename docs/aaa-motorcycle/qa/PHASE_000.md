# Phase 000 verification · 28 December 2026

Scope is project recovery. The pre-memory game revision is `081902cc545b3494839bf27b78c6a29f01a31686`. The separate earlier [inspector check](../../bike-racing/qa/phase-01/inspection.md) passed locally in Chrome before the memory work. No new visual or gameplay approval is implied.

## Rehearsal from a clean environment

From a different empty folder, using a full-history clone and the same authorized repository, run the following. The first checkpoint predates the verifier. Use the last two commands once 000-B is available.

```sh
git clone --branch test --single-branch --no-tags https://github.com/shararajat1823-tech/MobileApp_FreeGame.git
cd MobileApp_FreeGame
git status --short --branch
git rev-parse HEAD origin/test
git rev-list --left-right --count HEAD...origin/test
git log -2 --oneline
git log -1 --format=%H origin/test -- docs/aaa-motorcycle/LIVE_CHECKPOINT.md
git diff --exit-code 081902cc545b3494839bf27b78c6a29f01a31686 HEAD -- web app tools tests .github
node --check docs/aaa-motorcycle/qa/verify.mjs
node docs/aaa-motorcycle/qa/verify.mjs --remote --setup
```

| ID | Expected | Observed |
| --- | --- | --- |
| R1 | Retrieve a remote checkpoint without the previous workspace. | PASS. 000-A resolved to `9619396f7fde99e1698ee11f9d5cb4842e992979` in a separate clone on test. Both counts were zero. |
| R2 | Recover the active task from files alone. | PASS. CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER identified 000-A, partial setup and the remaining registers and verification. The next authorized task was recoverable. |
| R3 | Preserve the original repository instructions and runtime. | PASS for 000-A. Original instructions were retained as a prefix. The scoped Git diff was empty. Use the setup check and receipt for the final revision. |
| R4 | Detect missing records, mismatched task state and unexpected Git state. | Run the local and remote verifier and review the observed results in the [receipt](REMOTE_RECEIPT.md). |
| R5 | Independent second account login or unforeseen termination. | UNTESTED. A separate clone tests the available recovery data. It cannot certify another person's account access or unsaved work. |

## Publication and scope

The authoring session used GitHub's connected repository operations to create a commit on the verified parent. Before advancing test, it fetched the candidate object, compared every changed file byte for byte and inspected `git diff --check` and the path list. The update required the expected previous SHA with force disabled. The clean local checkout used `git pull --ff-only origin test`.

The existing website trigger watches `web/**`. Documentation checkpoints do not refresh the website. The existing Android workflow can run for any push on test. No production workflow was requested. This setup assumes authorized GitHub access, Git and a full history. The optional verifier uses Node's built-in modules only.
