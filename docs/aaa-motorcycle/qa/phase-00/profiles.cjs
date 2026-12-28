// Extra variants. Only select options via the game menu. Collect actual
// browser intervals, independent of screenshot encoding or manual stepping.
const path=require('node:path')
const assert=require('node:assert/strict')
const {run,device,write,out}=require(path.resolve('tools/bike-audit/browser.cjs'))
async function sample(){
  const a=window.audit,r=a.me,gl=a.renderer.getContext(),frames=[]
  let first=0,last=0
  await new Promise(resolve=>{
    function tick(now){
      if(!first)first=now
      const t=now-first
      if(last&&t>5000&&t<=65000){
        frames.push([t,now-last,gl.drawingBufferWidth,gl.drawingBufferHeight,a.quality,r.roll,r.tuck,r.gear,
          r.brake?1:0,r.dive,r.squat,r.look,r.delivery,r.v,r.falls,a.status])
      }
      last=now
      if(t>65000)return resolve()
      const steer=r.v*r.v*a.bend(r.s+6)*.16-r.dx*.8-r.x*2
      a.keys.clear()
      if(Math.abs(steer)>1)a.keys.add(steer>0?'right':'left')
      if(Math.abs(a.bend(r.s+14))<.005&&r.nitro>.2)a.keys.add('boost')
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  a.keys.clear()
  return frames
}
run(async open=>{
  const {page,meta,click}=await open({mode:'bench'})
  const name=process.argv[3]
  if(name==='ultra'){
    await click('settings')
    for(let i=0;i<4;i++)await click('render')
    assert.equal((await page.locator('[data-vx=render] b').innerText()).toLowerCase(),'ultra')
    await page.setViewportSize({width:3840,height:2160})
    await click('back')
  }else{
    assert.equal(name,'wet')
    await click('tracks')
    await click('map0')
  }
  await click('go')
  await page.waitForFunction(()=>audit.status==='race')
  const initial=await page.evaluate(device)
  assert.equal(initial.track,name==='wet'?'Neon Metropolis':'Skyline GP')
  const rows=await page.evaluate(sample)
  const final=await page.evaluate(device)
  const fields='ms intervalMs width height scale roll tuck gear brake dive squat look boost speed falls state'.split(' ')
  const frames=rows.length,stats={}
  fields.slice(1,-1).forEach((key,j)=>{
    const values=rows.map(r=>r[j+1]).filter(Number.isFinite).sort((a,b)=>a-b)
    const q=p=>values[Math.ceil(p*values.length)-1]
    stats[key]=[values[0],q(.5),q(.95),q(.99),values.at(-1)].map(v=>Number(v.toFixed(4)))
  })
  const full4K=rows.filter(r=>r[2]===3840&&r[3]===2160).length
  const meanFPS=1000*frames/rows.reduce((s,r)=>s+r[1],0)
  const summary={commit:meta.commit,chrome:meta.chrome,initial,final,frames,meanFPS,full4K,stats}
  write('profile.json',summary)
  write('profile-rows.json',{fields,rows})
  console.log(JSON.stringify({name,frames,meanFPS,full4K,stats}))
  assert(rows.every(r=>r.at(-1)==='race'))
  await page.screenshot({path:path.join(out,name+'.jpg'),quality:92})
}).catch(err=>{console.error(err);process.exitCode=1})
