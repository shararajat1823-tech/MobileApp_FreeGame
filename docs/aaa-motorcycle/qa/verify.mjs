// Run from the repository root. This helper never writes, stages or fetches.
import { execFileSync } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const dir = 'docs/aaa-motorcycle/'
const baseline = '081902cc545b3494839bf27b78c6a29f01a31686'
const flags = new Set(process.argv.slice(2))
const read = file => readFileSync(resolve(root, file), 'utf8')
function git(...args) {
  // Avoid printing remote URLs, credential prompts, raw Git errors or user configuration.
  try {
    return execFileSync('git', args, {
      cwd: root, encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, GIT_OPTIONAL_LOCKS: '0', GIT_TERMINAL_PROMPT: '0' }
    }).trimEnd()
  } catch {
    throw Error('Git check failed at ' + args[0] + '. Check repository, history, network and authorization.')
  }
}

function field(text, name) {
  const matches = text.split(/\r?\n/).filter(line => line.startsWith(name + ': '))
  assert(matches.length === 1, 'Expected one field named ' + name)
  const value = matches[0].slice(name.length + 2).trim()
  assert(value && value !== 'TODO', 'Incomplete field ' + name)
  return value
}

function checkDocuments() {
  for (const arg of flags) assert(['--remote', '--setup'].includes(arg), 'Unknown option')
  const docs = [
    'PROJECT_MEMORY', 'CONVERSATION_CONTEXT', 'SUPER_MASTER_DIRECTIVE', 'PHASE_PROGRESS',
    'CURRENT_TASK', 'LIVE_CHECKPOINT', 'HANDOVER', 'TECHNICAL_DECISIONS', 'KNOWN_DEFECTS',
    'CHANGELOG', 'ASSET_LICENSE_MANIFEST', 'phases/README', 'qa/README', 'qa/PHASE_000',
    'qa/REMOTE_RECEIPT'
  ]
  const files = new Map()
  assert(read('AGENTS.md').includes(dir + 'PROJECT_MEMORY.md'), 'Missing root startup instruction')
  assert(read('CLAUDE.md').trim(), 'Missing repository instructions')
  for (const name of docs) {
    const path = dir + name + '.md'
    const text = read(path)
    assert(text.startsWith('# ') && text.trim().length > 80, 'Empty record ' + name)
    files.set(name, text)
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|#)/.test(target)) continue
      const full = resolve(root, dirname(path), target.split('#')[0])
      assert(!relative(root, full).startsWith('..') && statSync(full).isFile(), 'Invalid link in ' + name)
    }
  }
  const live = files.get('LIVE_CHECKPOINT')
  for (const name of ['CURRENT_TASK', 'HANDOVER']) {
    for (const key of ['Phase', 'Checkpoint', 'State', 'Next action']) {
      assert(field(files.get(name), key) === field(live, key), name + ' disagrees on ' + key)
    }
  }
  const prior = field(live, 'Last confirmed remote SHA')
  const receipt = field(files.get('qa/REMOTE_RECEIPT'), 'Verified checkpoint SHA')
  for (const sha of [prior, receipt]) assert(/^[0-9a-f]{40}$/.test(sha), 'Expected a full Git SHA')
  assert(files.get('CHANGELOG').includes(field(live, 'Checkpoint')), 'Missing changelog entry')
  assert(files.get('PHASE_PROGRESS').includes('| ' + field(live, 'Phase') + ' |'), 'Missing phase row')
  console.log('Required records and local links OK')
  for (const key of ['Phase', 'Checkpoint', 'State', 'Next action']) console.log(key + ': ' + field(live, key))
  return { prior, receipt, id: field(live, 'Checkpoint') }
}

function checkSetup() {
  const names = git('diff', '--name-only', baseline, '--').split('\n').filter(Boolean)
  assert(names.includes('AGENTS.md') && names.every(f => f === 'AGENTS.md' || f.startsWith(dir)),
    'Changes outside Phase 000 scope or missing startup guide')
  assert(read('AGENTS.md').startsWith(git('show', baseline + ':AGENTS.md') + '\n'),
    'Original agent instructions were replaced')
  git('diff', '--check', baseline, '--')
  console.log('Original instructions preserved and only Phase 000 paths changed since ' + baseline)
}

function checkRemote({ prior, receipt, id }) {
  assert(resolve(git('rev-parse', '--show-toplevel')) === resolve(root), 'Unexpected checkout root')
  assert(git('branch', '--show-current') === 'test', 'Expected the existing test branch')
  assert(git('rev-parse', '--symbolic-full-name', '@{upstream}') === 'refs/remotes/origin/test',
    'Expected upstream origin/test')
  const expected = /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)shararajat1823-tech\/MobileApp_FreeGame(?:\.git)?\/?$/i
  for (const opts of [[], ['--push']]) {
    assert(expected.test(git('remote', 'get-url', ...opts, '--all', 'origin')), 'Unexpected origin URL')
  }
  assert(git('rev-parse', '--is-shallow-repository') === 'false', 'Full history required for recovery')
  assert(!git('status', '--porcelain=v1', '-uall'), 'Dirty checkout. Preserve all edits and review ownership.')
  const tip = git('rev-parse', 'HEAD')
  const server = git('ls-remote', '--exit-code', 'origin', 'refs/heads/test').split(/\s/)[0]
  assert(tip === server && git('rev-parse', 'origin/test') === server, 'Remote or tracking state changed. Fetch and inspect.')
  const path = dir + 'LIVE_CHECKPOINT.md'
  const checkpoint = git('log', '-1', '--format=%H', 'origin/test', '--', path)
  assert(checkpoint && field(git('show', checkpoint + ':' + path), 'Checkpoint') === id, 'Checkpoint mismatch')
  for (const sha of [prior, receipt]) git('merge-base', '--is-ancestor', sha, checkpoint)
  assert(prior !== checkpoint, 'Previous SHA must precede this checkpoint')
  assert(git('log', '-1', '--format=%H', receipt, '--', path) === receipt, 'Receipt must name a checkpoint commit')
  assert(field(git('show', receipt + ':' + path), 'Checkpoint') ===
    field(read(dir + 'qa/REMOTE_RECEIPT.md'), 'Verified checkpoint ID'), 'Receipt ID mismatch')
  console.log('Verified origin/test tip ' + tip)
  console.log('Latest remotely saved checkpoint ' + checkpoint)
  console.log('Receipt ' + receipt + (receipt === checkpoint ? ' (current)' : ' (older, verify the newer checkpoint)'))
  const newer = git('log', '--format=%H', checkpoint + '..origin/test')
  if (newer) console.log('Review commits after the checkpoint:\n' + newer)
}

try {
  const records = checkDocuments()
  if (flags.has('--setup')) checkSetup()
  if (flags.has('--remote')) checkRemote(records)
  else console.log('Local check only. Remote persistence unverified.')
} catch (error) {
  console.error('STOP: ' + error.message)
  process.exitCode = 1
}
