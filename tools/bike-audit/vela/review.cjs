// Offline 07-N evidence checks. Inputs are the reopened Blender audits, motion tables and A/B traces.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const root=process.argv[2], read=p=>fs.readFileSync(path.join(root,p))
const json=p=>JSON.parse(read(p+'.json')),data=p=>json('motion/'+p)
const round=x=>+x.toFixed(6), range=xs=>[Math.min(...xs),Math.max(...xs)].map(round)
const fixtures=require('../../../docs/aaa-motorcycle/qa/phase-00/runs.json').impacts
const recovery=require('../diagnostics/recovery.cjs')
const result={studies:{},motion:{},films:[],bench:[]}
for(const id of 'ABC'){
 const dir='studies/'+id+'/',source=read(dir+'Vela.blend'),a=json(dir+'evidence/audit')
 assert.equal(Object.keys(a.checks).length,21)
 assert(Object.values(a.checks).every(x=>x.status==='PASS'))
 assert(Object.values(a.clash).every(group=>!Object.keys(group.contacts).length))
 const lock=json(dir+'locked')
 assert.deepEqual(lock,json('studies/A/locked'))
 assert.equal(Object.keys(lock).length,1570)
 assert(read(dir+'check.log').toString().includes('REOPEN LOCK 1570 07-N '+id))
 const cameras=json(dir+'cameras')
 assert.deepEqual(cameras,json('studies/A/cameras'))
 const shots={}
 for(const [k,pose] of Object.entries(cameras)){
  const b=read(dir+k+'.png')
  assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],pose.slice(-2))
  assert(b.length>30000)
  shots[k]=sha(b)
 }
 result.studies[id]={sha256:sha(source),shots,option:a.option05,checks:Object.keys(a.checks).sort(),
  sweep:[a.checks.G14.detail,a.checks.G15.detail],protected:Object.keys(lock).length,total:a.totals}
}
for(const key of Object.keys(result.studies.A.shots))assert.equal(new Set(Object.values(result.studies).map(s=>s.shots[key])).size,3)
result.cameras=json('studies/A/cameras')
const sizes=data('sizes'),logs=Object.fromEntries(Object.keys(sizes).map(n=>[n,data(n)]))
assert.equal(data('model').digits.length,30)
assert.equal(data('device').tris,93554)
assert.equal(Object.keys(sizes).length,17)
for(const [n,rows] of Object.entries(logs)){
 assert.equal(rows.length,sizes[n])
 rows.forEach((r,i)=>{
  assert.equal(r.tick,i+1)
  assert(Math.abs((r.simS-rows[0].simS)*120-i)<1e-6)
  assert(r.digitMaxRad<1e-5&&r.socketErrorMm<.001&&r.missing===0)
  assert(r.axis[1]>.48&&r.axis[2]<-.87)
 })
 const low=rows.reduce((u,r)=>u.minMm<r.minMm?u:r)
 const rot=rows.slice(1).reduce((u,r)=>u.maxJointStepRad>r.maxJointStepRad?u:r)
 const obj=result.motion[n]={ticks:rows.length,trace:sha(read('motion/'+n+'.json')),roadMin:[round(low.minMm),low.tick,low.region],
  submerged:rows.filter(x=>x.minMm<0).length,jointStepMax:[round(rot.maxJointStepRad*180/Math.PI),rot.tick,rot.stepBone],
  flameToggles:rows.filter((r,i)=>!i||r.flame!==rows[i-1].flame).map(r=>[r.tick,r.flame]),
  gear:rows.filter((r,i)=>!i||r.gear!==rows[i-1].gear).map(r=>[r.tick,r.gear])}
 const fixture=fixtures.find(f=>f[0]===n)
 if(fixture){
  obj.return=recovery(rows,fixture)
  obj.stages=rows.filter((r,i)=>i===0||r.transition).map(r=>[r.tick,r.stage,round(r.hipStepMm||0)])
  obj.driftMaxMm=round(Math.max(...rows.flatMap(r=>[r.LDriftMm,r.RDriftMm])))
  obj.returnSpeedMps=round(rows[obj.return[0].returned+118].speedMps)
 }
}
const mounted=['drive','sharp','shift'].flatMap(k=>logs[k])
assert(mounted.every(x=>Math.max(x.LWristMm,x.RWristMm,x.LAnkleMm,x.RAnkleMm)<.001))
assert(mounted.every(x=>Math.max(Math.abs(x.frontErrMm),Math.abs(x.rearErrMm))<.001))
result.mount={}
for(const k of 'pelvisMm headMm headDeg spineBendDeg LElbowDeg RElbowDeg LShoulderMm RShoulderMm LKneePosMm RKneePosMm LKneeDeg RKneeDeg LWristDeg RWristDeg LAnkleDeg RAnkleDeg RWristMm LWristMm LAnkleMm RAnkleMm digitMaxRad tuck shift throttle load rpm stop forkMm shockMm armDeg steerDeg frontErrMm rearErrMm socketErrorMm axis leanRad'.split(' ')){
 const v=mounted.map(r=>r[k])
 result.mount[k]=Array.isArray(v[0])?v[0].map((_,i)=>range(v.map(x=>x[i]))):range(v)
}
const surface=data('surfaces'),riding=['drive','sharp','shift'].flatMap(k=>surface[k])
assert.equal(riding.length,29)
assert.equal(surface['impact-left'].length,46)
result.contact={ridingSamples:riding.length,crashSamples:surface['impact-left'].length,
 ranges:Object.fromEntries(Object.keys(riding[0]).filter(k=>k!=='overlap'&&k!=='tick').map(k=>[k,range(riding.map(r=>r[k]).filter(Number.isFinite))])),
 first:riding[0],lift:surface['impact-left'].find(x=>x.tick===997)}
