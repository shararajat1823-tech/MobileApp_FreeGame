// Pure Node. Runs again in a fresh checkout without a WebGL context.
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const recovery=require('./recovery.cjs')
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
const poseFields=['worldXM','worldYM','worldZM','localQx','localQy','localQz','localQw','bindDeltaRad']
function unit(q) {
  assert(Array.isArray(q) && q.length===4 && q.every(Number.isFinite),'invalid quaternion')
  assert(Math.abs(Math.hypot(...q)-1)<1e-10,'non-unit quaternion')
  return q
}
// Use the nearer quaternion hemisphere (q and -q encode the same orientation).
// Chord distance is stable near zero where acos can lose precision.
function angle(a,b) {
  const sign=a.reduce((s,x,i)=>s+x*b[i],0)<0?-1:1
  return 4*Math.asin(Math.hypot(...a.map((x,i)=>x-sign*b[i]))/2)
}
function check(rows,poses,model,before,first=poses[0]) {
  assert(rows.length>0 && rows.length===poses.length && rows.length===before.length)
  assert.deepEqual(model.poseFields,poseFields)
  assert.equal(model.bindLocal.length,model.hierarchy.length)
  model.bindLocal.forEach(unit)
  const digits=model.hierarchy.flatMap(({name},i)=>name.includes('Finger')?[i]:[])
  assert(digits.length>0)
  assert.deepEqual(model.digits,digits)
  const keys=Object.keys(before[0])
  assert(keys.includes('tick') && keys.includes('simS'))
  const after=rows.map(row=>Object.fromEntries(keys.map(k=>[k,row[k]])))
  assert.equal(hash(before),hash(after),'race state divergence')
  const maxima=model.hierarchy.map(()=>0), fromFirst=maxima.slice()
  for (const [index,row] of rows.entries()) {
    assert.equal(row.tick,index+1)
    assert(Number.isFinite(row.simS) && Math.abs(row.simS-rows[0].simS-index/120)<1e-7,'tick gap')
    assert.equal(poses[index].length,model.hierarchy.length)
    let digitMax=0
    for (const [j,sample] of poses[index].entries()) {
      assert(sample.length===poseFields.length && sample.every(Number.isFinite))
      const q=unit(sample.slice(3,7)), delta=angle(q,model.bindLocal[j])
      // Three's acos(dot) can differ by a few 1e-8 rad around identity.
      assert(sample[7]>=0 && sample[7]<=Math.PI && Math.abs(delta-sample[7])<1e-7,'bind angle mismatch')
      maxima[j]=Math.max(maxima[j],delta)
      fromFirst[j]=Math.max(fromFirst[j],angle(q,first[j].slice(3,7)))
      if (digits.includes(j)) digitMax=Math.max(digitMax,delta)
    }
    assert(Number.isFinite(row.digitMaxRad) && row.digitMaxRad>=0 &&
      Math.abs(row.digitMaxRad-digitMax)<1e-7,'digit maximum mismatch')
    for (const key of ['minMm','LCalfMm','RCalfMm','LToeMm','RToeMm','LPalmMm','RPalmMm','LBootMm','RBootMm',
      'LWristMm','RWristMm','LAnkleMm','RAnkleMm','LSoleMm','RSoleMm','hipSeatMm','seatSkinMm','strained']) {
      assert(Number.isFinite(row[key]),'no coverage '+key+' at '+row.tick)
    }
    assert.equal(row.missing,0,'partial road coverage at '+row.tick)
    for (const side of ['L','R']) {
      for (const key of ['Calf','Toe','Sole']) assert(row.minMm<=row[side+key+'Mm'])
      for (const key of ['Palm','Boot','Wrist','Ankle']) assert(row[side+key+'Mm']>=0)
      const candidate=row.phase===2 && Math.abs(row[side+'SoleMm'])<=20
      const drift=row[side+'DriftMm'], start=row[side+'PlantTick'], id=row[side+'PlantId']
      if (candidate) {
        assert(Number.isFinite(drift) && drift>=0 && Number.isInteger(id) && id>=0)
        const prev=rows[index-1]
        if (prev && prev[side+'PlantTick']!==null) {
          assert.equal(start,prev[side+'PlantTick'])
          assert.equal(id,prev[side+'PlantId'])
        } else {
          assert.equal(start,row.tick)
          assert.equal(drift,0)
        }
      } else assert.deepEqual([drift,start,id],[null,null,null])
    }
    for (const [name,count] of Object.entries(model.jointEdges)) {
      const flagged=row[name+'Over30'], strain=row[name+'MaxStrain']
      assert(Number.isInteger(flagged) && flagged>=0 && flagged<=count)
      assert(Number.isFinite(strain) && strain>=0 && (strain>.3)===(flagged>0))
    }
  }
  return {before:hash(before),after:hash(after),maxima,fromFirst}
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
  assert.equal(Object.keys(model.jointEdges).length,8)
  assert(Object.values(model.jointEdges).every(n=>n>0))
  assert.equal(model.weights.invalid,0)
  assert(model.weights.maxSumError<1e-5)
  assert.deepEqual([model.inventory.rider.vertices,model.inventory.rider.triangles,
    model.inventory.bike.vertices,model.inventory.bike.triangles],[12474,21039,186202,245754])
  const maxima=model.hierarchy.map(()=>0), excursion=maxima.slice()
  let first
  for (const name of ['drive','sharp',...fixtures.map(x=>x[0])]) {
    const {rows,poses}=read(name), before=read(name+'.before')
    first??=poses[0]
    const result=check(rows,poses,model,before,first)
    const seed=fixtures.find(x=>x[0]===name)
    const returns=seed?recovery(rows,seed):[]
    if (!seed) {
      assert.equal(rows.length,name==='drive'?480:312)
      assert(rows.every(r=>r.phase===null && r.falls===0))
    }
    result.fromFirst.forEach((v,i)=>excursion[i]=Math.max(excursion[i],v))
    result.maxima.forEach((v,i)=>maxima[i]=Math.max(maxima[i],v))
    const summary=scenarios[name]={...summarize(rows),returns,before:result.before,after:result.after}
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
    digits:model.digits.map(i=>({index:i,maxFromFirstRad:excursion[i]})),
    staticDigits:model.digits.filter(i=>excursion[i]<=1e-4).length}
  fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify(report,null,2)+'\n')
}
if (require.main===module) exportRun(process.argv[2])
module.exports={stats,csv,check}
