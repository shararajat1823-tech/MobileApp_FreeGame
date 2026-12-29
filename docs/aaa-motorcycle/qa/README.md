# Evidence and recovery checks

Use Node.js and Git at the repository root. No package install is needed for this helper. Follow [the startup checks](../PROJECT_MEMORY.md) first. The helper reads Git and documents, never edits or pushes. Only `--remote` contacts the remote. A clean tree and network access are required for a positive remote result.

```sh
node docs/aaa-motorcycle/qa/verify.mjs
node docs/aaa-motorcycle/qa/verify.mjs --remote
```

The local check validates required files, links and consistency. The remote check additionally validates repository identity, branch, upstream, clean state, full history, matching GitHub tip, prior confirmed SHA, the latest checkpoint and any receipt. It prints commits since the checkpoint for manual review. Review any newer work before acting. A successful check verifies recoverability of records only. It cannot prove permissions to write, deployment, a functioning game or owner acceptance.

For Phase 000 only, add `--setup` to compare the tracked tree with the pre-memory baseline. This option intentionally fails after game development changes the tree. Use the normal checks for ongoing sessions. See [Phase 000 checks](PHASE_000.md) and [remote receipt](REMOTE_RECEIPT.md).

## Recover Super Master v3.0

From a clean full-history checkout of `test`, run the remote check above. Then verify the [package](../super-master-v3/README.md) separately. The existing Node helper checks project records. It does not check all package bytes. Preserve file endings at checkout with `git clone --config core.autocrlf=false` as in [project memory](../PROJECT_MEMORY.md). The CSV has CRLF endings and the supplied template and V2 source contain trailing spaces.

Run these read-only checks from the repository root. On macOS, use `shasum -a 256` in place of `sha256sum`.

```sh
(
  set -e
  cd docs/aaa-motorcycle/super-master-v3
  printf '%s  SHA256SUMS.txt\n' b66552f5f8d72398d0d7cdfbfd43f1fcadfa6368c0e71933a2e1e08005027d3e | sha256sum -c -
  sha256sum -c SHA256SUMS.txt
  test "$(git ls-files -- . | wc -l)" -eq 90
  test "$(git ls-files -- 'phases/phase-*.md' | wc -l)" -eq 80
  for n in $(seq 1 80)
  do
    id=$(printf '%02d' "$n")
    grep -Fq "(phases/phase-$id.md)" README.md
    grep -q "^# Phase $id " "phases/phase-$id.md"
  done
)
```

Expect the manifest itself and all 89 listed files to pass. All 80 linked briefs must be readable. Stop on mismatch and check checkout conversion and the [verified receipt](REMOTE_RECEIPT.md) before asking the owner to resolve a missing or changed source. Do not edit or regenerate the package.

For authorized work use the [QA template](../super-master-v3/QA_REPORT_TEMPLATE.md) with the [execution protocol](../super-master-v3/standards/EXECUTION_PROTOCOL.md) and [technical standards](../super-master-v3/standards/TECHNICAL_STANDARDS.md). Record implementation, measured evidence, remote state, deployment and owner approval separately.

## Phase 00 technical audit

Read the [main report and engine comparison](PHASE_00.md), [engineering appendix](TECHNICAL_00.md) and [capture and benchmark guide](EVIDENCE_00.md). Hardware and approval limits are part of the record. Use the separate media archive for the exact runtime captures.

## Repeatable verification

Use a fresh authorized full-history checkout on test for handoff rehearsal. Do not copy local caches, untracked files or old session messages. Run the remote helper, identify the active task and checkpoint from disk, inspect recent commits and confirm the exact next authorized action. Check the previous SHA against Git history. If the last push occurred before a receipt was written, verify the newer checkpoint first. A receipt-only update must never change task state.

## Future QA records

Store small text records under `qa/phase-<number>/`. For each check include ID, scope, exact commit, baseline and candidate, commands, seed or scenario, expected and actual results, status and failures. For gameplay include real device/browser/OS/GPU, renderer, preset, actual drawing buffer, controls, track, weather, time, opponent count, duration and frame statistics where relevant. Retain comparable, unedited images and continuous motion evidence at normal and reduced speed. Use approved artifact storage for large media and link only accessible, non-secret references. Mark inaccessible evidence unverified. Never present a loading screen, a mock image or a compilation result as visual approval.