const on=logs['boost-on'],off=logs['boost-off']
for(const k of ['off','slow','cool','brake','empty'])assert(logs['boost-'+k].every(r=>!r.delivery&&!r.flame))
assert.equal(logs['boost-cap'][0].delivery,0)
assert(logs['boost-drain'].some(r=>r.boostState==='Empty')&&!logs['boost-drain'].at(-1).delivery)
assert(on[79].speedMps>off[79].speedMps&&on[19].power===1)
assert(logs.drive.slice(72,314).every(x=>x.flame)&&!logs.drive[314].flame)
result.boost={speedAt80:[on[79].speedMps,off[79].speedMps],driveLitOnLean:logs.drive.filter(r=>r.flame&&Math.abs(r.leanRad)>.1).length,
 first:logs.drive.find(x=>x.delivery).tick,full:logs.drive.find(x=>x.power===1).tick,
 zero:logs.drive.find(x=>x.tick>288&&!x.delivery).tick}
for(const p of ['film','walk']){
 const seq=data(p)
 const frames=seq.flatMap(s=>s.frames)
 assert.equal(frames.length,p==='film'?449:180)
 for(const f of frames){
  const bytes=read('motion/frames/'+f)
  assert(bytes.length>50000&&bytes.readUInt16BE(0)===0xffd8,f)
 }
 for(const speed of ['normal','quarter']){
  const name=(p==='walk'?'walk-':'')+speed+'.mp4',bytes=read('motion/'+name)
  const idx=bytes.lastIndexOf(Buffer.from('stsz'))
  const count=bytes.readUInt32BE(idx+12)
  assert.equal(count,frames.length*(speed==='normal'?1:4))
  assert(bytes.length>1000000)
  result.films.push({name,count,sha256:sha(bytes),size:bytes.length})
 }
}
const trials=json('performance/trials')
assert.equal(trials.length,14)
for(const t of trials){
 const {samples,t:start,end}=json('performance/'+t.id+'-data')
 const r=samples.filter(x=>x[0]>start&&x[0]<=end)
 for(const k of ['gpu','buffer','track','quality','seeds','tier','preset','anisotropy','racers'])assert.deepEqual(t.meta.dev[k],trials[0].meta.dev[k])
 assert(r.length===t.frames&&r.every(x=>x[8]===1792&&x[9]===1007&&x[10]===1))
 assert.equal(t.seconds,t.id.includes('stress')?600:60)
 assert.equal(t.meta.vela,t.id.startsWith('V'))
 assert.equal(t.meta.dev.film,!t.id.includes('off'))
 assert.equal(t.input.filter(Boolean).length,10)
 result.bench.push([t.id,r.length,round(t.fps)])
}
const text=JSON.stringify(result,null,1)+'\n'
if(process.argv[3])fs.writeFileSync(process.argv[3],text)
console.log('07-N evidence checks PASS',sha(text))
