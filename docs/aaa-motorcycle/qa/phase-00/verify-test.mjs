// Read-only Phase 00 deployment check. Use the archived 00-E measurements
// even when the repository has advanced through documentation-only commits.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'

const base = 'https://gameweplay.com/test/'
const baseline = JSON.parse(await readFile(new URL('./test-parity.json', import.meta.url)))
const web = new URL('../../../../web/', import.meta.url)
const hash = bytes => createHash('sha256').update(bytes).digest('hex')

async function deployed(name) {
  const response = await fetch(base + name, {
    redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(45000)
  })
  assert.equal(response.status, 200, `TEST /${name} returned ${response.status}`)
  return Buffer.from(await response.arrayBuffer())
}

function checkSource(html, label) {
  const start = html.indexOf('// Moto Apex — load')
  const end = html.indexOf('async function vxQuay()', start)
  assert(start >= 0 && end > start, `${label} Moto Apex source markers missing`)
  assert.equal(hash(html.slice(start, end)), baseline.raceSHA256, `${label} source changed since Phase 00`)
}

async function release() {
  const script = (await deployed('sw.js')).toString()
  const id = script.match(/const RELEASE = '(test-[a-f0-9]{40}-[a-f0-9]+)'/)?.[1]
  assert(id, 'Missing TEST service worker release ID')
  return id
}

async function main() {
  const id = await release()
  const page = (await deployed('')).toString()
  assert(page.includes("window.GAMEWEPLAY_ENV='test'"), 'Missing TEST flag')
  checkSource(page, 'TEST')
  checkSource(await readFile(new URL('index.html', web), 'utf8'), 'Local')
  const assets = Object.entries(baseline.assets)
  assert.equal(assets.length, 12, 'Expected the complete Phase 00 motorcycle inventory')
  for (const [name, expected] of assets) {
    assert(/^[a-zA-Z0-9_-]+(\.min)?\.(js|webp)$/.test(name), 'Unexpected asset path')
    const bytes = await deployed(name)
    assert.equal(bytes.length, expected.bytes, `${name} size changed on TEST`)
    assert.equal(hash(bytes), expected.sha256, `${name} changed on TEST`)
    assert(bytes.equals(await readFile(new URL(name, web))), `${name} differs locally`)
  }
  assert.equal(await release(), id, 'TEST changed during this run. Repeat the check.')
  console.log(JSON.stringify({ release: id, raceSHA256: baseline.raceSHA256, matchedAssets: assets.length }))
}

main().catch(error => {
  console.error('Phase 00 TEST check failed.', error.message)
  process.exitCode = 1
})
