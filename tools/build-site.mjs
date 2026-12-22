#!/usr/bin/env node
// Builds the GitHub Pages site: the live website at the root and, when a test copy
// is given, the test website at /test/ (https://gameweplay.com/test/).
//
// The test copy is hidden from search engines, not counted in Google Analytics,
// shows a small TEST badge, keeps its links inside /test/ and has its own offline
// cache (sw.js already names its cache after its scope).
//
//   node tools/build-site.mjs <live web dir> <live sha> <out dir> [<test web dir> <test sha>]
import fs from 'node:fs'
import path from 'node:path'

const [live, liveSha, out, test, testSha] = process.argv.slice(2)
if (!live || !liveSha || !out) {
  console.error('usage: node tools/build-site.mjs <live web dir> <live sha> <out dir> [<test web dir> <test sha>]')
  process.exit(2)
}

const walk = dir => fs.readdirSync(dir, {withFileTypes: true})
  .flatMap(entry => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)])

function stampRelease(dir, id) {
  const sw = path.join(dir, 'sw.js')
  if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replaceAll('__GAMEWEPLAY_RELEASE__', id))
}

fs.rmSync(out, {recursive: true, force: true})
fs.cpSync(live, out, {recursive: true})
stampRelease(out, liveSha)
fs.writeFileSync(path.join(out, 'CNAME'), 'gameweplay.com\n')
console.log(`Live site staged from ${liveSha}`)

if (test && fs.existsSync(path.join(test, 'index.html'))) {
  const dir = path.join(out, 'test')
  fs.rmSync(dir, {recursive: true, force: true})
  fs.cpSync(test, dir, {recursive: true})
  // The test copy also changes when this script changes (a live deploy), so include both.
  stampRelease(dir, `test-${testSha || 'local'}-${liveSha.slice(0, 7)}`)

  // Search engines and site verification belong to the live site only.
  for (const name of fs.readdirSync(dir)) {
    if (['CNAME', 'robots.txt', 'sitemap.xml'].includes(name) || /^google[0-9a-f]+\.html$/.test(name)) {
      fs.rmSync(path.join(dir, name), {recursive: true, force: true})
    }
  }

  // If someone installs the test site as an app, it must not look like the real one.
  const manifest = path.join(dir, 'manifest.webmanifest')
  if (fs.existsSync(manifest)) {
    const data = JSON.parse(fs.readFileSync(manifest, 'utf8'))
    data.name = 'GameWePlay TEST'
    data.short_name = 'GWP TEST'
    fs.writeFileSync(manifest, JSON.stringify(data, null, 1) + '\n')
  }

  const pages = walk(dir).filter(file => file.endsWith('.html'))
  for (const file of pages) {
    let html = fs.readFileSync(file, 'utf8')
    if (!html.includes('<head>')) continue
    const analytics = [...new Set(html.match(/\bG-[A-Z0-9]{6,}\b/g) || [])]
    const head = [
      '<meta name="robots" content="noindex,nofollow">',
      `<script>window.GAMEWEPLAY_ENV='test';${analytics.map(id => `window['ga-disable-${id}']=true;`).join('')}</script>`,
      '<style>#gwp-test-badge{position:fixed;z-index:2147483647;top:calc(env(safe-area-inset-top) + 2px);left:50%;transform:translateX(-50%);padding:1px 8px;border-radius:9px;background:#e11d48;color:#fff;font:800 10px/14px system-ui,sans-serif;letter-spacing:1px;pointer-events:none;opacity:.92}</style>',
      `<script>addEventListener('DOMContentLoaded',()=>{const b=document.createElement('div');b.id='gwp-test-badge';b.textContent='TEST';b.setAttribute('aria-hidden','true');document.body.append(b)})</script>`
    ].join('\n')
    html = html
      // Root links ("/", "/#ludo", "/snake/") stay inside the test site.
      .replace(/\b(href|src)="\/(?!\/)/g, '$1="/test/')
      .replace(/<meta name="robots" content="[^"]*">\n?/g, '')
    // Right after the charset (which must stay near the top) and before Analytics loads.
    const charset = html.match(/<meta charset=[^>]*>/i)
    const anchor = charset && charset.index < html.indexOf('</head>') ? charset[0] : '<head>'
    html = html.replace(anchor, anchor + '\n' + head)
    fs.writeFileSync(file, html)
  }
  console.log(`Test site staged at /test/ from ${testSha || 'local files'} (${pages.length} pages)`)
}
