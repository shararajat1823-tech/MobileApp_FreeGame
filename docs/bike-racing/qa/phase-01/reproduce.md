# Reproduce the Phase 01 audit

Run at the repository root on the existing test branch. Keep captures outside the checkout. The report records the original race revision. Repeating after an audit-only commit changes the Git HEAD field, so also compare the main race source and asset hashes. Use a fresh output directory for every run.

## Tools and checks

The root package lists ESLint 9.39.1 and TypeScript 5.9.3. No JS lockfile or npm test script was tracked. The workflow uses Node 22 and Playwright 1.58.2. This run used the installed Node 24.24.0, Playwright 1.62.1 and stable Chrome via the channel variable. The npm executable was unavailable. The exact package script commands were run using matching local tools. No package installation or manifest change was needed.

```sh
git status --short --branch
git branch --show-current
git remote -v   # redact credentials before sharing
git fetch origin test
git log -1 --oneline
git rev-list --left-right --count HEAD...origin/test
git rev-parse HEAD origin/test FETCH_HEAD

export NODE_PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
export PLAYWRIGHT_CHANNEL=chrome
OUT=$(mktemp -d)
export OUT
node --test tests/web/{pwa-contract.test.js,firebase-peer.test.mjs,climb-engine.test.js,voice-codec.test.mjs,arcade.test.cjs,arrow-engine.test.js,brick-engine.test.js}
node /private/tmp/vx/p9/lint12/node_modules/eslint/bin/eslint.js web/arcade.js web/friends.js tests/web/arcade.test.cjs
node /private/tmp/vx/p9/lint12/node_modules/typescript/bin/tsc --noEmit --allowJs --checkJs --skipLibCheck --target es2022 --lib dom,dom.iterable,es2022 web/arcade.js
export MOTO_APEX_CSV="$OUT/handling.csv"
for test in velocity-handling.test.cjs velocity-browser.test.cjs velocity-room.test.cjs velocity-quay.test.cjs pwa-browser.test.js gameplay-interactions.test.js result-screens.test.js
do
  node "tests/web/$test" || exit 1
done
```

The absolute tool paths describe this Mac only. With project dev dependencies installed, use `npm run lint` and `npm run typecheck` instead of the two direct binary calls. Neither package script covers the inline game. The initial sandbox refused browser launch and loopback binding. Rerunning outside that restriction in isolated Chrome passed, including the result screens. The in-memory room suite covers host authority, reconnect and rematch. No live private room was created. The unrelated live Firebase Ludo suite and full WebKit CI matrix were not run.

The static site build used only tracked files in a disposable directory. The first input is a local stand-in for the root site. This does not publish either tree.

```sh
tmpdir=$(mktemp -d)
git archive HEAD web | tar xf - -C "$tmpdir"
node tools/build-site.mjs "$tmpdir/web" fixture "$tmpdir/public" "$tmpdir/web" "$(git rev-parse HEAD)"
grep -F 'const RELEASE' "$tmpdir/public/test/sw.js"
test ! -e "$tmpdir/public/test/serve.cjs"
grep -q 'window.GAMEWEPLAY_ENV=.test.' "$tmpdir/public/test/index.html"
curl -fsSL --max-time 25 https://gameweplay.com/test/sw.js -o "$OUT/deployed-sw.js"
```

## Measurement and capture

Use [the audit tools](../../../../tools/bike-audit/). The local fixture serves the existing files through Playwright routing at a synthetic host. It needs no project server. The two smoke runs keep the original game's clock and code. Other probes instrument only the isolated tab. TEST capture first compares the main race source and the requested race resources with disk. Use that mode only when the two builds should match. It does not write to the server. No game code is served from the audit directory.

```sh
node tools/bike-audit/assets.cjs > "$OUT/assets.json"
node tools/bike-audit/measure.cjs "$OUT/clean-desktop" 60
node tools/bike-audit/measure.cjs "$OUT/clean-touch" 60 --touch
node tools/bike-audit/measure.cjs "$OUT/stress" 600
node tools/bike-audit/smoke.cjs "$OUT/local-smoke"
node tools/bike-audit/smoke.cjs "$OUT/test-smoke" --test
node tools/bike-audit/capture.cjs "$OUT/test" --test
node tools/bike-audit/capture.cjs "$OUT/baseline" --motion
node tools/bike-audit/contacts.cjs "$OUT/verified"
```

Run the 60-second probes without screenshots or profiler windows. They include the 5-second warmup before measurement. The 10-minute trace includes retries four seconds after each finish. In this audit, separate capture and encoding jobs shared the Mac during part of that stress trace. Keep the shorter isolated samples as the performance reference. CSS transitions run on browser time. The controlled race clock rebases each frame to remove sub-tick rounding from differing navigation times. Initial trials before rebasing had different finish times. No claim of cross-browser determinism.

```sh
node <<'JS'
const assert=require('node:assert/strict')
const base=process.env.OUT
const names=['launch','finish',...require(base+'/baseline/impacts.json').map(([id])=>id)]
for(const name of names){
  const local=require(base+'/baseline/'+name+'.json')
  const remote=require(base+'/test/'+name+'.json')
  assert.deepEqual(local.rows,remote.rows)
  console.log(name,local.rows.length)
}
JS
mkdir -p "$OUT/video"
for name in launch finish impact-left impact-right wall-left wall-right rear lateral
do
  ffmpeg -nostdin -hide_banner -loglevel error -framerate 30 -i "$OUT/baseline/$name/%04d.jpg" -an -c:v libx264 -threads 3 -crf 16 -pix_fmt yuv420p -movflags +faststart "$OUT/video/$name.mp4"
done
```

FFmpeg 4.4 was available locally as `/private/tmp/royal-film/ffmpeg`. Unedited PNGs and JPEG sequences are primary visual evidence. MP4 is a viewing copy. The separate local viewer allows 1×, 0.5×, 0.25× and frame steps. The repository contains the reproducible probes and small records only. Keep recordings and raw logs in local artifact storage. Compare future versions at the same view, preset, weather, reset seeds, clock, input sequence and sim timestamp. When physics changes, record both elapsed time and track station. Label diagnostic studio cameras separately from gameplay. A matching state or image hash cannot replace motion review.
