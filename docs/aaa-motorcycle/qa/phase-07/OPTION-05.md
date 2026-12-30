# S07 Vela · revision 06 · Option 05

30 December 2026. Owner selected the complete fifth study and said Implement. The revision starts from 07-E and its receipt a09333587cd849a64f773c16253c20bb26953411 on test. Owner reference SHA-256 eb44f69c4192b951460ad9fed0b995c358deb595f54521b39850e8b048d61887. Preserve the previous [report](REPORT.md), [ledger](results.json), original source archive and measured baseline. The illustration is design direction only. No imported art, rider work, engine work, gameplay change, phase advancement or deployment.

## Scope and predeclared checks

Rebuild the rounded brow, light housings and screen into a low, folded V with thin rising white signatures and integrated graphite splitters. Replace the rear pod with one raised, tapered point above a dark triangular pocket with three vertical red emitters. Keep the saddle contact, tank, running gear, controls, underlying frame, exhaust and red, white and graphite finishes. Retain physical bevel radii at the edges.

Repeat the complete [G01–G21 and V01–V04 suite](DESIGN.md) unchanged. Extend G12 with bilateral alignment of the revised lighting and splitters. Extend G13 by checking the protected assembly inventory and rest transforms against revision 05. Extend V01 and V03 to inspect the actual front, rear, side and three-quarter renders plus the following measurable criteria on evaluated geometry in each run.

- Brow central point at least 100 mm forward of each outer shoulder, both light strips at least 65 mm higher at their outer ends than their inner ends. Two white running lights and two integrated splitter meshes, mirrored bounds within 0.5 mm.
- A single rear blade reaching at least 250 mm behind the rear contact and 1,000 mm above ground. Its final 20 mm of length must taper to less than 80 mm width. Exactly three emissive rear bars taller than wide. Check visibility from behind and both front light centres from ahead on evaluated surfaces.
- Retain all previous full-motion samples and geometric limits. Test new aero and light surfaces with the moving groups. Require all 25 unique checks in three consecutive full runs. Photometric certification, continuous collision analysis, controls in motion under load and phase acceptance remain outside this offline review.

## Geometry checkpoint · 07-G

The width of the tapered blade, measured across the complete last 20 mm including edge cuts, is 34.626 mm. Centre reaches 299.997 mm behind the rear axle, with the upper surface at 1,043.611 mm. Nose overhang relative to the outer shoulders is 315.401 mm. Both running lights rise at least 123.009 mm. Front and rear ray checks hit all five intended lights on the saved geometry. The original 1,509 protected entries matched on object name, parent, type, material, base/evaluated counts and world transform. All 20 reference transforms and parents were unchanged. This inventory comparison cannot establish vertex identity. No source polygons added purely for density.

Initial proof revealed a double dip at the screen edge and a projecting light bezel. The second sweep reported fork, pivot, lever, reservoir and brake cylinder contacts. Moved the liner and fairing boundaries. The third sweep found residual contact at full lock. Shortened the recessed lamp return without changing the controls. Fourth sweep clean. Fifth inspection refined the taper, light width, splitter and upper ridge. Corrected a vertex-only width estimate by interpolating the cross-section at the 20 mm cut. Geometry preflight passed, including the additional part and ray tests. The local review archive will retain diagnostics. Render and complete repeat results pending at this checkpoint.

## Rebuild from GitHub

The generator runs in a clean Blender 4.3.2 background process. To run the regression checks from only this repository, first recover the previous generator and its matching audit and shoot scripts from 07-E into a separate review folder. Keep the current checkout on test. In two separate fresh outputs run the old generator and audit, then the new ones. The previous audit supplies evidence/05volume.json. The downloaded owner package also supplies this reference. Use fresh, absolute output paths. The script names below assume PowerShell, an absolute Blender path in $bl, a new folder path in $work and the repository root as the current directory.

```powershell
$src="tools/bike-audit/vela"
$old="$work/previous"
$rev="$work/current"
New-Item -ItemType Directory -Path $work,$old,$rev
git archive --format=zip --output="$work/baseline.zip" c4ed69485d8f0c7e5ced2f0d5465eeeee75d1b21 -- $src
Expand-Archive -LiteralPath "$work/baseline.zip" -DestinationPath $old
& $bl -b --factory-startup --python-exit-code 1 -P "$old/$src/vela.py" -- $old
& $bl -b --factory-startup "$old/S07-Vela.blend" --python-exit-code 1 -P "$old/$src/audit.py" -- "$old/evidence/05volume.json"
& $bl -b --factory-startup --python-exit-code 1 -P "$src/vela.py" -- $rev
Copy-Item -LiteralPath "$old/evidence/05volume.json" -Destination "$rev/evidence"
& $bl -b --factory-startup "$rev/S07-Vela.blend" --python-exit-code 1 -P "$src/audit.py" -- "$rev/evidence/06volume.json"
```

Stop on a nonzero exit. The checks in review.py require the actual reviewed deliverables and hashes. A regenerated set needs its own visual review and immutable inventory. The older report and ledger are retained for the original rounded model only.
