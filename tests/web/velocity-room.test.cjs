// Exercise real browser rooms against the in-memory Firebase transport.
const {chromium}=require('playwright')
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict')
const {createFakeFirebase}=require('./support/fake-firebase.cjs')
const root=path.resolve(__dirname,'../../web')
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.wav':'audio/wav','.webp':'image/webp','.json':'application/json'}
const fb=createFakeFirebase(),errors=[]
const server=http.createServer((req,res)=>{
 if(fb.handle(req,res))return
 const url=new URL(req.url,'http://localhost'),file=path.resolve(root,url.pathname.replace(/^\/+/,'')+(url.pathname.endsWith('/')?'index.html':''))
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
 fs.readFile(file,(err,data)=>{
  if(err)return res.writeHead(404).end()
  try{
   if(file===path.join(root,'friends.js'))data=data.toString().replace('const net={drive,','window.breakLink=()=>link.close();const net={drive,')
   if(file===path.join(root,'index.html'))data=data.toString().replace('function connectGrid(){','function connectGrid(){window.grid={racers,track,length,round:net.round,state:()=>state};')
  }catch(e){return res.writeHead(500).end(e.message)}
  res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'}).end(data)
 })
})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+server.address().port+'/'
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL,args:['--enable-unsafe-swiftshader']})
 // A room with the host first. prepare runs on every page, and beforeStart once, before the game starts.
 async function room(names,{slug,beforeStart}){
  const contexts=await Promise.all(names.map(()=>browser.newContext({viewport:{width:390,height:844},hasTouch:true,
   reducedMotion:'reduce',serviceWorkers:'block'})))
  const pages=[]
  for(const c of contexts){
   await fb.route(c)
   await c.route(/googletagmanager/,r=>r.abort())
   const p=await c.newPage()
   p.setDefaultTimeout(30000)
   p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
   pages.push(p)
  }
  const [host,...guests]=pages
  await host.goto(base+'#'+slug)
  await host.getByRole('button',{name:'Play with friends'}).click()
  await host.locator('#friends input').first().fill(names[0])
  await host.getByRole('button',{name:'Create private room'}).click()
  await host.locator('#friends .code').waitFor()
  const code=(await host.locator('#friends .code').innerText()).replace(/\s/g,'')
  for(const [i,g] of guests.entries()){
   await g.goto(base+'#'+slug+'/room/'+code)
   await g.locator('#friends input').first().fill(names[i+1])
   await g.locator('#friends .submit').click()
   await host.locator('#friends .roster').getByText(names[i+1],{exact:true}).waitFor()
  }
  await beforeStart?.(pages)
  await host.getByRole('button',{name:'Start game'}).click()
  for(const p of pages)await p.locator('#vx .vx-bar').waitFor()
  return {contexts,pages}
 }
 const closeAll=contexts=>Promise.all(contexts.map(c=>c.close()))
 try{
  const {contexts,pages}=await room(['Asha','Ravi','Lee','Maya'],{
   slug:'velocity-x',
   beforeStart:async([host,...guests])=>{
    // Only the first guest opts into auto turn. The host must keep the
    // other players' independent manual steering when input is relayed.
    await guests[0].evaluate(()=>{
     const session=vxSession()
     session.save.settings={...session.save.settings,autoTurn:true}
     session.persist()
    })
    assert.ok(await host.locator('.begin').isDisabled())
    await guests[0].locator('.vx-ready').click()
    await guests[0].getByText('Ready ✓ · Cancel').waitFor()
    await host.locator('.vx-circuit').selectOption('2')
    for(const guest of guests){
     await guest.locator('.vx-course',{hasText:'Coastal Paradise'}).waitFor()
     await guest.getByText('Ready to race',{exact:true}).click()
    }
    await host.waitForSelector('.begin:enabled')
   }
  })
  const [host,guest,third,last]=pages
  for(const p of pages){
   await p.waitForFunction(()=>Number(document.querySelector('.vx-meter span').textContent)>5)
   assert.ok((await p.locator('.vx-bar b').textContent()).includes('/4   LAP 1/3'))
   assert.equal(await p.locator('.room-mic .gwp-mic').count(),1)
   assert.equal(await p.locator('.vx-order div').count(),4)
   assert.equal(await p.evaluate(()=>grid.track),2)
  }
  await host.waitForFunction(()=>grid.racers[1].v>12)
  assert.deepEqual(await host.evaluate(()=>grid.racers.slice(1).map(r=>r.autoTurn)),[true,false,false])
  await guest.keyboard.down('Space')
  await host.waitForFunction(()=>grid.racers[1].brake)
  await guest.keyboard.up('Space')
  await guest.keyboard.down('Shift')
  await host.waitForFunction(()=>grid.racers[1].boost)
  await guest.keyboard.up('Shift')
  assert.ok(await guest.evaluate(()=>grid.racers[0].s>0))
  // A guest sees the same detached rider and recovery as the host.
  await host.evaluate(()=>Object.assign(grid.racers[2],{v:29,x:7.349,dx:5.2,impact:0,grace:0}))
  for(const p of [host,third,guest])await p.waitForFunction(()=>{
   const r=grid.racers[2]
   return r.fall&&r.runner.visible&&r.rider.parent===r.runner
  })
  await third.waitForFunction(()=>grid.racers[2].fall?.phase===3)
  await third.waitForFunction(()=>{const r=grid.racers[2];return !r.fall&&r.rider.parent===r.body&&r.v>1})
  await guest.evaluate(()=>window.breakLink())
  await host.getByText('Reconnecting players…').waitFor()
  const paused=await host.evaluate(()=>grid.racers[0].s)
  await host.waitForTimeout(200)
  assert.equal(await host.evaluate(()=>grid.racers[0].s),paused)
  await host.waitForFunction(s=>grid.racers[0].s>s,paused)
  await guest.waitForFunction(s=>grid.racers[0].s>s,paused)
  await last.getByRole('button',{name:'Room options'}).click()
  await last.getByRole('button',{name:'Leave game'}).click()
  await host.locator('.vx-order',{hasText:'Left · Maya'}).waitFor()
  await guest.locator('.vx-order',{hasText:'Left · Maya'}).waitFor()
  await host.evaluate(()=>{grid.racers[1].gates=8;grid.racers[1].s=grid.length*3-.01;grid.racers[1].v=50})
  for(const p of [host,guest,third]){
   await p.locator('[data-vx=again]').waitFor()
   assert.match(await p.locator('.vx-order div').first().textContent(),/1 · Ravi/)
  }
  assert.equal(await guest.locator('.vx-result h1').innerText(),'VICTORY')
  for(const p of [host,guest,third])await p.locator('[data-vx=again]').click()
  for(const p of [host,guest,third])await p.waitForFunction(()=>grid.round===2&&grid.state()==='race'&&grid.racers.length===3)
  await host.getByRole('button',{name:'Room options'}).click()
  await host.getByRole('button',{name:'End game for everyone'}).click()
  await host.locator('.end-room').click()
  await guest.getByText('The host closed the room.').waitFor()
  await closeAll(contexts)
  assert.deepEqual(errors,[])
  console.log('Velocity X four-player room, readiness, input relay, reconnect, drop, finish, rematch and host exit passed')
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
