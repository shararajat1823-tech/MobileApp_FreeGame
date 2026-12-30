// node tools/bike-audit/vela/compare.cjs <external directory> [smoke seconds | --lance-only]
const {open,write}=require('./session.cjs')
const {monitor,distribution}=require('../measure.cjs')
const assert=require('node:assert/strict')
const smoke=Number(process.argv[3])
// Reproducible blocked random order. Long runs are additional full-film races.
let seed=7085
function shuffle(a){
 for(let i=a.length-1;i>0;i--){seed=seed*16807%2147483647;const j=seed%(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const fps=r=>r.length*1000/r.reduce((s,x)=>s+x[1],0)
async function trial(id,seconds){
 const {page,finish,meta}=await open({manual:false,vela:id.includes('V'),film:!id.includes('off')})
 try{
  await page.evaluate(()=>{audit.begin(false);audit.step(520)})
  await page.evaluate(monitor)
  await page.waitForFunction(()=>results.samples.length>3&&audit.status==='race')
  await page.waitForTimeout(smoke?500:5000)
  const t=await page.evaluate(()=>results.samples.at(-1)[0])
  const end=t+seconds*1000
  await page.waitForFunction(stop=>results.samples.at(-1)[0]>=stop,end,{timeout:seconds*1000+120000,polling:500})
  const {cold,events,samples,gpu}=await page.evaluate(()=>results)
  const rows=samples.filter(x=>x[0]>t&&x[0]<=end)
  write(id+'-data.json',{t,end,cold,events,samples,gpu})
  assert(rows.length&&rows.every(x=>x[4]&&x[5]&&x[8]===meta.dev.buffer[0]&&x[9]===meta.dev.buffer[1]&&x[10]===1&&x[12]!=='pause'))
  const stats=Object.fromEntries('interval physics submit calls triangles geometries textures width height quality heap'.split(' ').map((k,i)=>[k,distribution(rows.map(r=>r[i+1]).filter(Number.isFinite))]))
  // Separate post-timing input probe. Key event through actual brake sampling and draw submission.
  const input=await page.evaluate(async()=>{
   const pairs=[]
   for(let i=0;i<10;i++){
    audit.keys.clear();audit.begin(false);audit.step(520)
    await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,i*3)))
    window.appliedAt=0;window.pressAt=performance.now()
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowDown',bubbles:true}))
    const submit=await new Promise(resolve=>{
     function check(){
      if(window.appliedAt)return resolve(performance.now())
      if(performance.now()-window.pressAt>2000)return resolve(null)
      window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowDown',bubbles:true}))
      requestAnimationFrame(check)
     }
     requestAnimationFrame(check)
    })
    window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowDown',bubbles:true}))
    pairs.push(submit?[window.appliedAt-window.pressAt,submit-window.pressAt]:null)
   }
   return pairs
  })
  const r={id,seconds,meta,cold,events,stats,input,frames:rows.length,fps:fps(rows),race:rows.filter(x=>x[12]==='race').length,
   missed:rows.filter(r=>r[1]>16.67).length,first:fps(rows.filter(r=>r[0]<=t+Math.min(60000,seconds*500))),
   last:fps(rows.filter(r=>r[0]>end-Math.min(60000,seconds*500))),gpu:distribution(gpu.filter(r=>r[0]>t&&r[0]<=end).map(r=>r[1]))}
  write(id+'.json',r)
  console.log(id,r.fps,r.stats.interval,r.meta.dev.buffer,r.race,r.frames,input.filter(Boolean).length)
  assert(input.every(Boolean),'missing brake event')
  return r
 }finally{await finish()}
}
async function run(){
 // One matched full-film sample for an isolated before/after checkout.
 if(process.argv[3]==='--lance-only')return trial('V',60)
 const all=[]
 for(let i=1;i<=(smoke?1:3);i++){
  for(const arm of shuffle(['P','V','Poff','Voff']))all.push(await trial(arm+i,smoke||60))
 }
 if(!smoke)for(const arm of shuffle(['P','V']))all.push(await trial(arm+'stress',600))
 for(const {meta} of all)for(const k of ['gpu','buffer','quality','track','seeds','racers','tier','preset','anisotropy'])assert.deepEqual(meta.dev[k],all[0].meta.dev[k])
 write('trials.json',all)
}
run().catch(e=>{console.error(e);process.exitCode=1})
