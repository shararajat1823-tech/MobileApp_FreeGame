// Pure Node. Runs again in a fresh checkout without a WebGL context.
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const fixtures=require('../../../docs/aaa-motorcycle/qa/phase-00/runs.json').impacts
const reference=require('../../../docs/aaa-motorcycle/qa/phase-01/contacts.json')
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
function stats(values) {
  const v=values.filter(x=>x!==null).sort((a,b)=>a-b)
  if (!v.length) return null
  assert(v.every(Number.isFinite))
  return {n:v.length,min:v[0],p95:v[Math.ceil(v.length*.95)-1],max:v.at(-1)}
}
function cell(v) {
  assert(v!==undefined && (typeof v!=='number'||Number.isFinite(v)))
  return typeof v==='string'?'"'+v.replaceAll('"','""')+'"':v
}
function csv(rows) {
  const keys=Object.keys(rows[0])
  return [keys.join(','),...rows.map(row=>keys.map(k=>cell(row[k])).join(','))].join('\n')+'\n'
}
function check(rows,poses,model,before) {
  assert(rows.length>0 && rows.length===poses.length && rows.length===before.length)
  const keys=Object.keys(before[0])
  const after=rows.map(row=>Object.fromEntries(keys.map(k=>[k,row[k]])))
  assert.equal(hash(before),hash(after),'race state divergence')
  const maxima=model.hierarchy.map(()=>0)
  for (const [index,row] of rows.entries()) {
    assert.equal(row.tick,index+1)
    assert(Math.abs(row.simS-rows[0].simS-index/120)<1e-7,'tick gap')
    assert.equal(poses[index].length,model.hierarchy.length)
    for (const [j,sample] of poses[index].entries()) {
      assert(sample.length===model.poseFields.length && sample.every(Number.isFinite))
      maxima[j]=Math.max(maxima[j],sample.at(-1))
    }
    for (const key of ['minMm','LCalfMm','RCalfMm','LToeMm','RToeMm','LPalmMm','RPalmMm','LBootMm','RBootMm']) {
      assert(Number.isFinite(row[key]),'no coverage '+key+' at '+row.tick)
    }
    assert.equal(row.missing,0,'partial road coverage at '+row.tick)
  }
  return {before:hash(before),after:hash(after),maxima}
}
function summarize(rows) {
  const falling=rows.filter(r=>r.phase!==null)
  const riding=rows.filter(r=>r.phase===null)
  const contacts=Object.fromEntries(['LPalmMm','RPalmMm','LBootMm','RBootMm','hipSeatMm','LWristMm','RWristMm',
    'LAnkleMm','RAnkleMm'].map(k=>[k,stats(riding.map(r=>r[k]))]))
  const worst=rows.reduce((x,y)=>x.minMm<=y.minMm?x:y)
  const changes=rows.filter(r=>r.tick===1 || r.transition)
    .map(({tick,simS,stage,hipStepMm,maxJointStepRad,stepBone})=>({tick,simS,stage,hipStepMm,maxJointStepRad,stepBone}))
  const flag=rows.filter(r=>r.minMm< -10)
  return {ticks:rows.length,fallTicks:falling.length,changes,contacts,
    worst:{tick:worst.tick,simS:worst.simS,stage:worst.stage,minMm:worst.minMm,vertex:worst.vertex,region:worst.region},
    depthMm:stats(rows.map(r=>Math.max(0,-r.minMm))),over10Ticks:flag.length,over10S:flag.length/120,
    driftMm:stats(rows.flatMap(r=>[r.LDriftMm,r.RDriftMm])),
    maxJointStepRad:stats(rows.map(r=>r.maxJointStepRad)),
    strainedEdges:stats(rows.map(r=>r.strained)),digitMaxRad:stats(rows.map(r=>r.digitMaxRad)),
    separationTrackM:stats(falling.map(r=>Math.hypot(r.riderSM-r.sM,r.riderXM-r.xM)))}
}
function exportRun(dir) {
  const read=name=>JSON.parse(fs.readFileSync(path.join(dir,name+'.json')))
  const model=read('model'), source=read('source'), scenarios={}
  assert.equal(source.raceSHA256,require('../../../docs/aaa-motorcycle/qa/phase-01/test-verification.json')['Moto Apex source SHA-256'])
  assert.equal(model.hierarchy.length,54)
  assert.equal(new Set(model.digits).size,30)
  assert(model.digits.every(i=>model.hierarchy[i].name.includes('Finger')))
  assert(Object.values(model.jointEdges).every(n=>n>0))
  assert.equal(model.weights.invalid,0)
  assert(model.weights.maxSumError<1e-5)
  assert.deepEqual([model.inventory.rider.vertices,model.inventory.rider.triangles,
    model.inventory.bike.vertices,model.inventory.bike.triangles],[12474,21039,186202,245754])
  const maxima=model.hierarchy.map(()=>0)
  for (const name of ['drive','sharp',...fixtures.map(x=>x[0])]) {
    const {rows,poses}=read(name), before=read(name+'.before')
    const result=check(rows,poses,model,before)
    const seed=fixtures.find(x=>x[0]===name)
    if (seed) {
      const impact=rows.find(x=>x.phase!==null)
      assert(impact && impact.side===seed[1] && impact.kind===seed[2])
      for (const prefix of seed.length===5?['','ai_']:['']) {
        assert.deepEqual([...new Set(rows.map(r=>r[prefix+'phase']).filter(x=>x!==null))],[0,1,2,3,4])
        assert(rows.slice(-120).every(r=>r[prefix+'phase']===null && r[prefix+'falls']>0))
      }
    }
    result.maxima.forEach((v,i)=>maxima[i]=Math.max(maxima[i],v))
    const summary=scenarios[name]={...summarize(rows),before:result.before,after:result.after}
    if (reference.logs[name]) {
      const old=reference.logs[name].reduce((a,b)=>a.min<b.min?a:b)
      const now=rows.find(r=>Math.abs(r.simS-old.sim)<1e-7)
      summary.reference={simS:old.sim,oldMm:1000*old.min,nowMm:now?.minMm??null,vertex:old.vertex}
    }
    fs.writeFileSync(path.join(dir,name+'.csv'),csv(rows))
    const fd=fs.openSync(path.join(dir,name+'.bones.csv'),'w')
    try {
      fs.writeSync(fd,'tick,simS,boneIndex,'+model.poseFields.join(',')+'\n')
      poses.forEach((group,i)=>fs.writeSync(fd,group.map((v,j)=>[i+1,rows[i].simS,j,...v].join(',')+'\n').join('')))
    } finally { fs.closeSync(fd) }
    console.log(name,summary.ticks,summary.worst,summary.reference)
  }
  const report={source,tickHz:120,scenarios,
    joints:model.hierarchy.map((b,i)=>({...b,maxBindDeltaRad:maxima[i]})),
    staticDigits:model.digits.filter(i=>maxima[i]<=1e-4).length}
  fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify(report,null,2)+'\n')
}
if (require.main===module) exportRun(process.argv[2])
module.exports={stats,csv,check}
