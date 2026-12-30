# Live checkpoint

Phase: 07
Checkpoint: 07-P6
State: 07-P · NOT READY · controlled rider repair
Next action: Finish the same-build regressions, review free-arm motion, compare wall-clock timing and verify independent recovery.
Last confirmed remote SHA: 103fe62213f071048832dcabc906efd4b7594d65

**07-P6** · Helmet crossings during lifting found and corrected in the registered snapshots. Additional wrist, boot and recovery checks remain open. No playable publication. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Keep Lance, 00-R1, 02-R and the zero-failure rule. No previous gate accepted, Phase 08 or production work. Only TEST may receive a candidate after the mandated checks.

H20 had 364 and 627 helmet crossing pairs at ticks 997 and 1008. Its contact metrics alone missed them. The [trial log](qa/phase-07/07P-brace.json) retains six focused alignment tests, including the L2 failure. The new torso solve follows the tilted steering assembly as the rider crouches. L4 removed sampled helmet and forearm hits. H21 and H22 still flipped the shoulder during the approach. H23 delayed blending through the opposing heading and mixed from neutral. H24 positioned the free hand toward the tank after reach, then cleared it in an arc. Keep the free wrist and elbow under review. Worst step 0.653 rad. Mounted contact improved but near-wrist deformation and early reach are still visible.

[Reconstruction](qa/phase-07/candidate-07P.json) now identifies H24. H20 cycle A passed 20 of 21 commands. Voice listener 0 measured 0.0430 residual vs 0.3887 spoken, exceeding the release check. H15 preflight passed it. No change to voice, assertion or thresholds. Run on H24 from a fresh browser, using the installed Chrome channel. H20 remains a failed attempt. Tests on different builds never combine into a passing sequence. Files changed here are the inert diff, QA report and brace JSON, plus the eight memory records.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
