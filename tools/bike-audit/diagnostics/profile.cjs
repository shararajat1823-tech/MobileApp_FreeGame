// Short independent wall-clock checks. The existing full benchmark and its
// sector-progress assertion remain separate. Never present these as gate runs.
const assert=require('node:assert/strict')
const {run,write,device}=require('../browser.cjs')
const {monitor,distribution}=require('../measure.cjs')
const {csv}=require('./export.cjs')
const fs=require('node:fs'),path=require('node:path')
const {out}=require('../browser.cjs')
const seconds=Number(process.argv[3]||20)
assert(Number.isFinite(seconds) && seconds>0)
const touch=process.argv.includes('--touch')
run(async open=>{
  const {page,meta}=await open({mode:'bench',...(touch?{touch,width:844,height:390}:{})})
  const ready=await page.evaluate(()=>({
    readyMs:performance.now(),
    resources:performance.getEntriesByType('resource').filter(e=>/\/(vx-|three-|velocity-)/.test(e.name))
      .map(e=>({asset:new URL(e.name).pathname,startMs:e.startTime,durationMs:e.duration,decodedBytes:e.decodedBodySize}))
  }))
  // Start the active race before timing. No clock or render intervention in the interval.
  await page.evaluate(()=>{audit.begin(false);audit.step(520)})
  await page.evaluate(monitor)
  await page.waitForFunction(()=>results.samples.length>=3 && audit.status==='race')
  const start=await page.evaluate(()=>results.samples.at(-1)[0])
  const end=start+1000*seconds
  await page.waitForFunction(end=>results.samples.at(-1)[0]>=end,end,{timeout:seconds*1000+120000,polling:250})
  const {samples,cold,gpu}=await page.evaluate(()=>results)
  const fields='ms intervalMs tickMs submitMs calls triangles geometries textures widthPx heightPx quality heapBytes state simS gates falls'.split(' ')
  const rows=samples.filter(s=>s[0]>start && s[0]<=end)
  assert(rows.length && rows.every(r=>r[12]==='race' && r[4]>0 && r[5]>0))
  const stats=Object.fromEntries(fields.slice(1,12).map((k,i)=>
    [k,distribution(rows.map(r=>r[i+1]).filter(Number.isFinite))]))
  const elapsedMs=rows.reduce((s,r)=>s+r[1],0)
  const queries=gpu.filter(([t])=>t>start && t<=end)
  const profile={...meta,touchSimulation:touch,physicalPhone:false,firstDrawMs:cold.firstDrawMs,...ready,
    start,seconds,frames:rows.length,elapsedMs,meanFPS:1000*rows.length/elapsedMs,
    over16ms67:rows.filter(r=>r[1]>16.67).length,over33ms33:rows.filter(r=>r[1]>33.33).length,
    stats,timerAvailable:cold.gpuTimer,queryCount:queries.length,gpuMs:distribution(queries.map(q=>q[1])),
    final:await page.evaluate(device)}
  write('profile.json',profile)
  write('samples.json',{fields,samples,gpu})
  fs.writeFileSync(path.join(out,'samples.csv'),csv(rows.map(v=>Object.fromEntries(fields.map((k,i)=>[k,v[i]??null])))))
  console.log({touch,frames:rows.length,fps:profile.meanFPS,intervalMs:stats.intervalMs,queryCount:queries.length})
}).catch(e=>{console.error(e);process.exitCode=1})
