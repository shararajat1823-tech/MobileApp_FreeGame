// Turns in friend rooms (Ludo and Snakes & Ladders), on the in-memory Firebase stand-in, so it
// runs offline: the turn clock, friends leaving and the end of a match, a rematch without the
// friends who left, a game that starts while a friend is in another app, who is ready in the
// lobby, and a friend who reloads the page, in the lobby and in the middle of a game. Only the host's
// clock passes a turn, and every board then passes the same turn. The pages get a 3 second
// clock instead of 30, and a 4 second wait for a lost friend instead of 75, to keep it short.
// Run with: node tests/web/room-turns-browser.test.cjs
const {chromium}=require('playwright')
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict')
const {createFakeFirebase}=require('./support/fake-firebase.cjs')
const root=path.resolve(__dirname,'../../web')
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.wav':'audio/wav','.webp':'image/webp','.json':'application/json'}
const fb=createFakeFirebase(),errors=[]
const TURN_TIME='const turnTime=30000',TEST_TURN_MS=3000
const DROP_TIME='m.drop=setTimeout(()=>missing(i),REJOIN_MS)',TEST_DROP_MS=4000
// Swap a constant for a shorter test value, and fail loudly if the code no longer has it.
const shorten=(code,from,to)=>{
 if(!code.includes(from))throw Error('The page no longer has '+from)
 return code.replace(from,to)
}
const server=http.createServer((req,res)=>{
 if(fb.handle(req,res))return
 const url=new URL(req.url,'http://localhost'),file=path.resolve(root,url.pathname.replace(/^\/+/,'')+(url.pathname.endsWith('/')?'index.html':''))
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
 fs.readFile(file,(err,data)=>{
  if(err)return res.writeHead(404).end()
  try{
   if(file===path.join(root,'index.html'))data=shorten(data.toString(),TURN_TIME,'const turnTime='+TEST_TURN_MS)
   if(file===path.join(root,'friends.js'))data=shorten(data.toString(),DROP_TIME,DROP_TIME.replace('REJOIN_MS',TEST_DROP_MS))
  }catch(e){return res.writeHead(500).end(e.message)}
  res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'}).end(data)
 })
})
// The player and what is happening, without the seconds left.
const turnText=p=>p.locator('#ludo .turn b').evaluate(b=>b.querySelector('bdi').textContent+b.querySelector('span').textContent)
const ludoDie='#ludo .pad .die',climbDie='#climb .pad'

