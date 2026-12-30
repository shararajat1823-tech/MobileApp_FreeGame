// Wall-clock benchmark. Never include screenshot capture or a synthetic frame clock.
const {run,write,device}=require('./browser.cjs')
const assert=require('node:assert/strict')

function monitor() {
  const a=window.audit, renderer=a.renderer, gl=renderer.getContext(), info=renderer.info
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const raw=renderer.render.bind(renderer)
  let submit=0, frames=0, query=null, measuring=false, finishedAt=0, last=0
  const samples=[], events=[], gpu=[]
  const start=performance.now()
  const heap=()=>performance.memory?.usedJSHeapSize
  const cold={firstDrawMs:window.firstDrawMs,readyMs:start,heapBytes:heap(),gpuTimer:!!ext}
  info.autoReset=false
  info.reset()
  renderer.render=(...args)=>{
    if(ext && !query && frames%30===0){
      query=gl.createQuery()
      gl.beginQuery(ext.TIME_ELAPSED_EXT,query)
      measuring=true
    }
    const t=performance.now()
    raw(...args)
    submit+=performance.now()-t
  }
  function sample(now){
    // Registered after the production callback so counters span every pass.
    if(measuring){
      gl.endQuery(ext.TIME_ELAPSED_EXT)
      measuring=false
    }
    if(query){
      if(gl.getParameter(ext.GPU_DISJOINT_EXT)){
        gl.deleteQuery(query);query=null
      }else if(gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){
        gpu.push([now-start,gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6])
        gl.deleteQuery(query);query=null
      }
    }
    const r=a.me, state=a.status
    if(last)samples.push([now-start,now-last,window.tickCost,submit,info.render.calls,info.render.triangles,
      info.memory.geometries,info.memory.textures,gl.drawingBufferWidth,gl.drawingBufferHeight,
      a.quality,heap(),state,a.sim,r.gates,r.falls])
    if(events.at(-1)?.state!==state)events.push({ms:now-start,state,sim:a.sim,gates:r.gates,falls:r.falls})
    if(state==='race'){
      const demand=r.v*r.v*a.bend(r.s+6)*.16-r.dx*.8-r.x*2
      a.keys.clear()
      if(Math.abs(demand)>1)a.keys.add(demand>0?'right':'left')
      if(Math.abs(a.bend(r.s+14))<.005&&r.nitro>.2)a.keys.add('boost')
    }else if(state==='finish'){
      if(!finishedAt)finishedAt=now
      if(now-finishedAt>=4000){a.keys.clear();a.begin(false);finishedAt=0}
    }
    frames++;last=now;submit=0;info.reset()
    requestAnimationFrame(sample)
  }
  window.results={cold,samples,events,gpu}
  requestAnimationFrame(sample)
}

function distribution(values) {
  if(!values.length)return null
  const sorted=values.slice().sort((a,b)=>a-b)
  const p=q=>+sorted[Math.ceil(q*sorted.length)-1].toFixed(3)
  return {min:sorted[0],median:p(.5),p95:p(.95),p99:p(.99),max:sorted.at(-1)}
}
module.exports={monitor,distribution}
// Importers such as vela/compare.cjs own their arguments, including --lance-only.
if (require.main===module) {
  const duration=Number(process.argv[3]||60)
  assert(Number.isFinite(duration)&&duration>0)
  const touch=process.argv.includes('--touch')
  run(async open=>{
    const {page,meta,click}=await open({mode:'bench',...(touch?{touch,width:844,height:390}:{})})
    await page.evaluate(monitor)
    await click('go')
    await page.waitForFunction(()=>results.events.some(e=>e.state==='race'))
    await page.waitForTimeout(5000)
    const start=await page.evaluate(()=>results.samples.at(-1)[0])
    await page.waitForFunction(end=>results.samples.at(-1)[0]>=end,start+duration*1000,{timeout:duration*1000+30000,polling:250})
    const {samples,events,cold,gpu}=await page.evaluate(()=>results)
    const fields='ms intervalMs tickMs submitMs calls triangles geometries textures width height quality heapBytes state sim gates falls'.split(' ')
    write('samples.json',{fields,samples,events,gpu})
    const rows=samples.filter(s=>s[0]>start&&s[0]<=start+duration*1000)
    const stats=Object.fromEntries(fields.slice(1,12).map((key,i)=>[key,distribution(rows.map(s=>s[i+1]).filter(Number.isFinite))]))
    const intervals=rows.map(s=>s[1])
    const report={...meta,cold,events,start,duration,frames:rows.length,
      meanFPS:1000*rows.length/intervals.reduce((a,b)=>a+b,0),
      medianFPS:1000/stats.intervalMs.median,
      gpuMs:distribution(gpu.filter(([t])=>t>start&&t<=start+duration*1000).map(pair=>pair[1])),
      stats,final:await page.evaluate(device)}
    write('benchmark.json',report)
    console.log(JSON.stringify({cold,events,frames:rows.length,mean:report.meanFPS,stats,gpuMs:report.gpuMs}))
    assert(rows.length>0 && rows.some(row=>row[14]>0 || duration<30))
  }).catch(e=>{console.error(e);process.exitCode=1})
}
