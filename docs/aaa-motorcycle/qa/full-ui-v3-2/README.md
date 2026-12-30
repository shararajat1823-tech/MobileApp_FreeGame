# Moto Apex V3.2 registration checks

**V32-REG · 31 December 2026 · documentation only**

The [owner’s registration request](../../full-ui-v3-2/05_REGISTER_PROMPT.md) adds a [proposed execution order](../../full-ui-v3-2/01_EXECUTION_ORDER.md) and [18 UI work orders](../../full-ui-v3-2/UI_WORK_INDEX.csv) to the [80 registered phases](../../super-master-v3/README.md). Registration leaves the game, dependencies, assets, deployment settings and production untouched. It grants no UI-A, UI-B, phase or release approval. Any separately authorized preview has its own scope and evidence.

## Which checkpoint governs

The supplied [V3.2 resume note](../../full-ui-v3-2/07_CURRENT_STATE_AND_RESUME.md) describes 07-P18. The embedded V3.1 index records 07-P16. Preserve both snapshots. At registration, local `test` and its tracking ref pointed at the 07-P20 receipt `028d797b9f700e5fda66ef0d3c92f7c5938668e6`. The [07-P20 report](../phase-07/RIDER.md#07-p20) at `f50eeff34c7162893eb7ab101c49e9b22a68c8a3` records the TEST preview and Android CI for `7a9e7a05b224b0f4b99fb70000ee5a0e002b5228`. These are historical results. This registration made no deployment or device checks.

- **07-P stays NOT READY.** Of 16 groups, 15 ran, 12 passed, P4, R08 and R09 failed, R01 was blocked and none were untested. Preserve the locked Lance and the limited labelled TEST exception. Recovery posture, room timing, shared regressions and the original Blender source remain open.
- **[02-R](../phase-02/CLOSURE.md) stays open.** Retain 1,501 passed, 2 failed, 1 blocked and 3 untested. Keep [00-R1](../../TECHNICAL_DECISIONS.md), the deferred phases and the [zero-failure gate](../../PROJECT_MEMORY.md#zero-failure-gate-for-all-80-phases). No Phase 08 or production approval. Use [current progress](../../PHASE_PROGRESS.md) for later changes.

## Source identity and preservation

[verify.py](verify.py) reads local files with Python’s standard library. It pins each manifest, checks each named file, rejects missing, extra or repeated entries and compares the nested original with [registered V3](../../super-master-v3/README.md). With both external sources supplied it also checks the ZIP digest, unique member paths and contents, plus the standalone order against `01_EXECUTION_ORDER.md`. It never extracts or rewrites the archive.

| Source | SHA-256 | Coverage |
| --- | --- | --- |
| `GameWePlay_Visual_First_Full_UI_V3_2.zip` | `4f877e53f0d435cc8c416b803db03c3a04f0455cdc5adee78a038eeab339ded7` | 210 files |
| `GameWePlay_Full_UI_Execution_Order.md` | `00f58d0e1c39c5bf4a26467f2fdd5abf0c431730967e944ddbbba33ae6c08fd6` | Identical to the bundled order |
| [V3.2 manifest](../../full-ui-v3-2/SHA256SUMS.txt) | `4547da79046cc75688c119465a8dec4e679d53384e253603df9400689e6ca16f` | 209 entries |
| [V3.1 manifest](../../full-ui-v3-2/reference-v3-1/SHA256SUMS.txt) | `ff2cda28a941205150ff5aae914d797e39ba03c062ca60e6bd7ffc97e4d8d33a` | 180 entries |
| [Original V3 manifest](../../full-ui-v3-2/reference-v3-1/reference-v3-original/SHA256SUMS.txt) | `b66552f5f8d72398d0d7cdfbfd43f1fcadfa6368c0e71933a2e1e08005027d3e` | 89 entries plus the manifest match all 90 registered files |

Each manifest excludes itself. The 478 entries overlap across editions. Preserve the exact bytes in `full-ui-v3-2/`. `UI_WORK_INDEX.csv` has 18 CRLF endings and one final LF. Both nested phase CSVs have 81 CRLF endings each. In the nested original, `QA_REPORT_TEMPLATE.md` retains one trailing space on lines 7–10 and 16–20, and `reference/ORIGINAL_MASTER_V2.txt` retains two on lines 5–7. Do not normalize these files or regenerate their checksums. Investigate any other whitespace findings separately.

## Repeat from another account

Use one authorized writer. Read the root instructions and follow [project recovery](../../PROJECT_MEMORY.md#resume-before-editing) with a clean full-history `test` checkout and `core.autocrlf=false`. Check the remote identity, fetch `origin/test`, verify alignment and review intervening commits. From the repository root run the following checks.

```sh
node docs/aaa-motorcycle/qa/verify.mjs --remote
python3 -B docs/aaa-motorcycle/qa/full-ui-v3-2/verify.py --self-test
```

The Python command checks the recovered tree without private files. It reports both optional source comparisons as skipped when those originals are unavailable. A complete source recheck requires both owner files. For the original registration commands, set `SOURCE_DIR` to their containing directory and run the following from the repository root.

```sh
(
  set -e
  for cycle in 1 2 3
  do
    python3 -B docs/aaa-motorcycle/qa/full-ui-v3-2/verify.py --self-test \
      --zip "$SOURCE_DIR/GameWePlay_Visual_First_Full_UI_V3_2.zip" \
      --order "$SOURCE_DIR/GameWePlay_Full_UI_Execution_Order.md"
    node docs/aaa-motorcycle/qa/verify.mjs
  done
)
```

A failure interrupts the sequence. Preserve the evidence and resolve the cause before starting a new three-run series. Confirm publication separately through the [remote receipt](../REMOTE_RECEIPT.md), the remote verifier and Git history. Compare the latest checkpoint and any subsequent commits with [handover](../../HANDOVER.md). Account credentials and unpushed work cannot be recovered from this package.
