// Run after installing the Playwright browser(s): node tests/web/climb-browser.test.js
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const root=path.join(__dirname,'../../web'),key='gameweplay.ladders.v1',engines=process.env.GWP_CLIMB_BROWSERS==='chromium'?[['Chromium',chromium]]:[['Chromium',chromium],['WebKit',webkit]]
const mime={'.html':'text/html; charset=utf-8','.png':'image/png','.webp':'image/webp','.wav':'audio/wav','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),name=path.resolve(root,decodeURIComponent(u.pathname).replace(/^\/+/, '')+(u.pathname.endsWith('/')?'index.html':''))
 if(!name.startsWith(root+path.sep))return res.writeHead(403).end()
 fs.readFile(name,(err,bytes)=>err?res.writeHead(404).end():res.writeHead(200,{'content-type':mime[path.extname(name)]||'application/octet-stream','cache-control':'no-store'}).end(bytes))
})
const state=(n=2,cpu=false)=>({cpu,turn:0,die:0,ms:0,players:Array.from({length:n},(_,i)=>({name:'Player '+(i+1),color:i,at:0,up:0,down:0,rolls:0}))})
const routes=[[2,38],[6,27],[9,31],[36,56],[41,80],[54,88],[64,95],[96,77],[92,51],[79,59],[55,26],[53,34],[48,13],[42,21],[24,4],[99,43]]
function trackErrors(page,errors){page.on('pageerror',e=>errors.push(e.message))}
async function createPage(browser,base,errors,options={},init){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block',...options})
 await context.route('https://**/*',r=>r.abort())
 if(init)await context.addInitScript(init)
 const page=await context.newPage();trackErrors(page,errors)
 await page.goto(base+'/#snakes-and-ladders');await page.locator('#climb .play').waitFor()
 return {page,context}
}
const saved=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
async function setup(page,s){
 await page.evaluate(({k,s})=>{localStorage.setItem(k,JSON.stringify(s));play(10)},{k:key,s})
 await page.locator('#climb .resume').click()
 await page.locator('#climb .track').waitFor()
}
async function force(page,n){await page.evaluate(n=>{Math.random=()=> (n-.5)/6},n)}
async function completed(page,index,rolls,at,turn){
 await page.waitForFunction(({key,index,rolls,at,turn})=>{
  const s=JSON.parse(localStorage.getItem(key));return s&&s.die===0&&s.turn===turn&&s.players[index].rolls===rolls&&s.players[index].at===at
 },{key,index,rolls,at,turn},{timeout:10000})
 assert.equal(await page.locator('#climb .position').nth(index).textContent(),String(at),'Player card follows the pawn')
 assert(await page.locator('#climb .onboard').nth(index).isVisible())
 const inside=await page.locator('#climb .onboard').nth(index).evaluate((el,n)=>{
  const {x,y}=climbCell(n),board=el.parentElement.getBoundingClientRect(),pawn=el.getBoundingClientRect()
  const left=(pawn.left-board.left)*1000/board.width,top=(pawn.top-board.top)*climbHeight/board.height
  return left>=x-1&&top>=y-1&&left+pawn.width*1000/board.width<=x+101&&top+pawn.height*climbHeight/board.height<=y+179
 },at)
 assert(inside,'Entire pawn lies within square '+at)
 return saved(page)
}
async function layout(page,label){
 await page.locator('#climb .pad').scrollIntoViewIfNeeded()
 assert(await page.locator('#climb .track').isVisible(),label+' board')
 assert(await page.locator('#climb .pad').isVisible(),label+' die')
 assert.equal(await page.locator('#climb .actions button').count(),1,label+' die only')
 assert.equal(await page.locator('#climb .match header button').count(),2,label+' sound and pause')
 assert.deepEqual(await page.locator('#game-back').boundingBox(),{x:12,y:10,width:44,height:44},label+' fixed Back')
 assert(await page.locator('#game-back').evaluate(b=>document.elementFromPoint(34,32)?.closest('button')===b),label+' Back is reachable')
 assert.deepEqual(await page.locator('#climb .position').allTextContents(),(await saved(page)).players.map(p=>String(p.at)),label+' player positions')
 assert.equal(await page.locator('#climb .actions .help').count(),0)
 assert.equal(await page.locator('#climb .player strong').count(),0)
 assert.equal(await page.locator('#climb .pad').textContent(),'')
 assert(await page.locator('#climb').evaluate(e=>e.scrollWidth<=e.clientWidth+2),label+' no horizontal overflow')
 const {width,height}=page.viewportSize(),board=await page.locator('#climb .board').boundingBox()
 if(width<height){
  assert(await page.locator('#climb .match h1').evaluate(el=>el.scrollWidth<=el.clientWidth+1),label+' title fits between controls')
  assert(board.width>=width-2,label+' full-width board')
  assert(board.height>board.width,label+' tall rectangular board')
  const die=await page.locator('#climb .pad').boundingBox()
  assert(Math.abs(die.x+die.width/2-board.x-board.width/2)<1,label+' centered die')
  assert(await page.locator('#climb .player .token').evaluateAll(tokens=>tokens.every(t=>{
   const card=t.parentElement.getBoundingClientRect(),pawn=t.getBoundingClientRect()
   return pawn.top>=card.top && pawn.bottom<=card.bottom
  })),label+' pawns inside cards')
  const controls=await page.locator('#climb .actions').boundingBox();assert(controls.y>=board.y+board.height-1,label+' controls below board')
  assert(board.height>height*.7,label+' tall portrait board')
 }
}
async function runEngine(name,engine,base){
 const browser=await engine.launch({headless:true,channel:engine===chromium?process.env.PLAYWRIGHT_CHANNEL:undefined}),errors=[]
 try{
  const {page,context}=await createPage(browser,base,errors)
  try{
   await page.waitForFunction(()=>document.querySelector('#climb .jungle')?.naturalWidth>0)
   assert(await page.getByRole('heading',{name:'Snakes & Ladders'}).isVisible())
   assert(await page.locator('#climb .hero img[src="./climb-setup.webp"]').isVisible())
   assert(await page.getByRole('button',{name:'Computer',exact:true}).isVisible())
   assert(await page.getByRole('textbox',{name:'Your name'}).isVisible())
   assert.equal(await page.locator('#climb .swatches button').count(),4)
   await page.getByRole('button',{name:'Green pawn',exact:true}).click()
   assert.equal(await page.getByRole('button',{name:'Green pawn',exact:true}).getAttribute('aria-pressed'),'true')
   await page.getByRole('button',{name:'How to play',exact:true}).click()
   await page.getByRole('heading',{name:'How to play'}).waitFor()
   await page.getByRole('button',{name:'Got it'}).click()
   for(const dimensions of [{width:320,height:568},{width:390,height:844},{width:1024,height:768}]){
    await page.setViewportSize(dimensions)
    assert(await page.locator('#climb .play').isVisible())
    assert(await page.locator('#climb').evaluate(e=>e.scrollWidth<=e.clientWidth+2),'Setup has no horizontal overflow')
   }
   await page.setViewportSize({width:390,height:844})
   // Real player setup, names, unique colours, 2–4 seats, rapid input guard.
   await page.locator('#climb .modes button').nth(1).click()
   await page.getByRole('button',{name:'4 players'}).click()
   for(let i=0;i<4;i++)await page.getByRole('textbox',{name:'Player '+(i+1)}).fill('Friend '+(i+1))
   await page.locator('#climb .names .token').first().click()
   await page.locator('#climb .play').click()
   const fresh=await saved(page)
   assert.equal(fresh.players.length,4);assert.equal(new Set(fresh.players.map(p=>p.color)).size,4);assert.equal(fresh.players[0].name,'Friend 1')
   await force(page,3)
   await page.locator('#climb .pad').evaluate(b=>{b.click();b.click();b.click()})
   await completed(page,0,1,3,1)
   assert.equal((await saved(page)).players[0].rolls,1)
   // The die now takes the second player's colour (Red, Blue, Green, Gold → Ludo colours 0, 3, 1, 2).
   assert.equal(await page.locator('#climb .pad canvas').getAttribute('data-color'),String([0,3,1,2][fresh.players[1].color]))
   await page.locator('#climb .pause').click()
   assert.deepEqual(await page.locator('.standing bdi').allTextContents(),fresh.players.map(p=>p.name))
   assert.equal(await page.locator('.standing b,.meter').count(),0,'pause menu has no score counters')
   await page.getByRole('button',{name:'Back to setup'}).click()
   await page.setViewportSize({width:320,height:568})
   assert.equal(await page.locator('.resume b').count(),0,'resume has no position counters')
   assert.equal(await page.locator('.resume span img').count(),4)
   const lobbySize=await page.locator('#climb').evaluate(e=>({sh:e.scrollHeight,ch:e.clientHeight,sw:e.scrollWidth,cw:e.clientWidth}));assert(lobbySize.sh<=lobbySize.ch+1&&lobbySize.sw<=lobbySize.cw+1,'Compact saved lobby '+JSON.stringify(lobbySize))
   await page.locator('#climb .resume').click()
   assert.equal((await saved(page)).players[0].at,3)
   assert(await page.locator('#climb .onboard').first().isVisible())
   for(const dimensions of [{width:320,height:568},{width:844,height:390},{width:1024,height:768}]){
    await page.setViewportSize(dimensions);await layout(page,name+' '+dimensions.width+'x'+dimensions.height)
   }
   await page.setViewportSize({width:390,height:844});await layout(page,name+' 390x844')
   // Inspect the board before text is painted so labels cannot hide a crossing.
   const labels=await page.evaluate(()=>{
    const canvas=document.createElement('canvas')
    canvas.width=1000;canvas.height=climbHeight
    const ctx=canvas.getContext('2d',{willReadFrequently:true}),clear=[]
    ctx.fillText=(n,x,y)=>{
     const tile=climbCell(n),width=Math.ceil(ctx.measureText(n).width)+6
     if(x<tile.x||x+width-2>tile.x+100||y<tile.y+26||y>tile.y+178)return
     const pixels=ctx.getImageData(x-2,y-26,width,29).data
     for(let i=0;i<pixels.length;i+=4)if(pixels[i]<190||pixels[i+1]<215)return
     clear.push(n)
    }
    drawLadderBoard(canvas)
    return clear
   })
   assert.deepEqual(labels,Array.from({length:100},(_,i)=>i+1),'All tiles have an unobstructed number')
   // Exercise every real painted route via the saved pending-roll mechanism.
   for(const [from,to] of routes){
    const s=state();s.players[0].at=from-1;s.die=1
    await setup(page,s)
    const actual=await completed(page,0,1,to,1)
    assert.equal(actual.players[0].up,to>from?1:0,from+' ladder count')
    assert.equal(actual.players[0].down,to<from?1:0,from+' snake count')
   }
   // Removed heads must not swallow a pawn, including resumed pending rolls.
   for(const from of [89,86,43,32,15]){
    const s=state();s.players[0].at=from-1;s.die=1
    await setup(page,s)
    const actual=await completed(page,0,1,from,1)
    assert.equal(actual.players[0].down,0,from+' removed snake is ordinary')
   }
   assert.equal(await page.locator('#climb .surface').getAttribute('aria-label'),'Race from 1 to 100 with 9 snakes and 7 ladders')
   console.log(name+': five removed snake squares behave as ordinary tiles')
   console.log(name+': 100 clear labels, player positions, centered die, all 16 routes, 2–4-player setup, input guard and mobile/landscape/desktop layout passed')
   // Overshoot on six passes. Legal six retains turn. Shared positions are allowed.
   let s=state(3);s.players[0].at=98;s.die=6
   await setup(page,s);await completed(page,0,1,98,1)
   s=state(3);s.turn=2;s.players[2].at=10;s.die=6
   await setup(page,s);await completed(page,2,1,16,2);assert(await page.locator('#climb .pad').isEnabled())
   s=state(2);s.players[0].at=1;s.players[1].at=3;s.die=2
   await setup(page,s);await completed(page,0,1,3,1)
   const shared=await page.locator('#climb .onboard').evaluateAll(es=>es.filter(e=>!e.hidden).map(e=>e.style.left+','+e.style.top))
   assert.equal(shared.length,2);assert.equal(new Set(shared).size,2)
   // CPU extra turn and handoff: resume a six then CPU rolls a fixed 3.
   s=state(2,true);s.turn=1;s.players[1].at=10;s.die=6
   await force(page,3);await setup(page,s);await completed(page,1,2,19,0)
   assert(await page.locator('#climb .pad').isEnabled())
   // Exact-100 win with the last local player, static result and one bridge notification.
   s=state(4);s.turn=3;s.players[3].at=94;s.die=6
   await page.evaluate(()=>{window.__results=[];window.MiniPlayApp={result:x=>window.__results.push(JSON.parse(x)),exit:()=>{}}})
   await setup(page,s)
   const result=page.locator('#gwp-result'),rows=result.locator('.standings li');await result.waitFor()
   assert.equal(await result.locator('h2').textContent(),'Player 4 wins!')
   assert.equal(await rows.count(),4)
   const podium=result.locator('.winner-pawn img')
   await podium.evaluate(img=>img.decode())
   assert.equal(await podium.getAttribute('src'),'./climb-podium.webp')
   assert.equal(await podium.getAttribute('alt'),'Gold pawn on square 100')
   assert(await podium.isVisible())
   // The winner comes first, players on the same square share a place, and every count is there.
   assert.deepEqual(await rows.evaluateAll(all=>all.map(li=>['strong','bdi','small','b'].map(e=>li.querySelector(e).textContent))),[
    ['1st','Player 4','1 roll, 0 ladders, 0 snakes','100'],['2nd','Player 1','0 rolls, 0 ladders, 0 snakes','0'],
    ['2nd','Player 2','0 rolls, 0 ladders, 0 snakes','0'],['2nd','Player 3','0 rolls, 0 ladders, 0 snakes','0']])
   assert.match(await result.locator('.gwr-note').textContent(),/^Time \d\d:\d\d$/)
   for(const dimensions of [{width:320,height:568},{width:390,height:844},{width:844,height:390},{width:1024,height:768}]){
    await page.setViewportSize(dimensions)
    assert(await result.getByRole('button',{name:'Play again'}).isVisible())
    assert(await rows.evaluateAll(all=>all.every(li=>li.getBoundingClientRect().right<=li.closest('dialog').getBoundingClientRect().right-8&&li.querySelector('b').getBoundingClientRect().right<=li.getBoundingClientRect().right)),'The standings stay inside the card')
    assert(await result.evaluate(e=>e.scrollWidth<=e.clientWidth+2),'Winner screen has no horizontal overflow')
   }
   await page.setViewportSize({width:390,height:844})
   assert.equal(await result.locator('i').count(),0)
   assert.equal(await saved(page),null)
   const messages=await page.evaluate(()=>window.__results)
   assert.equal(messages.length,1);assert.equal(messages[0].game,10);assert.equal(messages[0].won,null)
   await page.evaluate(()=>{delete window.MiniPlayApp})
   await result.getByRole('button',{name:'Play again'}).click()
   assert.equal((await saved(page)).players.length,4);assert.equal((await saved(page)).players.every(p=>p.at===0),true)
   // Old saves use CPU for the computer opponent. Local names must stay intact.
   for(const i of [0,1]){
    s=state(2,true);s.turn=i;s.players[1].name='CPU';s.players[i].at=99;s.die=1
    await setup(page,s);await result.waitFor()
    assert.equal(await result.locator('h2').textContent(),i?'Computer wins!':'You win!')
    assert.equal(await podium.getAttribute('alt'),(i?'Blue':'Red')+' pawn on square 100')
    assert.equal(await rows.nth(i?0:1).locator('bdi').textContent(),'Computer')
    assert.equal(await saved(page),null)
    await result.getByRole('button',{name:'Back to setup'}).click()
    await page.locator('#climb .play').waitFor()
   }
   await page.evaluate(k=>{localStorage.setItem(k,'{not valid');play(10)},key)
   assert.equal(await page.locator('#climb .resume').count(),0)
   console.log(name+': overshoot, shared square, CPU extra turn, three winner scenarios, replay, corrupt save passed')
  }finally{await context.close()}
  // Normal motion: pause while rolling, reload the pending roll, no duplicate move.
  const normal=await createPage(browser,base,errors,{reducedMotion:'no-preference'})
  try{
   const page=normal.page,s=state();await setup(page,s);await force(page,6)
   await page.locator('#climb .pad').click()
   await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).die===6,key)
   await page.getByRole('button',{name:'Pause',exact:true}).click()
   await page.getByRole('heading',{name:'Game paused'}).waitFor()
   await page.waitForTimeout(950);let p=await saved(page);assert.equal(p.players[0].at,0);assert.equal(p.die,6);assert.equal(p.players[0].rolls,0)
   await page.reload();await page.locator('#climb .resume').click()
   p=await completed(page,0,1,27,0);assert.equal(p.players[0].up,1)
   assert.equal(await page.getByRole('button',{name:'How to play',exact:true}).count(),0)
   await page.getByRole('button',{name:'Pause',exact:true}).click()
   await page.getByRole('button',{name:'How to play',exact:true}).click()
   await page.getByRole('heading',{name:'How to play'}).waitFor();await page.getByRole('button',{name:'Got it'}).click()
   await page.getByRole('button',{name:'Pause',exact:true}).click()
   await page.getByRole('button',{name:'Restart',exact:true}).click()
   await page.getByRole('button',{name:'Keep playing'}).click()
   assert.equal((await saved(page)).players[0].at,27)
   await page.getByRole('button',{name:'Pause',exact:true}).click()
   await page.getByRole('button',{name:'Restart',exact:true}).click()
   await page.getByRole('button',{name:'Restart',exact:true}).click()
   assert.equal((await saved(page)).players[0].at,0)
   // Leaving mid-roll must not mutate the next match.
   await force(page,6);await page.locator('#climb .pad').click()
   await page.evaluate(({k,s})=>{localStorage.setItem(k,JSON.stringify(s));play(10)},{k:key,s:state(3)})
   await page.locator('#climb .resume').click();await page.waitForTimeout(1200)
   p=await saved(page);assert.equal(p.players.length,3);assert(p.players.every(x=>x.at===0&&x.rolls===0))
   console.log(name+': normal-motion pause, pending-roll reload, help, restart and abandoned-roll isolation passed')
  }finally{await normal.context.close()}
  // Simulate rendering/audio failure. The real production fallback must still finish a snake move.
  const broken=await createPage(browser,base,errors,{},()=>{
   HTMLCanvasElement.prototype.getContext=function(){return null}
   if(window.AudioContext)window.AudioContext.prototype.createOscillator=function(){throw Error('simulated audio error')}
  })
  try{
   const page=broken.page,s=state();s.players[0].at=23;s.die=1
   await setup(page,s);await completed(page,0,1,4,1)
   assert(await page.locator('#climb .climb-fallback').isVisible())
   assert(await page.locator('#climb .die-number').isVisible())
   assert.equal(await page.locator('#climb .die-number').textContent(),'1')
   await force(page,1);await page.locator('#climb .pad').click();await completed(page,1,1,1,0)
   console.log(name+': board, numeric die and pawn fallbacks survived simulated rendering/audio failures')
  }finally{await broken.context.close()}
  assert.deepEqual(errors,[],name+' uncaught errors')
 }finally{await browser.close()}
}
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port
 for(const [name,engine] of engines)await runEngine(name,engine,base)
 console.log('All Snakes & Ladders browser scenarios passed on '+engines.map(x=>x[0]).join(' and '))
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close())
