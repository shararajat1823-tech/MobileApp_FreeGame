const {chromium}=require('playwright')
const url='https://gameweplay.com/test/#2048'
;(async()=>{
 const browser=await chromium.launch()
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'})
 await p.route('**/*',r=>r.request().url().startsWith('https://gameweplay.com/test/')?r.continue():r.abort())
 const session=await p.context().newCDPSession(p)
 await session.send('Performance.enable')
 const metrics=async()=>Object.fromEntries((await session.send('Performance.getMetrics')).metrics.filter(m=>['LayoutCount','RecalcStyleCount','JSHeapUsedSize','Nodes'].includes(m.name)).map(m=>[m.name,m.value]))
 await p.goto(url,{waitUntil:'load'})
 await p.locator('#tiles .grid').waitFor()
 const load=await p.evaluate(()=>{const e=performance.getEntriesByType('navigation')[0];return {load:e.loadEventEnd,dom:e.domContentLoadedEventEnd}})
 await p.locator('#gwp-intro').waitFor({state:'hidden'})
 await p.evaluate(()=>{
  localStorage['miniplay.2048.v1']=JSON.stringify({cells:[2,2,4,4,...Array(12).fill(0)],score:0,muted:true,prev:null})
  play(2)
 })
 await p.locator('#gwp-intro').waitFor({state:'hidden'})
 const before=await metrics()
 const result=await p.evaluate(async()=>{
  const root=document.querySelector('#tiles'),starting=performance.now(),stamps=[],immediate=[],nextFrame=[],long=[],key='miniplay.2048.v1'
  const po=new PerformanceObserver(list=>long.push(...list.getEntries().map(n=>n.duration)))
  po.observe({type:'longtask'})
  const dispatch=(d)=>root.dispatchEvent(new KeyboardEvent('keydown',{key:['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][d],bubbles:true,cancelable:true}))
  const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())))
  const first=await frame()
  let last=first,moves=0,checked=0
  for(let i=0;i<240;i++){
   const move=i%4===0
   if(move){
    const input=JSON.parse(localStorage[key]),d=[0,1,2,3].map(k=>(k+i/4)%4).find(k=>gwp2048Move(input.cells,k).changed)
    if(d===undefined)break
    const t=performance.now();dispatch(d);immediate.push(performance.now()-t);moves++
    const res=JSON.parse(localStorage[key]),plan=gwp2048Move(input.cells,d)
    if(res.score===input.score+plan.points&&res.prev.cells.every((x,j)=>x===input.cells[j]))checked++
    const tick=await frame();nextFrame.push(tick-t);stamps.push(tick-last);last=tick
   }else{const tick=await frame();stamps.push(tick-last);last=tick}
  }
  const fps=stamps.length*1000/(last-first)
  function stats(a){a.sort((x,y)=>x-y);return [50,95,99].map(n=>+a[Math.ceil(n/100*a.length)-1].toFixed(2))}
  await new Promise(r=>setTimeout(r,250));po.disconnect()
  return {ms:last-first,moves,checked,frameCount:stamps.length,fps,frameMs:stats(stamps),syncMs:stats(immediate),nextFrameMs:stats(nextFrame),longTasks:long,ghosts:root.querySelectorAll('.ghost').length}
 })
 const after=await metrics()
 console.log(JSON.stringify({browser:browser.version(),url,load,before,after,result},null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