;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+server.address().port+'/'
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL})
 // A room with the host first. prepare runs on every page, and beforeStart once, before the game starts.
 async function room(names,{slug='ludo',prepare,beforeStart,motion='reduce'}={}){
  const contexts=await Promise.all(names.map(()=>browser.newContext({viewport:{width:390,height:844},hasTouch:true,
   reducedMotion:motion,serviceWorkers:'block'})))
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
  if(prepare)for(const p of pages)await p.evaluate(prepare)
  await beforeStart?.(pages)
  await host.getByRole('button',{name:'Start game'}).click()
  for(const p of pages)await p.locator(slug==='ludo'?'#ludo .board':'#climb .track').waitFor()
  return {contexts,pages}
 }
 // A friend leaves from the room menu, as players do. They go back to all games.
 async function leave(p,game){
  await p.locator(game+' .pause').click()
  await p.locator('.friends-notice').getByRole('button',{name:'Leave game'}).click()
  await p.locator('main .list').waitFor()
 }
 // Plays the next steps, whoever's turn it is: rolls the die, or moves the first pawn that may move.
 async function playOn(pages,steps){
  const next=p=>p.locator('#ludo .pad .die:enabled,#ludo .pawn:enabled,#climb .pad:enabled').first()
  for(let n=0;n<steps;){
   const p=await Promise.any(pages.map(async p=>{await next(p).waitFor();return p}))
   // The short clock may pass the turn just before the tap. Then the next player goes on.
   if(await next(p).click({timeout:1500}).then(()=>true,()=>false))n++
   await p.waitForTimeout(250)
  }
 }
 // Ludo: where each pawn stands. Snakes & Ladders: the square on each player's card.
 const pawnPlaces=p=>p.locator('#ludo .pawn,#climb .player').evaluateAll(all=>all.map((e,i)=>e.matches('.player')?i+': '+e.lastChild.textContent:parseFloat(e.style.left).toFixed(1)+' '+parseFloat(e.style.top).toFixed(1)))
 const closeAll=contexts=>Promise.all(contexts.map(c=>c.close().catch(()=>{})))
 try{
  // ---- The lobby shows who is ready, and a friend who reloads gets the same seat back ----
  {
   const {contexts}=await room(['Asha','Ravi'],{beforeStart:async([asha,ravi])=>{
    const state=(p,seat)=>p.locator('#friends .roster>div').nth(seat).getAttribute('data-state')
    await asha.locator('#friends .message',{hasText:'Ravi isn’t ready yet'}).waitFor()
    assert.equal(await state(asha,1),'waiting')
    assert(await asha.locator('#friends .begin').isEnabled(),'The host may start without waiting')
    await ravi.getByRole('button',{name:'I’m ready'}).click()
    for(const p of [asha,ravi])await p.locator('#friends .roster [data-state=ready]').nth(1).waitFor()
    await asha.locator('#friends .message',{hasText:'Everyone is ready'}).waitFor()
    // The code is copied with one tap.
    await asha.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(base).origin})
    await asha.getByRole('button',{name:'Copy the room code'}).click()
    await asha.locator('#friends .hint',{hasText:'Code copied'}).waitFor()
    assert.equal(await asha.evaluate(()=>navigator.clipboard.readText()),(await asha.locator('#friends .code').innerText()).replace(/\s/g,''))
    // The reloaded page joins by itself, with the same name.
    await ravi.reload()
    await ravi.locator('#friends .roster [data-state]').nth(1).waitFor()
    assert.deepEqual(await ravi.locator('#friends .roster bdi').allTextContents(),['Asha','Ravi'])
    await asha.locator('#friends .message',{hasText:'Ravi isn’t ready yet'}).waitFor()
    assert.equal(await asha.locator('#friends .roster>div').count(),2)
   }})
   console.log('Lobby: ready states, copying the code and a reload')
   await closeAll(contexts)
  }
  // ---- A friend reloads the page in the middle of a game: the board catches up and the game goes on ----
  for(const slug of ['ludo','snakes-and-ladders']){
   const {contexts,pages}=await room(['Asha','Ravi'],{slug})
   const [asha,ravi]=pages
   // The same dice every run, with sixes, so that pawns are out and moving.
   await asha.evaluate(()=>{let n=0;Math.random=()=>[.99,.5,.99,.2,.7,.99,.35][n++%7]})
   await playOn(pages,14)
   await ravi.reload()
   await ravi.locator(slug==='ludo'?'#ludo .board':'#climb .track').waitFor()
   await ravi.locator('.friends-notice').waitFor({state:'detached'})
   await asha.locator('.friends-notice').waitFor({state:'detached'})
   await playOn(pages,1)
   await ravi.waitForTimeout(1200)
   assert.deepEqual(await pawnPlaces(ravi),await pawnPlaces(asha),slug+': both boards match after a reload')
   assert(new Set(await pawnPlaces(asha)).size>1)
   await playOn(pages,2)
   // Back asks a guest too, because the seat can't be taken again after leaving.
   await ravi.goBack()
   await ravi.getByRole('button',{name:'Keep playing'}).click()
   await ravi.goBack()
   await ravi.locator('.friends-notice').getByRole('button',{name:'Leave game'}).click()
   await ravi.locator('main .list').waitFor()
   await ravi.reload()
   await ravi.locator('main .list').waitFor()
   console.log(slug+' room: a reload takes the same seat and catches up')
   await closeAll(contexts)
  }
  // ---- Nobody rolls: the host's clock passes each turn, the same way on both boards ----
  {
   const {contexts,pages}=await room(['Asha','Ravi'])
   const [asha,ravi]=pages
   await asha.locator(ludoDie+':enabled').waitFor()
   assert.equal(await turnText(ravi),'Asha’s turn')
   // Both boards run Asha's clock.
   for(const p of pages)assert.equal(await p.locator('#ludo .seat.timed[data-seat="0"]').count(),1)
   await ravi.locator('#ludo .turn',{hasText:'Asha ran out of time'}).waitFor({timeout:TEST_TURN_MS+4000})
   await asha.locator('#ludo .turn',{hasText:'Time’s up!'}).waitFor()
   for(const p of pages)assert.equal(await p.locator('#ludo .turn small').textContent(),'Turn passed')
   await ravi.locator(ludoDie+':enabled').waitFor()
   assert.equal(await turnText(asha),'Ravi’s turn')
   assert(await asha.locator(ludoDie).isDisabled())
   // Ravi doesn't roll either. His own clock runs out, but only the host's passes the turn.
   await asha.locator('#ludo .turn',{hasText:'Ravi ran out of time'}).waitFor({timeout:TEST_TURN_MS+4000})
   await ravi.locator('#ludo .turn',{hasText:'Time’s up!'}).waitFor()
   await asha.locator(ludoDie+':enabled').waitFor()
   assert.equal(await turnText(ravi),'Asha’s turn')
   // A roll after the passes still plays the same on both boards.
   await asha.evaluate(()=>{Math.random=()=>0})
   await asha.locator(ludoDie).click()
   for(const p of pages)await p.locator('#ludo .turn',{hasText:'rolled a 1'}).waitFor()
   await ravi.locator(ludoDie+':enabled').waitFor()
   assert.equal(await turnText(asha),'Ravi’s turn')
   assert.equal(await ravi.locator('.friends-notice').count(),0,'No player sees a sync error')
   console.log('Ludo room: the host\'s clock passes turns on every board')
   await closeAll(contexts)
  }
  // ---- Two players: when one is home, the other doesn't play on alone ----
  {
   const {contexts,pages}=await room(['Asha','Ravi'],{prepare:()=>{
    const original=ludo
    ludo=(match,net)=>original({...match,pieces:[[56,56,56,55],[30,-1,-1,-1]]},net)
   }})
   const [asha]=pages
   await asha.evaluate(()=>{Math.random=()=>0})
   await asha.locator(ludoDie+':enabled').click()
   for(const p of pages){
    await p.locator('#gwr-title').waitFor()
    assert.equal(await p.locator('#gwr-title').innerText(),'Asha wins!')
    assert.deepEqual((await p.locator('.standings bdi').allTextContents()).map(n=>n.replace(' (you)','')),['Asha','Ravi'])
    assert.equal(await p.locator('#ludo .seat.timed').count(),0,'The clock stops when the match ends')
   }
   console.log('Ludo room: the match ends when only one player is left')
   await closeAll(contexts)
  }
  // ---- A friend leaves during the game: the others play on, and the leaver's turns are skipped ----
  {
   const {contexts,pages}=await room(['Asha','Ravi','Meera'])
   const [asha,ravi,meera]=pages
   await asha.locator(ludoDie+':enabled').waitFor()
   assert.equal(await asha.locator('#ludo .pawn:visible').count(),12)
   await leave(ravi,'#ludo')
   for(const p of [asha,meera]){
    await p.locator('#ludo .seat.gone[data-seat="1"]').waitFor()
    assert.equal(await p.locator('#ludo .seat[data-seat="1"] .place-label').textContent(),'Left')
    await p.locator('#ludo .turn',{hasText:'Ravi left the game'}).waitFor()
    assert.equal(await p.locator('#ludo .pawn:visible').count(),8,'Ravi\'s pawns leave the board')
   }
   // Asha rolls a 1, which can't move. The turn goes to Meera: Ravi is skipped.
   await asha.evaluate(()=>{Math.random=()=>0})
   await asha.locator(ludoDie+':enabled').click()
   await meera.locator(ludoDie+':enabled').waitFor()
   assert.equal(await turnText(asha),'Meera’s turn')
   await meera.evaluate(()=>{Math.random=()=>0})
   await meera.locator(ludoDie).click()
   await asha.locator(ludoDie+':enabled').waitFor()
   assert.equal(await turnText(meera),'Asha’s turn')
   for(const p of [asha,meera])assert.equal(await p.locator('.friends-notice').count(),0,'The game goes on for everyone else')
   console.log('Ludo room: when a friend leaves, the others play on without them')
   // When Meera leaves too, Asha is the only player left. She wins, and the room closes.
   await leave(meera,'#ludo')
   await asha.locator('#gwr-title').waitFor()
   assert.equal(await asha.locator('#gwr-title').innerText(),'Asha wins!')
   assert.deepEqual((await asha.locator('.standings bdi').allTextContents()).map(n=>n.replace(' (you)','')),['Asha','Ravi','Meera'])
   assert.deepEqual(await asha.locator('.standings strong').allTextContents(),['1st','Left','Left'])
   assert.equal(await asha.locator('#ludo .seat.timed').count(),0,'The clock stops when the match ends')
   // Nobody is left to play again with, so Play again opens Ludo's start screen.
   await asha.getByRole('button',{name:'Play again'}).click()
   await asha.getByRole('button',{name:'Play with friends'}).waitFor()
   console.log('Ludo room: when only one player is left, they win and the room closes')
   await closeAll(contexts)
  }
  // ---- A friend's page closes: after the wait they're dropped, and the game goes on ----
  {
   const {contexts,pages}=await room(['Asha','Ravi','Meera'])
   const [asha,ravi,meera]=pages
   await asha.locator(ludoDie+':enabled').waitFor()
   await ravi.context().close()
   for(const p of [asha,meera])await p.locator('.friends-notice',{hasText:'Reconnecting players…'}).waitFor()
   for(const p of [asha,meera]){
    await p.locator('#ludo .seat.gone[data-seat="1"]').waitFor({timeout:TEST_DROP_MS+8000})
    await p.locator('.friends-notice').waitFor({state:'detached'})
   }
   await asha.evaluate(()=>{Math.random=()=>0})
   await asha.locator(ludoDie+':enabled').click()
   await meera.locator(ludoDie+':enabled').waitFor()
   assert.equal(await turnText(asha),'Meera’s turn')
   console.log('Ludo room: a friend who doesn\'t come back is dropped after the wait')
   await closeAll(contexts)
  }
  // ---- A rematch is played by the friends still in the room ----
  {
   const {contexts,pages}=await room(['Asha','Ravi','Meera'],{prepare:()=>{
    // Only the first game starts with Asha one step from home.
    const original=ludo
    let first=true
    ludo=(match,net)=>original(first?(first=false,{...match,pieces:[[56,56,56,55],[-1,-1,-1,-1],[-1,-1,-1,-1]]}):match,net)
   }})
   const [asha,ravi,meera]=pages
   await asha.locator(ludoDie+':enabled').waitFor()
   await leave(ravi,'#ludo')
   for(const p of [asha,meera])await p.locator('#ludo .seat.gone[data-seat="1"]').waitFor()
   // Asha comes home first. Meera is the only one still racing, so she takes second place.
   await asha.evaluate(()=>{Math.random=()=>0})
   await asha.locator(ludoDie+':enabled').click()
   for(const p of [asha,meera]){
    await p.locator('#gwr-title').waitFor()
    assert.equal(await p.locator('#gwr-title').innerText(),'Asha wins!')
    assert.deepEqual(await p.locator('.standings strong').allTextContents(),['1st','2nd','Left'])
    assert.deepEqual((await p.locator('.standings bdi').allTextContents()).map(n=>n.replace(' (you)','')),['Asha','Meera','Ravi'])
   }
   for(const p of [asha,meera])await p.getByRole('button',{name:'Play again'}).click()
   // The new game has two players, and Meera now plays second.
   for(const p of [asha,meera]){
    await p.locator('#gwr-title').waitFor({state:'detached'})
    await p.locator('#ludo .seat[data-seat="1"]').waitFor()
    assert.equal(await p.locator('#ludo .seat').count(),2)
    assert.equal(await p.locator('#ludo .seat.gone').count(),0)
   }
   assert.equal(await meera.locator('#ludo .seat[data-seat="1"] b').textContent(),'You')
   await asha.evaluate(()=>{Math.random=()=>0})
   await asha.locator(ludoDie+':enabled').click()
   await meera.locator(ludoDie+':enabled').waitFor()
   assert.equal(await turnText(asha),'Meera’s turn')
   console.log('Ludo room: a rematch is played by the friends still in the room')
   await closeAll(contexts)
  }
  // ---- Snakes & Ladders: the host's clock passes each turn, the same way on both boards ----
  {
   const {contexts,pages}=await room(['Asha','Ravi'],{slug:'snakes-and-ladders'})
   const [asha,ravi]=pages
   await asha.locator(climbDie+':enabled').waitFor()
   for(const p of pages)await p.locator('#climb .player.timed[data-seat="0"]').waitFor()
   await Promise.all(pages.map(p=>p.locator('#climb .hint',{hasText:'Time’s up! Turn passed'}).waitFor({timeout:TEST_TURN_MS+4000})))
   await ravi.locator(climbDie+':enabled').waitFor()
   for(const p of pages)await p.locator('#climb .player.active.timed[data-seat="1"]').waitFor()
   assert(await asha.locator(climbDie).isDisabled())
   // Ravi doesn't roll either. Only the host's clock passes the turn back to Asha.
   await Promise.all(pages.map(p=>p.locator('#climb .hint',{hasText:'Time’s up! Turn passed'}).waitFor({timeout:TEST_TURN_MS+4000})))
   await asha.locator(climbDie+':enabled').waitFor()
   // A roll after the passes plays the same on both boards.
   await asha.evaluate(()=>{Math.random=()=>0})
   await asha.locator(climbDie).click()
   for(const p of pages)await p.locator('#climb .player.active[data-seat="1"]').waitFor()
   for(const p of pages)assert.deepEqual(await p.locator('#climb .position').allTextContents(),['1','0'])
   assert.equal(await ravi.locator('.friends-notice').count(),0,'No player sees a sync error')
   console.log('Snakes & Ladders room: the host\'s clock passes turns on every board')
   await closeAll(contexts)
  }
  // ---- Snakes & Ladders: friends leave. The others play on, and the last player wins ----
  {
   const {contexts,pages}=await room(['Asha','Ravi','Meera'],{slug:'snakes-and-ladders'})
   const [asha,ravi,meera]=pages
   await asha.locator(climbDie+':enabled').waitFor()
   await leave(ravi,'#climb')
   for(const p of [asha,meera]){
    await p.locator('#climb .player.gone[data-seat="1"]').waitFor()
    assert.equal(await p.locator('#climb .player[data-seat="1"] .position').textContent(),'Left')
   }
   // Asha rolls, then it's Meera's turn: Ravi is skipped.
   await asha.evaluate(()=>{Math.random=()=>0})
   await asha.locator(climbDie+':enabled').click()
   await meera.locator(climbDie+':enabled').waitFor()
   for(const p of [asha,meera])await p.locator('#climb .player.active[data-seat="2"]').waitFor()
   console.log('Snakes & Ladders room: when a friend leaves, the others play on without them')
   // Meera leaves on her own turn. Asha is the only player left, and wins.
   await leave(meera,'#climb')
   const result=asha.locator('#gwp-result');await result.waitFor()
   assert.equal(await result.locator('h2').textContent(),'Asha wins!')
   assert.deepEqual(await result.locator('.climb-standings li').evaluateAll(all=>all.map(li=>li.querySelector('bdi').textContent+' · '+li.querySelector('strong').textContent)),['Asha (you) · 1st','Ravi · Left','Meera · Left'])
   assert.equal(await asha.locator('#climb .player.timed').count(),0,'The clock stops when the game ends')
   // Nobody is left to play again with, so Play again opens the game's start screen.
   await result.getByRole('button',{name:'Play again'}).click()
   await asha.getByRole('button',{name:'Play with friends'}).waitFor()
   console.log('Snakes & Ladders room: when only one player is left, they win and the room closes')
   await closeAll(contexts)
  }
  // ---- The game starts while a friend is in another app. Their opening plays when they return ----
  {
   const {contexts,pages}=await room(['Asha','Ravi'],{motion:'no-preference',beforeStart:async([,ravi])=>{
    await ravi.evaluate(()=>{
     window.away=true
     Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.away})
     Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>window.away?'hidden':'visible'})
     document.dispatchEvent(new Event('visibilitychange'))
    })
   }})
   const [asha,ravi]=pages
   await asha.locator(ludoDie+':enabled').waitFor({timeout:15000})
   assert.equal(await ravi.locator('#gwp-intro[open]').count(),0,'No opening plays while Ravi is away')
   await ravi.evaluate(()=>{window.away=false;document.dispatchEvent(new Event('visibilitychange'))})
   await ravi.locator('#gwp-intro[open]').waitFor()
   await ravi.locator('#gwp-intro[open]').waitFor({state:'detached',timeout:15000})
   // Then Ravi's board catches up and plays on with Asha.
   await asha.evaluate(()=>{Math.random=()=>0})
   await asha.locator(ludoDie).click()
   await ravi.locator('#ludo .turn',{hasText:'rolled a 1'}).waitFor()
   await ravi.locator(ludoDie+':enabled').waitFor()
   console.log('Ludo room: a friend who was away gets the opening when they return')
   await closeAll(contexts)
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
