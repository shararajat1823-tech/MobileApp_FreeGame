// Explicit network smoke test. Run with Playwright and node tests/web/friends.test.js.
// Each player has isolated browser storage and uses the real signaling service.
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
   // Observe the real PeerJS instance so tests can interrupt signaling only.
   let Peer
   Object.defineProperty(window,'Peer',{configurable:true,get:()=>Peer,set:ctor=>{
    Peer=class extends ctor{constructor(...args){super(...args);window.roomPeer=this}}
   }})
   // Close a guest channel once to check that the same seat can reconnect.
   const create=RTCPeerConnection.prototype.createDataChannel
   RTCPeerConnection.prototype.createDataChannel=function(...args){
    return window.lastChannel=create.apply(this,args)
   }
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
 async function ludoRecovery(){
  const host=await player(site+'#ludo/room')
  await submit(host,'Alex')
  const code=await host.locator('.code').innerText()
  await host.locator('.invite').click()
  const guest=await player(await host.evaluate(()=>window.invite))
  // Neither a failed offer nor a signaling interruption should destroy the host.
  await host.evaluate(()=>roomPeer.emit('error',{type:'webrtc'}))
  assert.equal(await host.locator('.code').innerText(),code)
  await host.context().setOffline(true)
  await host.evaluate(()=>roomPeer.disconnect())
  await host.locator('.message').filter({hasText:'Reconnecting'}).waitFor()
  await submit(guest,'Rae')
  await guest.waitForFunction(()=>window.lastChannel)
  await guest.evaluate(()=>roomPeer.emit('error',{type:'peer-unavailable'}))
  await guest.locator('.message').filter({hasText:'Waiting for the host'}).waitFor()
  await host.context().setOffline(false)
  await host.locator('.begin:enabled').waitFor()
  await guest.locator('.roster div').nth(1).waitFor()
  await guest.evaluate(()=>lastChannel.close())
  await guest.locator('.message').filter({hasText:'Trying to join again'}).waitFor()
  await guest.locator('.message').filter({hasText:'Connected'}).waitFor()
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
  await host.locator('#ludo .friends').waitFor()
  await guest.getByText('The host closed the room.').waitFor()
  assert.equal(await guest.locator('.join').getAttribute('aria-pressed'),'true')
  assert.equal(await guest.locator('.code-field input').inputValue(),code.replaceAll(' ',''))
  for(const p of [host,guest])await p.context().close()
  console.log('Ludo: host recovery, guest retries, same invite, in-app and browser Back passed')
 }
 try{
  await ludoRecovery()
  const pair=await room('tic-tac-toe',2),[a,b]=pair
  const cell=(p,i)=>p.locator('.cell').nth(i)
  await cell(b,0).waitFor()
  assert(await cell(b,0).isDisabled())
  await cell(a,0).click()
  await b.locator('.cell[data-m=X]').waitFor()
  await b.evaluate(()=>lastChannel.close())
  await b.locator('.friends-notice').waitFor()
  await b.locator('.friends-notice').waitFor({state:'detached'})
  for(const [p,i] of [[b,3],[a,1],[b,4],[a,2]])await cell(p,i).click()
  for(const p of pair)assert.equal(await p.locator('#gwr-title').innerText(),'Alex wins!')
  await a.locator('.primary-result').click()
  await b.locator('.primary-result').click()
  await cell(b,8).click()
  await a.locator('.cell[data-m=O]').waitFor()
  assert(await cell(b,1).isDisabled())
  await leave(pair)
  console.log('Tic Tac Toe: seat ownership, reconnect, win, rematch and alternate starter passed')
  const ludo=await room('ludo',4)
  const roll=async(p,value,button)=>{
   await p.evaluate(n=>{Math.random=()=>(n-.5)/6},value)
   await p.locator(button+':enabled').click()
  }
  await roll(ludo[0],6,'#ludo .die')
  for(const p of ludo)await p.locator('#ludo .turn').getByText('rolled a 6',{exact:false}).waitFor()
  await ludo[0].locator('#game-back').click()
  await ludo[0].getByRole('button',{name:'Stay in Room'}).click()
  for(const p of ludo.slice(1))assert.equal(await p.locator('#ludo .pawn:enabled').count(),0)
  await ludo[0].locator('.pawn:enabled').first().click()
  await roll(ludo[0],2,'#ludo .die')
  await roll(ludo[1],3,'#ludo .die')
  await ludo[2].locator('#ludo .die:enabled').waitFor()
  for(const p of ludo){
   await p.locator('#ludo [aria-label="Red pawn 1 at step 2"]').waitFor()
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
    ludo=(match,net)=>original({...match,pieces:[[48,56,56,56],[24,-1,-1,-1]]},net)
   })
  })
  await roll(duel[0],2,'#ludo .die')
  await duel[1].locator('.capture-scene').waitFor()
  await roll(duel[0],6,'#ludo .die')
  for(const p of duel){
   assert.equal(await p.locator('#gwr-title').innerText(),'Alex wins!')
   assert.equal(await p.locator('#ludo .finished').count(),4)
   assert.equal(await p.locator('#ludo .yard').count(),4)
   assert.equal(await p.evaluate(()=>localStorage.getItem('ludo.match.v1')),'existing local game')
  }
  for(const p of duel)await p.locator('.secondary-result').click()
  for(const p of duel)await p.context().close()
  console.log('Ludo: capture, extra turn, animation queue, finish and existing save passed')
  const climb=await room('snakes-and-ladders',2)
  await roll(climb[0],1,'#climb .pad')
  await roll(climb[1],3,'#climb .pad')
  await climb[0].locator('#climb .pad:enabled').waitFor()
  const pos=p=>p.locator('#climb .position').allTextContents()
  assert.deepEqual(await pos(climb[0]),await pos(climb[1]))
  for(const p of climb)assert.equal(await p.evaluate(()=>localStorage.getItem('gameweplay.ladders.v1')),null)
  await leave(climb)
  assert.deepEqual(errors,[])
  console.log('Snakes & Ladders: shared positions, turns and isolated saves passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
