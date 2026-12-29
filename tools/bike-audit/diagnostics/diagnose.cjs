const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const fixtures=require('../../../docs/aaa-motorcycle/qa/phase-00/runs.json').impacts
const {run,out,write}=require('../browser.cjs')
const install=require('./probe.cjs')
const replay=require('./replay.cjs')
const sizes={drive:480,sharp:312}
const scenarios=[...Object.keys(sizes),...fixtures.map(x=>x[0])]
async function play(page,name,observe) {
  const count=sizes[name]??2400
  const actors=fixtures.find(x=>x[0]===name)?.length===5?['','ai_']:['']
  await page.evaluate(id=>trial.seed(id),name)
  let back=0
  const rows=[],poses=[]
  while (rows.length<count && back<120) {
    const batch=await page.evaluate(n=>JSON.stringify(trial.advance(n)),Math.min(60,count-rows.length))
    for (const {row,pose} of JSON.parse(batch)) {
      rows.push(row)
      if (observe) poses.push(pose)
      if (!sizes[name] && actors.every(k=>row[k+'falls'] && row[k+'phase']===null)) back++
      else back=0
      if (back===120) break
    }
  }
  if (!sizes[name]) {
    assert.equal(back,120,name+' did not resume')
    for (const k of actors) {
      const order=[...new Set(rows.map(r=>r[k+'phase']).filter(v=>v!==null))]
      assert.deepEqual(order,[0,1,2,3,4],name+' '+k)
    }
  }
  return {rows,poses}
}
run(async open=>{
  const {page,meta}=await open({width:768,height:432,touch:true})
  write('source.json',meta)
  console.log('Loaded',meta.device.buffer)
  const names=process.argv.includes('--smoke')?['impact-left']:scenarios
  // A fresh page per arm prevents prior camera, rider or animation state leaking.
  const control={}
  await page.evaluate(replay,{fixtures,observe:false})
  for (const name of names) control[name]=(await play(page,name,false)).rows
  await page.close()
  const {page:qa,meta:candidate}=await open({width:768,height:432,touch:true})
  assert.equal(meta.raceSHA256,candidate.raceSHA256)
  assert.deepEqual(meta.device,candidate.device)
  const model=await qa.evaluate(install)
  write('model.json',model)
  await qa.evaluate(replay,{fixtures,observe:true})
  for (const name of names) {
    const {rows,poses}=await play(qa,name,true)
    const file=suffix=>path.join(out,name+suffix)
    const before=control[name]
    fs.writeFileSync(file('.before.json'),JSON.stringify(before))
    fs.writeFileSync(file('.json'),JSON.stringify({rows,poses}))
    const fields=Object.keys(before[0])
    const selected=rows.map(row=>Object.fromEntries(fields.map(k=>[k,row[k]])))
    assert.equal(selected.length,before.length)
    for (const [i,row] of selected.entries()) assert.deepEqual(row,before[i],name+' tick '+(i+1))
    const worst=rows.filter(x=>x.minMm!==null).sort((x,y)=>x.minMm-y.minMm)[0]
    console.log(name,rows.length,worst.minMm,worst.simS,worst.region,Math.max(...rows.map(x=>x.digitMaxRad)))
  }
}).catch(e=>{console.error(e);process.exitCode=1})
