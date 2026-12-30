// Validate the committed observations without loading WebGL or relying on an owner archive.
// This verifies evidence consistency only. A matching defect is still a failed product check.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const root=path.resolve(__dirname,'../../../docs/aaa-motorcycle/qa')
const read=name=>JSON.parse(fs.readFileSync(path.join(root,name+'.json')))
const {scenarios,joints,source,staticDigits,tickHz}=read('phase-02/summary')
const {inventory,digits,hierarchy,weights}=read('phase-02/model')
const parts=read('phase-02/mechanics')
const prior=read('phase-01/contacts')
const release=read('phase-02/test')
const contract=read('phase-02/contract')
const cases=read('phase-00/runs').impacts
const web=path.resolve(__dirname,'../../../web')
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const html=fs.readFileSync(path.join(web,'index.html'),'utf8')
assert.equal(sha(html),contract.htmlSha256)
assert.equal(sha(html.slice(html.indexOf('// Moto Apex — load'),html.indexOf('async function vxQuay()'))),source.raceSHA256)
assert.equal(source.raceSHA256,parts.meta.raceSHA256)
assert.equal(source.raceSHA256,release.raceSHA256)
assert.equal(release.matchedAssets,12)
assert.equal(Object.keys(source.assets).length,12)
for (const [name,item] of Object.entries(source.assets)) {
  assert(/^[\w.-]+$/.test(name))
  assert.equal(sha(fs.readFileSync(path.join(web,name))),item.sha256,name)
}
assert.deepEqual([inventory.rider.vertices,inventory.rider.triangles,inventory.bike.vertices,inventory.bike.triangles],
  [12474,21039,186202,245754])
assert.equal(weights.invalid,0)
assert.equal(hierarchy.length,54)
assert.equal(joints.length,54)
assert.equal(new Set(digits).size,30)
assert.equal(staticDigits,30)
assert(digits.every(i=>joints[i].name===hierarchy[i].name && /Finger/.test(joints[i].name) &&
  Number.isFinite(joints[i].maxBindDeltaRad) && joints[i].maxBindDeltaRad<=.0001))
assert.equal(tickHz,120)
let total=0, scans=0, hits=0
for (const name of ['drive','sharp',...cases.map(c=>c[0])]) {
  const s=scenarios[name], m=parts.scenarios[name]
  assert(s.ticks>0 && s.ticks===s.depthMm.n && m.ticks===s.ticks)
  assert(/^[a-f0-9]{64}$/.test(s.before) && s.before===s.after)
  assert(s.worst.minMm< -10 && s.over10Ticks>0 && s.worst.minMm===-s.depthMm.max)
  if (prior.logs[name]) {
    const old=prior.logs[name].reduce((a,b)=>a.min<b.min?a:b)
    assert.equal(old.vertex,s.worst.vertex)
    assert(Math.abs(s.worst.simS-old.sim)<1e-7 && Math.abs(s.worst.minMm-old.min*1000)<.01)
  }
  if (cases.some(c=>c[0]===name)) {
    assert.equal(s.changes.at(-1).stage,'Riding')
    for (const stage of ['Gripping','Lifting','Mounting','Restarting']) assert(s.changes.some(c=>c.stage===stage))
  }
  assert(m.scans>0 && m.positiveScans<=m.scans && m.positiveScans>=0)
  total+=s.ticks;scans+=m.scans;hits+=m.positiveScans
}
assert.deepEqual([total,scans,hits],[7786,237,114])
assert.equal(contract.final.gates,9)
assert.equal(contract.final.results.length,1)
assert.equal(contract.final.exits,1)

// Frozen comparisons have no access to joint samples. Require --raw DIR for
// the stricter closure test against regenerated files or the extracted 02-E ZIP.
const phase=path.join(root,'phase-02')
const hashes=fs.readFileSync(path.join(phase,'media.sha256'),'utf8')
assert.equal(sha(hashes),'f1d0b95aa52cefd609f39bbe6865fe4e9caeda9ce1e22ec1b558a618553d28f1')
const manifest=new Map(hashes.trim().split(/\r?\n/)
  .map(line=>line.split('  ').reverse()))
assert.equal(manifest.size,609)
for (const file of ['ticks/model.json','ticks/summary.json','mechanical/mechanics.json','contract/contract.json']) {
  assert.equal(sha(fs.readFileSync(path.join(phase,path.basename(file)))),manifest.get(file),file)
}
console.log('Frozen summary checked.',total,'ticks,',hits,'positive scans of',scans,
  '· historical M-01 and M-02 results only · no product acceptance')
function verifyRaw(dir) {
  const {check}=require('./export.cjs')
  const recovery=require('./recovery.cjs')
  const raw=file=>fs.readFileSync(path.join(dir,file))
  let matched=0
  function match(file) {
    const bytes=raw(file)
    assert.equal(sha(bytes),manifest.get(file),file)
    matched++
    return bytes
  }
  // 02-E predates the detached bind-pose channel. Only reuse the measured
  // reference for this exact archived rig, race source and asset inventory.
  const model=read('phase-02/model')
  const bind=fs.readFileSync(path.join(phase,'bind-local.json'))
  assert.equal(sha(bind),'c6800d23fe08abe866fab60223fb13908a21394a84c629d7cf2fc84a192d7c2c')
  model.bindLocal=JSON.parse(bind)
  const rig=JSON.parse(raw('ticks/model.json'))
  if (!Object.hasOwn(rig,'bindLocal')) {
    match('ticks/model.json')
    rig.bindLocal=model.bindLocal
  }
  assert.deepEqual(rig,model)
  const meta=JSON.parse(raw('ticks/source.json'))
  for (const key of ['raceSHA256','assets','device']) assert.deepEqual(meta[key],source[key],key)
  match('contract/contract.json')
  match('handling.csv')
  let first
  for (const name of ['drive','sharp',...cases.map(c=>c[0])]) {
    const before=JSON.parse(match('ticks/'+name+'.before.json'))
    const {rows,poses}=JSON.parse(match('ticks/'+name+'.json'))
    const mechanics=JSON.parse(match('mechanical/'+name+'.json'))
    for (const prefix of ['ticks/'+name,'ticks/'+name+'.bones','mechanical/'+name]) match(prefix+'.csv')
    first??=poses[0]
    const result=check(rows,poses,model,before,first)
    assert.equal(result.before,scenarios[name].before)
    assert.equal(rows.length,scenarios[name].ticks)
    assert(digits.every(i=>result.fromFirst[i]<=1e-4 && result.maxima[i]<=1e-4))
    const seed=cases.find(c=>c[0]===name)
    if (seed) console.log(name,recovery(rows,seed))
    const scans=mechanics.rows.filter(r=>r.crossings!==null)
    assert.equal(mechanics.rows.length,rows.length)
    assert.equal(scans.length,parts.scenarios[name].scans)
    assert.equal(scans.filter(r=>r.crossings>0).length,parts.scenarios[name].positiveScans)
    assert.deepEqual(scans.filter(r=>r.crossings>0).map(r=>r.tick),mechanics.examples.map(r=>r.tick))
    assert.equal(Math.max(...scans.map(r=>r.crossings)),parts.scenarios[name].peakCrossings)
  }
  console.log(matched,'raw files matched. Poses and seeded returns checked. No native or visual certification.')
}
if (process.argv.length>2) {
  assert(process.argv.length===4 && process.argv[2]==='--raw','Expected --raw DIR')
  verifyRaw(process.argv[3])
} else console.log('Summary only. Raw pose and recovery checks require --raw DIR.')
