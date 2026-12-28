// Deterministic stress tests drive production physics inside the real browser.
// Set MOTO_APEX_CSV to retain the telemetry outside the repository.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../../web')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1024,height:630},hasTouch:true,serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{if(msg.text().includes('THREE.WebGLProgram: Shader Error'))errors.push(msg.text())})
  await page.route('**/*',route=>{
   const url=new URL(route.request().url()),file=path.join(root,url.pathname==='/'?'index.html':url.pathname)
   if(url.host!=='game.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort()
   if(file!==path.join(root,'index.html'))return route.fulfill({path:file})
   const body=fs.readFileSync(file,'utf8')
    .replaceAll('raf=requestAnimationFrame(frame)','window.draw=()=>frame(last+16)')
    .replace('const route=new Path2D()',`window.g={
     me,keys,track,limits,length,bend,drive,resetGrid,selectBike,begin,
     get status(){return state},get time(){return elapsed},step(n){while(n-->0)tick(1/120)}
    };const route=new Path2D()`)
   return route.fulfill({body,contentType:'text/html'})
  })
  await page.goto('http://game.test/#velocity-x')
  const tap=cmd=>page.locator('[data-vx="'+cmd+'"]').tap({timeout:6000})
  const p=page
  await p.waitForSelector('.vx-go')
  const rows=[]
  await tap('mode2')
  for(let j=0;j<10;j++){
   await tap('map'+j)
   await p.waitForFunction(t=>g.track===t,j,{timeout:12000})
   const set=await p.evaluate(()=>{
    const {keys,me:r,length,track,bend,limits}=g,arr=[]
    const tight=Array.from(limits).map((_,i)=>i*length/limits.length).sort((a,b)=>Math.abs(bend(b))-Math.abs(bend(a)))[0]
    for(let k=0;k<vxBikes.length;k++){
     g.selectBike(k)
     for(const v of [6,28,56])for(const dir of [-1,1])for(const nitro of [false,true]){
      g.resetGrid();Object.assign(r,{v,s:tight-7,x:0})
      let slip=0,lean=0,assist=0,rate=0,peak=0,lane=0
      for(let f=0;f<270&&!r.fall;f++){
       keys.clear();keys.add('gas')
       keys.add((Math.floor(f/45)%2?-1:1)*dir>0?'right':'left')
       if(nitro)keys.add('boost')
       if(f>=132&&f<162)keys.add('brake')
       g.drive(r,1/120)
       slip=Math.max(slip,r.slip);lean=Math.max(lean,Math.abs(r.roll));rate=Math.max(rate,Math.abs(r.rollRate))
       assist=Math.max(assist,r.assistance);peak=Math.max(peak,r.delivery);lane=Math.max(lane,Math.abs(r.x))
      }
      arr.push([track,k,v,dir,+nitro,slip,lean,rate,assist,peak,lane,r.falls,r.crashCause||'none'].map(v=>typeof v==='number'?+v.toFixed(4):v))
     }
    }
    keys.clear()
    g.selectBike(0);g.begin(false);g.step(520);draw()
    for(let k=0;k<1200&&g.status==='race';k++){
     const steer=r.v*r.v*bend(r.s+6)*.16-r.dx*.8-r.x*2
     keys.clear();if(Math.abs(steer)>1)keys.add(steer>0?'right':'left')
     if(Math.abs(bend(r.s+14))<.005&&r.nitro>.2)keys.add('boost')
     g.step(20)
     if(k%150===0)draw()
    }
    keys.clear();draw()
    return {arr,finish:[track,g.status,r.gates,r.falls,g.time,r.splits]}
   })
   assert.deepEqual(set.finish.slice(0,4),[j,'finish',3,0])
   assert.ok(set.finish[5].every(t=>t>0))
   console.log('Track',j,'complete in',set.finish[4].toFixed(2),'s')
   rows.push(...set.arr)
   if(process.env.MOTO_APEX_CSV)fs.writeFileSync(process.env.MOTO_APEX_CSV,['circuit,tune,start_mps,initial_steering,boost_requested,max_slip,max_lean_rad,max_roll_rate,max_assist,max_delivery,max_lane_m,falls,cause',...rows.map(row=>row.join(','))].join('\n'))
   if(j<9){await p.locator('.vx-skip').tap({timeout:4000});await p.evaluate(()=>draw());await tap('home');await tap('mode2')}
  }
  assert.equal(rows.length,1440)
  for(const row of rows){
   const [, , , ,boost,slip,lean,rate,assist,power,lane,falls,cause]=row
   assert.ok(lean<=1.1&&rate<=3.4&&slip<.55&&assist<=1&&lane<7.35,String(row))
   assert.equal(falls,0,String(row))
   assert.equal(cause,'none')
   assert.equal(power>0,!!boost,String(row))
  }
  assert.deepEqual(errors,[])
  console.log('Passed',rows.length,'steering cases across ten circuits and twelve setups')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
