// Chess, Arrow Escape, Ludo and Snakes & Ladders rooms on the in-memory Firebase stand-in, so it
// runs offline: the turn clock, friends leaving and the end of a match, a rematch without the
// friends who left, and a game that starts while a friend is in another app. Only the host's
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
const DROP_TIME='m.drop=setTimeout(()=>missing(i),75000)',TEST_DROP_MS=4000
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
   if(file===path.join(root,'friends.js'))data=shorten(data.toString(),DROP_TIME,DROP_TIME.replace('75000',TEST_DROP_MS))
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
 async function room(names,{slug='ludo',prepare,beforeStart,motion='reduce',cleared}={}){
  const contexts=await Promise.all(names.map(()=>browser.newContext({viewport:{width:390,height:844},hasTouch:true,
   reducedMotion:motion,serviceWorkers:'block'})))
  const pages=[]
  for(const c of contexts){
   await fb.route(c)
   if(cleared)await c.addInitScript(n=>localStorage.setItem('gameweplay.arrow-escape.v1',JSON.stringify({cleared:n})),cleared[pages.length])
   await c.route(/googletagmanager/,r=>r.abort())
   const p=await c.newPage()
   p.setDefaultTimeout(20000)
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
  if(prepare)for(const p of pages)await p.evaluate(prepare)
  await beforeStart?.(pages)
  await host.getByRole('button',{name:'Start game'}).click()
  const selector={ludo:'#ludo .board','snakes-and-ladders':'#climb .track',chess:'.rc-board','arrow-escape':'.ae-racers'}
  for(const p of pages)await p.locator(selector[slug]).waitFor()
  return {contexts,pages}
 }
 // A friend leaves from the room menu, as players do. They go back to all games.
 async function leave(p,game){
  await p.locator(game+' .pause').click()
  await p.locator('.friends-notice').getByRole('button',{name:'Leave game'}).click()
  await p.locator('main .list').waitFor()
 }
 const closeAll=contexts=>Promise.all(contexts.map(c=>c.close().catch(()=>{})))
 try{
  {
   const key='gameweplay.chess.match.v1'
   const {contexts,pages}=await room(['Asha','Ravi'],{slug:'chess',
    beforeStart:async pages=>{
     for(const p of pages)await p.evaluate(k=>localStorage.setItem(k,'solo'),key)
     await pages[0].locator('#friends select').selectOption('5')
    }})
   for(const p of pages){
    await p.locator('.rc-turn',{hasText:/move/}).waitFor({state:'attached'})
    assert.equal(await p.locator('[data-action=undo],[data-action=hint]').count(),0)
    assert.equal(await p.locator('.rc-clock time').last().innerText(),'05:00')
    await p.locator('#royal .gwp-mic').waitFor()
   }
   const white=await pages[0].locator('.rc-players strong').first().innerText()==='You'?0:1
   const w=pages[white],b=pages[1-white]
   assert.equal(await b.locator('.rc-board button').first().getAttribute('data-square'),'h1')
   const move=async(p,a,z)=>{
    for(const s of [a,z])await p.locator('[data-square='+s+']').click()
   }
   await move(b,'e2','e4')
   assert.equal(await b.locator('.picked,.recent').count(),0)
   let n=0
   for(const [p,a,z] of [[w,'f2','f3'],[b,'e7','e5'],[w,'g2','g4'],[b,'d8','h4']]){
    await move(p,a,z)
    n++
    for(const q of pages)await q.locator('.rc-log span').nth(n-1).waitFor()
   }
   await w.locator('.rc-result.loss').waitFor()
   await b.locator('.rc-result.win').waitFor()
   assert.equal(await b.locator('.rc-last b').textContent(),'Qh4#')
   for(const p of pages){
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'solo')
    await p.locator('[data-action=rematch]').click()
   }
   for(const p of pages)await p.locator('.rc-log [data-action=room]').waitFor()
   assert.equal(await b.locator('.rc-players strong').first().innerText(),'You')
   await w.locator('[data-action=menu]').click()
   await w.locator('[data-action=resign]').click()
   await w.locator('[data-action=giveup]').click()
   await b.locator('.rc-result.win',{hasText:'Resignation'}).waitFor()
   await w.locator('.rc-result.loss').waitFor()
   await closeAll(contexts)
   console.log('Chess rooms: colors, turns, checkmate, rematch, resignation and solo save passed')
  }
  {
   const key='gameweplay.arrow-escape.v1'
   const cleared=[6,4,2,1]
   const {contexts,pages}=await room(['Asha','Ravi','Sam','Lee'],{slug:'arrow-escape',motion:'no-preference',cleared,
    beforeStart:async ([host,...others])=>{
     const select=host.locator('.race-level')
     assert.deepEqual(await select.locator('option').allTextContents(),['Level 1','Level 2'])
     assert.equal(await select.inputValue(),'2')
     await select.selectOption('1')
     for(const guest of others){
      await guest.locator('.shared-level',{hasText:'Level 1'}).waitFor()
      assert.equal(await guest.locator('.race-level').count(),0)
     }
    }})
   const [host,guest,third,last]=pages
   const puzzle=await host.evaluate(()=>{
    const board=arrowBoard(1),moves=[],bad=board.paths.findIndex((_,i)=>arrowBlocker(board,i)>=0)
    while(board.remaining){const id=arrowHint(board);moves.push(id);arrowRemove(board,id)}
    return {moves,bad}
   })
   const tap=async(p,id)=>{
    await p.locator('canvas[aria-busy=false]').waitFor()
    const pos=await p.evaluate(id=>{
     const b=arrowBoard(1),k=b.paths[id][1],c=document.querySelector('#arrows canvas'),r=c.getBoundingClientRect()
     const at=new DOMPoint(k%b.pitch-.5,Math.floor(k/b.pitch)-.5).matrixTransform(c.getContext('2d').getTransform())
     return [r.x+at.x*r.width/c.width,r.y+at.y*r.height/c.height]
    },id)
    await p.touchscreen.tap(...pos)
   }
   await host.locator('.ae-countdown').waitFor()
   for(const p of pages){
    await p.locator('.ae-countdown').waitFor({state:'detached'})
    await p.locator('#arrows .gwp-mic').waitFor()
   }
   const colors=await host.locator('.ae-racers>div').evaluateAll(rows=>rows.map(r=>r.style.getPropertyValue('--racer')))
   assert.equal(new Set(colors).size,4)
   for(const [i,p] of pages.entries()){
    assert.equal(await p.locator('#arrows canvas').evaluate(c=>c.getContext('2d').strokeStyle),colors[i])
   }
   await Promise.all([tap(host,puzzle.moves[0]),tap(guest,puzzle.moves[0]),tap(third,puzzle.bad)])
   for(const p of pages){
    const rows=p.locator('.ae-racers>div')
    for(const i of [0,1])await rows.nth(i).getByText('1/6').waitFor()
    await rows.nth(2).getByText('♥2').waitFor()
   }
   await leave(last,'#arrows')
   for(const p of [host,guest,third])await p.locator('.ae-racers').getByText('Left').waitFor()
   // The guest can clear the board in one task, before any host echo or animation frame.
   const remaining=await guest.locator('#arrows canvas').evaluate((c,moves)=>{
    const b=arrowBoard(1)
    arrowRemove(b,moves[0])
    for(const id of moves.slice(1)){
     for(let n=0;n<=id;n++)if(b.cells[b.paths[n][0]])c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}))
     c.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))
     arrowRemove(b,id)
    }
    return document.querySelector('.ae-count span').textContent
   },puzzle.moves)
   assert.equal(remaining,'0 left')
   for(const p of [host,guest,third])await p.locator('.ae-places>div').first().getByText('6 / 6',{exact:false}).waitFor()
   await guest.locator('.ae-win .ae-prize').waitFor()
   assert(await guest.locator('.ae-places').evaluate(el=>el.clientWidth>=el.nextElementSibling.clientWidth-1))
   for(const p of [host,guest,third]){
    assert.equal(await p.locator('.ae-places bdi').first().innerText(),p===guest?'You':'Ravi')
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),JSON.stringify({cleared:cleared[pages.indexOf(p)]}))
    await p.getByRole('button',{name:'Rematch'}).click()
   }
   for(const p of [host,guest,third]){
    await p.locator('.levels',{hasText:'Level 2'}).waitFor()
    assert.equal(await p.locator('.ae-racers>div').count(),3)
   }
   await closeAll(contexts)
   console.log('Arrow rooms: concurrent taps, hearts, departure, first clear, trophy, next race and solo save passed')
  }
  {
   const {contexts,pages}=await room(['Alex','Rae'],{slug:'arrow-escape',cleared:[8,3],motion:'no-preference',
    beforeStart:async ([host,guest])=>{
     const picker=host.locator('.race-level')
     assert.equal(await picker.inputValue(),'4')
     await picker.selectOption('3')
     await guest.locator('.shared-level',{hasText:'Level 3'}).waitFor()
    }})
   for(const p of pages){
    await p.locator('.levels',{hasText:'Level 3'}).waitFor()
    await p.locator('.ae-countdown').waitFor({state:'detached'})
   }
   const [host,guest]=pages
   for(const [i,p] of pages.entries()){
    await p.locator('.ae-msg',{hasText:i?'your red':'your black'}).waitFor()
    assert.deepEqual(await p.locator('.ae-tally small').allTextContents(),['/ 4','/ 4'])
    assert.deepEqual(await p.locator('.ae-racers bdi').allTextContents(),i?['Rival','You']:['You','Rival'])
    // Inspect the actual pixels at the midpoint of each arrow's first segment.
    const inks=await p.locator('#arrows canvas').evaluate(c=>{
     const b=arrowBoard(3),ctx=c.getContext('2d'),matrix=ctx.getTransform()
     return b.paths.map(([a,z])=>{
      const pt=new DOMPoint((a%b.pitch+z%b.pitch-1)/2,(Math.floor(a/b.pitch)+Math.floor(z/b.pitch)-1)/2).matrixTransform(matrix)
      return Array.from(ctx.getImageData(pt.x,pt.y,1,1).data.slice(0,3))
     })
    })
    assert.deepEqual(inks,Array.from({length:8},(_,k)=>k%2?[238,50,78]:[19,22,33]))
   }
   const taps=(p,ids)=>p.locator('#arrows canvas').evaluate((c,ids)=>{
    const b=arrowBoard(3)
    const rect=c.getBoundingClientRect(),matrix=c.getContext('2d').getTransform()
    function hit(id){
     const k=b.paths[id][1]
     const pt=new DOMPoint(k%b.pitch-.5,Math.floor(k/b.pitch)-.5).matrixTransform(matrix)
     for(const type of ['pointerdown','pointerup'])c.dispatchEvent(new PointerEvent(type,{
      pointerType:'touch',pointerId:7,clientX:rect.x+pt.x*rect.width/c.width,clientY:rect.y+pt.y*rect.height/c.height
     }))
    }
    c.setPointerCapture=()=>{}
    try{ids.forEach(hit)}finally{delete c.setPointerCapture}
    const local=document.querySelector('.ae-racers .local')
    return [local.querySelector('strong').textContent,local.querySelectorAll('use:not(.lost)').length]
   },ids)
   // Wrong colours are harmless. Duplicate hits on a bounce cost one heart.
   assert.deepEqual(await taps(host,[1,5]),['0',3])
   assert.deepEqual(await taps(guest,[0,5,5,1,3]),['2',2])
   await host.locator('.ae-racers>div').nth(1).locator('strong',{hasText:'2'}).waitFor()
   assert.equal(await host.locator('.ae-duel-hearts .lost').count(),1)
   // Host's 0 frees red 5 and 7. The guest wins without waiting for flight frames.
   assert.deepEqual(await taps(host,[0,2]),['2',3])
   await guest.locator('.ae-racers>div').first().locator('strong',{hasText:'2'}).waitFor()
   assert.deepEqual(await taps(guest,[5,7]),['4',2])
   for(const p of pages){
    await p.locator('.ae-places>div').first().getByText('4 / 4',{exact:false}).waitFor()
    assert.equal(await p.locator('.ae-places bdi').first().innerText(),p===guest?'You':'Rae')
    assert.match(await p.locator('.ae-places>div').last().innerText(),/2 \/ 4/)
    await p.getByRole('button',{name:'Rematch'}).click()
   }
   for(const p of pages){
    await p.locator('.levels',{hasText:'Level 4'}).waitFor()
    assert.deepEqual(await p.locator('.ae-tally small').allTextContents(),['/ 4','/ 5'])
    await p.locator('.ae-countdown').waitFor({state:'detached'})
   }
   await leave(guest,'#arrows')
   await host.locator('.ae-win .ae-prize').waitFor()
   await closeAll(contexts)
   console.log('Arrow duel: shared colours, ownership, rapid taps, hearts, win, odd rematch and leave passed')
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
   const result=asha.locator('#climb dialog.climb-result');await result.waitFor()
   assert.equal(await result.locator('h2').textContent(),'Asha wins!')
   assert.deepEqual(await result.locator('tbody tr td:first-child').allTextContents(),['Asha','Ravi · Left','Meera · Left'])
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
