const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {readFileSync}=require('fs'),path=require('path')
// Inspect the real shader, outlets, input and brake cutoff in an
// isolated local build. No application test hooks are shipped.
const [,,dest,stage]=process.argv
const root=path.resolve(stage)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(let edition=0;edition<=5;edition++){
  const calm=edition===5,screen=calm?'landscape':'portrait'
  const errors=[]
  const p=await browser.newPage({viewport:screen==='portrait'?{width:430,height:932}:{width:844,height:390},hasTouch:true,serviceWorkers:'block',reducedMotion:calm?'reduce':'no-preference'})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(/Shader Error|GL_INVALID|program not valid|TypeError:|ReferenceError:|WebGL.*error/i.test(m.text()))errors.push(m.text())})
  await p.route('**/*',rt=>{
    const u=new URL(rt.request().url()),f=path.join(root,u.pathname==='/test/'?'index.html':u.pathname.slice(6))
    if(u.host!=='game.test'||!f.startsWith(root+path.sep)||!require('fs').existsSync(f))return rt.abort()
    if(f!==path.join(root,'index.html'))return rt.fulfill({path:f})
    const body=readFileSync(f,'utf8').replaceAll('raf=requestAnimationFrame(frame)','window.drawRace=ms=>frame(last+(ms||16))')
     .replace('const route=new Path2D()', 'window.probe={begin,pause,cycle,me,racers,camera,keys,get count(){return count},get elapsed(){return elapsed},get state(){return state},step(n){while(n-->0)tick(1/120)}};const route=new Path2D()')
    return rt.fulfill({body,contentType:'text/html'})
  })
  await p.goto('http://game.test/test/#velocity-x')
  await p.waitForSelector('.vx-go',{timeout:8000})
  const click=id=>p.locator('[data-vx="'+id+'"]').click()
  for(let i=0;i<Math.min(4,edition);i++)await click('nextbike')
  if(!await p.locator('[data-vx="mode2"]').isVisible())await click('tools')
  await click('mode2');await click('map'+(calm?9:8))
  await click('go')
  await p.evaluate(()=>{drawRace();probe.step(Math.ceil(probe.count*120)+102);drawRace()})
  const folder=path.join(dest,String(edition))
  require('fs').mkdirSync(folder,{recursive:true})
  const advance=async(ms=32)=>p.evaluate(ms=>{drawRace(ms);const {me:r}=probe;
   return {state:probe.state,speed:r.v,power:r.delivery,thrust:r.thrust,
     led:r.jets.map(j=>j.light.visible),jets:r.jets.map(j=>j.jet.visible),phase:r.jets.map(j=>j.jet.material.uniforms.phase.value),burn:r.jets.map(j=>j.jet.material.uniforms.burn.value)}
   },ms)
  const expected=edition>=4?3:1
  const check=async(label,on,ms)=>{
   const q=await advance(ms)
   assert.equal(q.jets.length,expected)
   assert.ok(q.jets.every(v=>v===on),label+' '+JSON.stringify(q))
   assert.ok(q.led.every(v=>v===on))
   if(on)assert.ok(q.power>0&&q.burn.every(v=>v>0))
   return q
  }
  await check('idle',false)
  await p.keyboard.down('Shift')
  const first=await check('ignition',true)
  for(let i=0;i<9;i++)await advance()
  const full=await check('full',true)
  assert.equal(first.phase[0]===full.phase[0],calm)
  assert.ok(full.burn[0]>first.burn[0])
  await p.screenshot({path:path.join(folder,'full.jpg'),type:'jpeg',quality:97})
  await p.keyboard.up('Shift')
  await check('decay',true)
  for(let i=0;i<7;i++)await advance(50)
  const release=await check('released',false,57)
  await p.keyboard.down('Shift')
  await check('reapply',true,70)
  await p.keyboard.down('Space')
  const stop=await check('brake',false,40)
  assert.deepEqual(errors,[])
  await p.keyboard.up('Shift')
  await p.keyboard.up('Space')
  // A tap shorter than one physics tick must still ignite and then expire.
  await p.locator('[data-key=boost]').tap()
  await check('tap',true)
  for(let i=0;i<12;i++)await advance(60)
  await check('tap ended',false)
  assert.deepEqual(errors,[])
  console.log('Edition',Math.min(4,edition),calm?'reduced':'animated',first.burn,full.burn,release.power,stop.power)
  await p.close()
 }
 console.log('Five editions, blue jets, tap, hold, release, reduced motion and brake passed')
 }finally{await browser.close()}
})()
