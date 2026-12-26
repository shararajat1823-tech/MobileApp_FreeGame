// Explicit network smoke test. Run with Playwright and node tests/web/friends.test.js.
// Each player has isolated browser storage and uses the real Firebase service.
const {chromium}=require('playwright')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../../web')
const site=process.env.GWP_ROOM_URL||'http://localhost/'
const errors=[]
;(async()=>{
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL})
 async function player(url,desktop=false){
  const p=await browser.newPage({viewport:desktop?{width:1280,height:820}:{width:375,height:710},
   hasTouch:!desktop,isMobile:!desktop,reducedMotion:'reduce',serviceWorkers:'block'})
  p.setDefaultTimeout(22000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://www.googletagmanager.com/**',r=>r.abort())
  await p.route('http://localhost/**',r=>{
   const file=path.resolve(root,new URL(r.request().url()).pathname.slice(1)||'index.html')
   return file.startsWith(root+path.sep)&&fs.existsSync(file)?r.fulfill({path:file}):r.abort()
  })
  await p.addInitScript(()=>{
   Object.defineProperty(navigator,'share',{value:async({url})=>{window.invite=url}})
  })
  await p.goto(url)
  return p
 }
 async function submit(p,name){
  await p.getByLabel('Your name',{exact:true}).fill(name)
  await p.locator('#friends .submit').click()
 }
 async function room(slug,count,prepare){
  const a=await player(site+'#'+slug),pages=[a]
  await a.getByRole('button',{name:'Play with friends',exact:true}).click()
  await submit(a,'Alex')
  await a.locator('.invite').click()
  const link=await a.evaluate(()=>window.invite)
  assert(link.includes('#'+slug+'/room/'))
  assert(await a.locator('.begin').isDisabled())
  for(let i=1;i<count;i++){
   const b=await player(i===1?link:site+'#'+slug,i===1)
   if(i>1){
    await b.getByRole('button',{name:'Play with friends',exact:true}).click()
    await b.locator('.join').click()
    await b.locator('.code-field input').fill(await a.locator('.code').innerText())
   }
   assert.equal(await b.evaluate(()=>location.hash),'#'+slug)
   await submit(b,['Alex','Rae','Sam','Lee'][i])
   await a.locator('.roster div').nth(i).waitFor()
   await b.locator('.roster div').nth(i).waitFor()
   assert(!await b.locator('.begin').isVisible())
   pages.push(b)
  }
  if(prepare)await prepare(pages)
  await a.locator('.begin').click()
  return pages
 }
 async function leave(pages){
  await pages[0].locator('#game-back').click()
  await pages[0].locator('.end-room').click()
  await pages[0].locator('main .list').waitFor()
  await pages[1].getByText('The host closed the room.').waitFor()
  for(const p of pages)await p.context().close()
 }
 async function online(page,enabled){
  await page.evaluate(async enabled=>{
   const url=performance.getEntriesByType('resource').find(e=>e.name.endsWith('/firebase-database.js')).name
   const {getApps}=await import(new URL('firebase-app.js',url).href)
   const {getDatabase,goOffline,goOnline}=await import(url)
   const db=getDatabase(getApps().find(app=>app.name==='gwp-ludo'))
   if(enabled)goOnline(db)
   else goOffline(db)
  },enabled)
 }
 async function roomRecovery(slug){
  const host=await player(site+'#'+slug+'/room')
  await submit(host,'Alex')
  const code=await host.locator('.code').innerText()
  await host.locator('.invite').click()
  const guest=await player(await host.evaluate(()=>window.invite))
  await online(host,false)
  await host.locator('.message').filter({hasText:'Reconnecting'}).waitFor()
  await submit(guest,'Rae')
  await guest.locator('.message').filter({hasText:'Waiting for the host'}).waitFor()
  await online(host,true)
  await host.locator('.begin:enabled').waitFor()
  await guest.locator('.roster div').nth(1).waitFor()
  await online(guest,false)
  await guest.locator('.message').filter({hasText:/Trying to join again|Reconnecting/}).waitFor()
  await online(guest,true)
  await guest.locator('.message').filter({hasText:'Connected'}).waitFor()
  await host.locator('.begin:enabled').waitFor()
  assert.equal(await host.locator('.roster div').count(),2)
  for(const back of [()=>host.locator('.return').click(),()=>host.goBack(),()=>host.locator('#game-back').click()]){
   await back()
   await host.getByRole('button',{name:'Stay in Room'}).click()
   assert.equal(await host.locator('.code').innerText(),code)
   assert(await host.locator('.begin').isEnabled())
   assert.equal(await guest.locator('.code').innerText(),code)
  }
  await host.locator('.return').click()
  await host.locator('.end-room').click()
  await host.locator('main .friends').waitFor()
  await guest.getByText('The host closed the room.').waitFor()
  assert.equal(await guest.locator('.join').getAttribute('aria-pressed'),'true')
  assert.equal(await guest.locator('.code-field input').inputValue(),code.replaceAll(' ',''))
  for(const p of [host,guest])await p.context().close()
  console.log(slug,'host recovery, guest retries, same invite, in-app and browser Back passed')
 }
 try{
  const chess=await room('chess',2)
  for(const p of chess)await p.locator('.rc-turn',{hasText:/move/}).waitFor({state:'attached'})
  const white=await chess[0].locator('.rc-players strong').first().innerText()==='You'?0:1
  for(const [p,from,to,san] of [[chess[white],'e2','e4','e4'],[chess[1-white],'e7','e5','e5']]){
   for(const sq of [from,to])await p.locator('[data-square='+sq+']').click()
   for(const q of chess)await q.locator('.rc-log span',{hasText:san}).waitFor()
   if(san==='e4'){
    await online(chess[1],false)
    await chess[0].locator('.friends-notice').waitFor()
    const time=await chess[0].locator('.rc-clock.active time').innerText()
    await chess[0].waitForTimeout(1200)
    assert.equal(await chess[0].locator('.rc-clock.active time').innerText(),time)
    await online(chess[1],true)
    for(const q of chess)await q.locator('.friends-notice').waitFor({state:'detached'})
   }
  }
  await leave(chess)
  console.log('Royal Chess: invitations, moves, reconnect and paused clock passed')
  const arrows=await room('arrow-escape',3)
  for(const p of arrows){
   await p.locator('.ae-racers').waitFor()
   await p.locator('.ae-countdown').waitFor({state:'detached'})
  }
  const canvas=arrows[2].locator('#arrows canvas')
  const steps=await arrows[2].evaluate(()=>arrowHint(arrowBoard(1))+1)
  for(let i=0;i<steps;i++)await canvas.press('ArrowRight')
  await canvas.press('Enter')
  for(const p of arrows)await p.locator('.ae-racers>div').nth(2).getByText('1/6').waitFor()
  await leave(arrows)
  console.log('Arrow Escape: invitations, code entry, countdown and shared progress passed')
  for(const desktop of [false,true]){
   const p=await player(site+'#tic-tac-toe'+(desktop?'':'/room/ABCDABCDABCD'),desktop)
   await p.locator('#ttt .cell').first().waitFor()
   assert.equal(await p.evaluate(()=>location.hash),'#tic-tac-toe')
   await p.evaluate(()=>friends())
   assert.equal(await p.locator('#friends,.friends-mini,#ttt .friends,#ttt .room-info').count(),0)
   assert.equal(await p.locator('#ttt .cell').count(),9)
   assert.equal(await p.locator('#ttt .pick option').count(),4)
   if(desktop)await p.locator('#ttt [data-mode=duo]').click()
   else await p.locator('#ttt .pick select').selectOption('duo')
   for(const i of [0,1])await p.locator('#ttt .cell').nth(i).click()
   for(const mark of ['X','O'])assert.equal(await p.locator('#ttt .cell[data-m='+mark+']').count(),1)
   assert(!await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('friends.js'))))
   await p.context().close()
  }
  console.log('Tic Tac Toe: local modes, retired invitations and no online lobby passed')
  for(const slug of ['ludo','snakes-and-ladders'])await roomRecovery(slug)
  const ludo=await room('ludo',4,async pages=>{
   for(const p of pages){
    await p.emulateMedia({reducedMotion:'no-preference'})
    await p.evaluate(()=>{
     window.effects=[]
     for(const type of [AudioBufferSourceNode,OscillatorNode]){
      const start=type.prototype.start
      type.prototype.start=function(...args){
       if(this.context===gameContext)effects.push(this.buffer?.duration||0)
       return start.apply(this,args)
      }
     }
    })
   }
  })
  await Promise.all(ludo.map(async p=>{
   await p.locator('#gwp-intro[open] canvas').waitFor()
   await p.waitForFunction(()=>gameContext.state==='running'&&effects.some(d=>d>2))
   await p.locator('#gwp-intro[open]').waitFor({state:'hidden'})
   await p.emulateMedia({reducedMotion:'reduce'})
  }))
  const roll=async(pages,seat,value,button)=>{
   // Let the host process the previous guest's request before changing its die.
   const die=pages[seat].locator(button+':enabled')
   await die.waitFor()
   if(button==='#ludo .die'){
    const p=pages[seat]
    assert.equal(await p.locator('#ludo .die').count(),1)
    const tint=await p.locator('#ludo .pad .die canvas').getAttribute('data-tint')
    assert.equal(tint,await p.locator('#ludo .seat.active').evaluate(el=>el.style.getPropertyValue('--hue')))
   }
   await pages[0].evaluate(n=>{Math.random=()=>(n-.5)/6},value)
   await die.click()
  }
  // Force the sixth attempt for each player, then exercise normal play.
  for(let attempt=1;attempt<=5;attempt++){
   for(let i=0;i<ludo.length;i++)await roll(ludo,i,6,'#ludo .die')
  }
  await roll(ludo,0,6,'#ludo .die')
  for(const p of ludo)await p.locator('#ludo .turn').getByText('rolled a 6',{exact:false}).waitFor()
  await ludo[0].locator('#game-back').click()
  await ludo[0].getByRole('button',{name:'Stay in Room'}).click()
  for(const p of ludo.slice(1))assert.equal(await p.locator('#ludo .pawn:enabled').count(),0)
  await ludo[0].locator('.pawn:enabled').first().click()
  await roll(ludo,0,2,'#ludo .die')
  await ludo[1].locator('#ludo .die:enabled').waitFor()
  for(const p of ludo){
   await p.locator('#ludo [aria-label="Blue pawn 1 at step 2"]').waitFor()
   assert(await p.evaluate(()=>effects.includes(0)&&effects.some(d=>d>0&&d<2)),'pawn and dice audio')
   assert.equal(await p.evaluate(()=>localStorage.getItem('ludo.match.v1')),null)
  }
  await leave(ludo)
  console.log('Ludo: link, manual code, four seats, shared dice, pawn choice and auto-move passed')
  // Start both real game engines near the finish. The guest plays the full capture
  // animation while the reduced-motion host is already making the next move.
  const duel=await room('ludo',2,async pages=>{
   await pages[1].emulateMedia({reducedMotion:'no-preference'})
   for(const p of pages)await p.evaluate(()=>{
    localStorage.setItem('ludo.match.v1','existing local game')
    const original=ludo
    ludo=(match,net)=>original({...match,pieces:[[48,56,56,56],[24,56,56,56]]},net)
   })
  })
  await roll(duel,0,2,'#ludo .die')
  await duel[1].locator('.capture-scene').waitFor()
  await roll(duel,0,6,'#ludo .die')
  for(const p of duel){
   await p.locator('#gwr-title').waitFor()
   assert.equal(await p.locator('#ludo .die:enabled').count(),0)
   assert.equal(await p.locator('.standings li').count(),2)
   assert.equal(await p.locator('#ludo .finished').count(),7)
   assert.equal(await p.locator('#ludo .yard').count(),1)
   assert.equal(await p.evaluate(()=>localStorage.getItem('ludo.match.v1')),'existing local game')
  }
  for(const p of duel)await p.locator('.primary-result').click()
  await duel[0].locator('#ludo .die:enabled').waitFor()
  await leave(duel)
  console.log('Ludo: capture, extra turn, animation queue, finish and existing save passed')
  const race=await room('ludo',4,async pages=>{
   for(const p of pages)await p.evaluate(()=>{
    const original=ludo
    ludo=(match,net)=>original({...match,turn:2,pieces:Array.from({length:4},()=>[56,56,56,55])},net)
   })
  })
  // Once three players are home, the last one doesn't play on alone: the match ends.
  for(const i of [2,3,0])await roll(race,i,1,'#ludo .die')
  for(const p of race){
   await p.locator('#gwr-title').waitFor()
   assert.equal(await p.locator('#gwr-title').innerText(),'Sam wins!')
   assert.equal(await p.locator('#ludo .turn bdi').textContent(),'Sam')
   const names=await p.locator('.standings bdi').allTextContents()
   assert.deepEqual(names.map(n=>n.replace(' (you)','')),['Sam','Lee','Alex','Rae'])
  }
  for(const p of race)await p.locator('.primary-result').click()
  await race[2].locator('#ludo .die:enabled').waitFor()
  await leave(race)
  console.log('Ludo: final order and rematch synced on four devices')
  const climb=await room('snakes-and-ladders',4)
  const rolls=[1,3,4,5]
  for(const [seat,value] of rolls.entries()){
   await roll(climb,seat,value,'#climb .pad')
   if(seat===0){
    await climb[1].locator('#climb .pad:enabled').waitFor()
    await online(climb[1],false)
    await climb[1].locator('.friends-notice').waitFor()
    await online(climb[1],true)
    await climb[1].locator('.friends-notice').waitFor({state:'detached'})
   }
  }
  await climb[0].locator('#climb .pad:enabled').waitFor()
  for(const p of climb){
   await p.locator('#climb .player.active').filter({hasText:'Alex'}).waitFor()
   assert.deepEqual(await p.locator('#climb .position').allTextContents(),rolls.map(String))
   assert.equal(await p.evaluate(()=>localStorage.getItem('gameweplay.ladders.v1')),null)
  }
  await leave(climb)
  assert.deepEqual(errors,[])
  console.log('Snakes & Ladders: shared positions, turns and isolated saves passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
