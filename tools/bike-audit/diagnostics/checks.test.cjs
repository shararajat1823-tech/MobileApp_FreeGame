const test=require('node:test')
const assert=require('node:assert/strict')
const {stats,csv,check}=require('./export.cjs')
const model={hierarchy:[{}],poseFields:['angleRad']}
const sample={missing:0,minMm:-5,LCalfMm:-5,RCalfMm:1,LToeMm:1,RToeMm:2,
  LPalmMm:8,RPalmMm:7,LBootMm:3,RBootMm:5}
const before=[{tick:1,simS:.2},{tick:2,simS:.2+1/120}]
const pose=[[[0]],[[.2]]]
const valid=()=>before.map(r=>({...sample,...r}))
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
  assert.deepEqual(out.maxima,[.2])
})
test('missing readings, divergent states, discontinuous clocks and invalid poses cannot pass',()=>{
  for (const delta of [{minMm:null},{missing:1},{LToeMm:NaN},{tick:4},{simS:.5}]) {
    const rows=valid()
    Object.assign(rows[1],delta)
    assert.throws(()=>check(rows,pose,model,before))
  }
  assert.throws(()=>check(valid(),[[[null]],[[0]]],model,before))
  const rows=valid()
  rows[1].simS=.4
  assert.throws(()=>check(rows,pose,model,rows),/tick gap/)
})
