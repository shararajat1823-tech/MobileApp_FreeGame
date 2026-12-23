// Ludo's turn clock and last-player ending in a friend room, on the in-memory Firebase
// stand-in, so it runs offline. Only the host's clock passes a turn, and every board then
// passes the same turn. The pages get a 3 second clock instead of 30, to keep the test short.
// Run with: node tests/web/ludo-turns-browser.test.cjs
const {chromium}=require('playwright')
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict')
const {createFakeFirebase}=require('./support/fake-firebase.cjs')
const root=path.resolve(__dirname,'../../web')
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.wav':'audio/wav','.webp':'image/webp','.json':'application/json'}
const fb=createFakeFirebase(),errors=[]
const TURN_TIME='const turnTime=30000',TEST_TURN_MS=3000
const server=http.createServer((req,res)=>{
 if(fb.handle(req,res))return
 const url=new URL(req.url,'http://localhost'),file=path.resolve(root,url.pathname.replace(/^\/+/,'')+(url.pathname.endsWith('/')?'index.html':''))
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
 fs.readFile(file,(err,data)=>{
  if(err)return res.writeHead(404).end()
  if(file===path.join(root,'index.html')){
   const code=data.toString()
   if(!code.includes(TURN_TIME))return res.writeHead(500).end('index.html no longer has '+TURN_TIME)
   data=code.replace(TURN_TIME,'const turnTime='+TEST_TURN_MS)
  }
  res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'}).end(data)
 })
})
// The player and what is happening, without the seconds left.
const turnText=p=>p.locator('#ludo .turn b').evaluate(b=>b.querySelector('bdi').textContent+b.querySelector('span').textContent)

