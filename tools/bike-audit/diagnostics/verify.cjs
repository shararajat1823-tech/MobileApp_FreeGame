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
console.log('Evidence consistent.',total,'ticks,',hits,'positive scans of',scans,
  '· M-01 and M-02 reproduced · no product acceptance')
