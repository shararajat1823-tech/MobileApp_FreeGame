const test=require('node:test')
const assert=require('node:assert/strict')
const {stats,csv,check}=require('./export.cjs')
const recovery=require('./recovery.cjs')
const model={hierarchy:[{name:'Finger'}],digits:[0],bindLocal:[[0,0,0,1]],jointEdges:{LKnee:1},
  poseFields:['worldXM','worldYM','worldZM','localQx','localQy','localQz','localQw','bindDeltaRad']}
const sample={missing:0,minMm:-5,LCalfMm:-5,RCalfMm:1,LToeMm:1,RToeMm:2,
  LPalmMm:8,RPalmMm:7,LBootMm:3,RBootMm:5,LWristMm:0,RWristMm:0,LAnkleMm:0,RAnkleMm:0,
  LSoleMm:1,RSoleMm:2,hipSeatMm:80,seatSkinMm:15,strained:1,LKneeOver30:1,LKneeMaxStrain:.32,
  LDriftMm:null,LPlantTick:null,LPlantId:null,RDriftMm:null,RPlantTick:null,RPlantId:null}
const before=[{tick:1,simS:.2},{tick:2,simS:.2+1/120}]
const pose=[[[0,1,2,0,0,0,1,0]],[[0,1,2,Math.sin(.1),0,0,Math.cos(.1),.2]]]
const valid=()=>before.map((r,i)=>({...sample,...r,digitMaxRad:i*.2}))
test('nearest rank, including zeros and absent samples',()=>{
  assert.equal(stats([null]),null)
  assert.deepEqual(stats([null,...Array.from({length:20},(_,i)=>i)]),{n:20,min:0,p95:18,max:19})
  assert.throws(()=>stats([NaN]))
})
test('CSV distinguishes no reading, real zero and quoted strings',()=>{
  assert.equal(csv([{missing:null,mm:0,stage:'A, "B"'}]),'missing,mm,stage\n,0,"A, ""B"""\n')
  assert.throws(()=>csv([{mm:Infinity}]))
})
test('state match, observed articulation and real tick spacing',()=>{
  const out=check(valid(),pose,model,before)
  assert.equal(out.before,out.after)
  assert(Math.abs(out.maxima[0]-.2)<1e-10 && Math.abs(out.fromFirst[0]-.2)<1e-10)
})
test('missing readings, divergent states, discontinuous clocks and invalid poses cannot pass',()=>{
  for (const delta of [{minMm:null},{missing:1},{LToeMm:NaN},{minMm:1},{LKneeOver30:null},{LPlantTick:1},{LWristMm:null},{digitMaxRad:0},{tick:4},{simS:.5}]) {
    const rows=valid()
    Object.assign(rows[1],delta)
    assert.throws(()=>check(rows,pose,model,before))
  }
  assert.throws(()=>check(valid(),[[[null]],[[0]]],model,before))
  const rows=valid()
  rows[1].simS=.4
  assert.throws(()=>check(rows,pose,model,rows),/tick gap/)
})
test('a constant non-bind pose is static, including quaternion sign flips',()=>{
  const flipped=pose[1][0].slice()
  for(let i=3;i<7;i++) flipped[i]*=-1
  const rows=valid()
  rows[0].digitMaxRad=.2
  const out=check(rows,[pose[1],[flipped]],model,before)
  assert.equal(out.fromFirst[0],0)
  assert(out.maxima[0]>.19)
})
test('zero, scaled, absent and inconsistent rotations fail even with a claimed zero delta',()=>{
  const rows=valid()
  rows[1].digitMaxRad=0
  for (const q of [[0,0,0,0],[1,0,0,0],[0,0,0,2],[0,0,0,null]]) {
    assert.throws(()=>check(rows,[pose[0],[[0,1,2,...q,0]]],model,before))
  }
  assert.throws(()=>check(valid(),pose,{...model,bindLocal:[]},before))
  assert.throws(()=>check(valid(),pose,{...model,digits:[]},before))
})
const seed=['paired',-1,'front',[],[]]
function crash() {
  const stages=['Destabilizing','Separated','Impact','Sliding','Settling','Ground recovery','Kneeling',
    'Standing','Locating bike','Walking','Aligning','Gripping','Lifting','Stabilizing','Mounting','Restarting']
  const phases=[0,0,0,0,0,1,1,1,1,2,3,3,3,3,4,4]
  return Array.from({length:136},(_,i)=>{
    const phase=phases[i]??null,stage=stages[i]??'Riding'
    return {tick:i+1,phase,stage,falls:1,side:-1,kind:'front',ai_phase:phase,ai_stage:stage,ai_falls:1}
  })
}
test('both seeded actors must advance in order and stay riding for 120 ticks',()=>{
  assert.deepEqual(recovery(crash(),seed).map(r=>r.ridingTicks),[120,120])
  assert.throws(()=>recovery(crash().slice(0,-1),seed),/short return/)
  for (const prefix of ['','ai_']) {
    for (const [i,phase,stage] of [[7,0,'Sliding'],[7,null,'Riding'],[8,1,'Kneeling'],[70,4,'Restarting']]) {
      const rows=crash()
      Object.assign(rows[i],{[prefix+'phase']:phase,[prefix+'stage']:stage})
      assert.throws(()=>recovery(rows,seed))
    }
    const rows=crash()
    rows[50][prefix+'falls']=2
    assert.throws(()=>recovery(rows,seed))
  }
})