;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+server.address().port+'/'
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL})
 // A Ludo room with the host first. prepare runs on every page before the game starts.
 async function room(names,prepare){
  const contexts=await Promise.all(names.map(()=>browser.newContext({viewport:{width:390,height:844},hasTouch:true,
   reducedMotion:'reduce',serviceWorkers:'block'})))
  const pages=[]
  for(const c of contexts){
   await fb.route(c)
   await c.route(/googletagmanager/,r=>r.abort())
   const p=await c.newPage()
   p.setDefaultTimeout(20000)
   p.on('pageerror',e=>errors.push(e.message))
   pages.push(p)
  }
  const [host,...guests]=pages
  await host.goto(base+'#ludo')
  await host.getByRole('button',{name:'Play with friends'}).click()
  await host.locator('#friends input').first().fill(names[0])
  await host.getByRole('button',{name:'Create private room'}).click()
  await host.locator('#friends .code').waitFor()
  const code=(await host.locator('#friends .code').innerText()).replace(/\s/g,'')
  for(const [i,g] of guests.entries()){
   await g.goto(base+'#ludo/room/'+code)
   await g.locator('#friends input').first().fill(names[i+1])
   await g.locator('#friends .submit').click()
   await host.locator('#friends .roster').getByText(names[i+1],{exact:true}).waitFor()
  }
  if(prepare)for(const p of pages)await p.evaluate(prepare)
  await host.getByRole('button',{name:'Start game'}).click()
  for(const p of pages)await p.locator('#ludo .board').waitFor()
  return {contexts,pages}
 }
 try{
  // ---- Nobody rolls: the host's clock passes each turn, the same way on both boards ----
  {
   const {contexts,pages}=await room(['Asha','Ravi'])
   const [asha,ravi]=pages
   await asha.locator('#ludo .pad .die:enabled').waitFor()
   assert.equal(await turnText(ravi),'Asha’s turn')
   // Both boards run Asha's clock.
   for(const p of pages)assert.equal(await p.locator('#ludo .seat.timed[data-seat="0"]').count(),1)
   await ravi.locator('#ludo .turn',{hasText:'Asha ran out of time'}).waitFor({timeout:TEST_TURN_MS+4000})
   await asha.locator('#ludo .turn',{hasText:'Time’s up!'}).waitFor()
   for(const p of pages)assert.equal(await p.locator('#ludo .turn small').textContent(),'Turn passed')
   await ravi.locator('#ludo .pad .die:enabled').waitFor()
   assert.equal(await turnText(asha),'Ravi’s turn')
   assert(await asha.locator('#ludo .pad .die').isDisabled())
   // Ravi doesn't roll either. His own clock runs out, but only the host's passes the turn.
   await asha.locator('#ludo .turn',{hasText:'Ravi ran out of time'}).waitFor({timeout:TEST_TURN_MS+4000})
   await ravi.locator('#ludo .turn',{hasText:'Time’s up!'}).waitFor()
   await asha.locator('#ludo .pad .die:enabled').waitFor()
   assert.equal(await turnText(ravi),'Asha’s turn')
   // A roll after the passes still plays the same on both boards.
   await asha.evaluate(()=>{Math.random=()=>0})
   await asha.locator('#ludo .pad .die').click()
   for(const p of pages)await p.locator('#ludo .turn',{hasText:'rolled a 1'}).waitFor()
   await ravi.locator('#ludo .pad .die:enabled').waitFor()
   assert.equal(await turnText(asha),'Ravi’s turn')
   assert.equal(await ravi.locator('.friends-notice').count(),0,'No player sees a sync error')
   console.log('Ludo room: the host\'s clock passes turns on every board')
   await Promise.all(contexts.map(c=>c.close()))
  }
  // ---- Two players: when one is home, the other doesn't play on alone ----
  {
   const {contexts,pages}=await room(['Asha','Ravi'],()=>{
    const original=ludo
    ludo=(match,net)=>original({...match,pieces:[[56,56,56,55],[30,-1,-1,-1]]},net)
   })
   const [asha,ravi]=pages
   await asha.evaluate(()=>{Math.random=()=>0})
   await asha.locator('#ludo .pad .die:enabled').click()
   for(const p of pages){
    await p.locator('#gwr-title').waitFor()
    assert.equal(await p.locator('#gwr-title').innerText(),'Asha wins!')
    assert.deepEqual((await p.locator('.standings bdi').allTextContents()).map(n=>n.replace(' (you)','')),['Asha','Ravi'])
    assert.equal(await p.locator('#ludo .seat.timed').count(),0,'The clock stops when the match ends')
   }
   console.log('Ludo room: the match ends when only one player is left')
   await Promise.all(contexts.map(c=>c.close()))
  }
  // ---- While a room waits for a player to reconnect, nobody can play, so the clock stops ----
  {
   const c=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'})
   const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message))
   await c.route(/googletagmanager|gstatic/,r=>r.abort())
   await p.goto(base+'#ludo')
   await p.evaluate(()=>{
    // A host's view of a two-player room. pass() applies the pass, as friends.js does.
    window.room={held:true,passes:0}
    let apply
    const net={seat:0,names:['Asha','Ravi'],round:1,PASS:-1,turn(seat,choices,fn){apply=fn},send(){},
     pass(){room.passes++;const fn=apply;apply=null;fn(-1);return true},held:()=>room.held,info(){},again(){},finish(){}}
    ludo({mode:1,difficulty:1,playerNames:net.names},net)
   })
   await p.locator('#ludo .seat.timed[data-seat="0"]').waitFor()
   await p.waitForTimeout(TEST_TURN_MS*2)
   assert.equal(await p.evaluate(()=>room.passes),0,'No pass while the room is held')
   assert.equal(await p.locator('#ludo .seat.timed[data-seat="0"]').count(),1)
   await p.evaluate(()=>{room.held=false})
   await p.locator('#ludo .turn',{hasText:'Time’s up!'}).waitFor({timeout:TEST_TURN_MS+2000})
   assert.equal(await p.evaluate(()=>room.passes),1)
   await p.locator('#ludo .seat.timed[data-seat="1"]').waitFor()
   console.log('Ludo room: the clock stops while a player reconnects')
   await c.close()
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
