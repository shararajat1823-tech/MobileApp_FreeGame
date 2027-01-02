// Real gameplay smoke tests. Existing result tests cover Tic Tac Toe and Ludo wins.
const {chromium,webkit}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'../../web'),mime={'.html':'text/html; charset=utf-8','.png':'image/png','.wav':'audio/wav','.js':'text/javascript','.css':'text/css'}
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),name=path.resolve(root,u.pathname.replace(/^\/+/, '')+(u.pathname.endsWith('/')?'index.html':''))
 if(!name.startsWith(root+path.sep))return res.writeHead(403).end()
 fs.readFile(name,(err,bytes)=>err?res.writeHead(404).end():res.writeHead(200,{'content-type':mime[path.extname(name)]||'application/octet-stream'}).end(bytes))
})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port
 const channel=process.env.PLAYWRIGHT_CHANNEL
 const browser=channel==='webkit'?await webkit.launch():await chromium.launch({channel})
 // Run 2048 in a fresh browser context before unrelated shared-game checks.
 // Keep all original shared-game regressions below; failures still fail this job.
 try {
  require('node:child_process').execFileSync(process.execPath,['--test',path.join(__dirname,'2048-goals.test.cjs')],{stdio:'inherit'})
  const tileContext=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true,serviceWorkers:'block'})
  try {
   const page=await tileContext.newPage(),tileErrors=[]
   page.on('pageerror',e=>tileErrors.push(e.message))
   await page.route('https://**/*',r=>r.abort())
   await page.goto(url)
   // 2048 crown milestones, legacy saves, undo and rapid input.
   const tileKey='miniplay.2048.v1'
   const seedTiles=async values=>{
    await page.evaluate(({key,values})=>{
     localStorage.setItem(key,JSON.stringify({cells:[...values,...Array(16-values.length).fill(0)],score:0,prev:null,muted:true}))
     play(2)
    },{key:tileKey,values})
    await page.locator('#tiles .grid').waitFor()
   }
   await seedTiles([1024,1024])
   // Check the rendered cascade, not just the earlier 2048 CSS declaration.
   // A later shared theme previously turned this board brown on the published site.
   const theme=await page.locator('#tiles').evaluate(el=>{
    const style=s=>getComputedStyle(s?el.querySelector(s):el)
    return {background:style().backgroundImage,ink:style().color,well:style('.well').backgroundColor,slot:style('.slot').backgroundColor,primary:style('footer .primary').backgroundImage,primaryInk:style('footer .primary').color,next:style('.next-goal').backgroundImage}
   })
   assert.match(theme.background,/rgb\(248, 251, 255\)/,'light-blue game background')
   assert.equal(theme.ink,'rgb(25, 43, 84)','navy game typography')
   assert.equal(theme.well,'rgb(201, 221, 244)','light-blue board frame')
   assert.equal(theme.slot,'rgb(188, 211, 236)','light-blue empty tile')
   assert.match(theme.primary,/rgb\(25, 47, 87\)/,'navy New Game button')
   assert.equal(theme.primaryInk,'rgb(255, 255, 255)','readable New Game label')
   assert.match(theme.next,/rgb\(247, 239, 255\)/,'lavender next goal')
   console.log('2048 computed theme verified (background, board, empty cells, action and next goal)')
   const meter=()=>page.locator('#tiles .goal-meter').evaluate(el=>parseFloat(getComputedStyle(el,'::after').width)/el.clientWidth)
   assert(Math.abs(await meter()-.5)<.01,'1,024 fills half the 2,048 goal')
   assert.equal(await page.locator('#tiles .crown').isVisible(),false)
   assert.equal(await page.locator('#tiles .current-goal strong').textContent(),'2,048')
   await page.locator('#tiles').press('ArrowLeft')
   assert.equal(await page.locator('#tiles .crown').getAttribute('data-tier'),'Bronze')
   assert.equal(await page.locator('#tiles .current-goal strong').textContent(),'4,096')
   assert.equal(await page.locator('#tiles .next-goal strong').textContent(),'8,192')
   await page.getByRole('button',{name:'Keep playing'}).click()
   await page.getByRole('button',{name:'Undo'}).click()
   assert.equal(await page.locator('#tiles .crown').isVisible(),false)
   assert.equal(await page.locator('#tiles .current-goal strong').textContent(),'2,048')
   await seedTiles([2048,2048])
   assert.equal(await page.locator('#tiles .crown').getAttribute('data-tier'),'Bronze')
   // The separate progress screen never alters the current run or gameplay board.
   const beforeProgress=await page.evaluate(k=>localStorage[k],tileKey)
   await page.locator('#tiles .current-goal').click()
   await page.getByRole('heading',{name:'Goals & Progress'}).waitFor()
   assert.equal(await page.locator('#tiles .progress-row[data-goal="2048"]').getAttribute('data-status'),'completed')
   assert.match(await page.locator('#tiles .progress-row[data-goal="2048"]').innerText(),/Bronze Crown/)
   assert.equal(await page.locator('#tiles .progress-row[data-goal="4096"]').getAttribute('data-status'),'current')
   assert.equal(await page.locator('#tiles .progress-row[data-goal="8192"]').getAttribute('data-status'),'next')
   assert.equal(await page.locator('#tiles .progress-row[data-goal="16384"]').getAttribute('data-status'),'locked')
   await page.keyboard.press('ArrowDown')
   assert.equal(await page.evaluate(k=>localStorage[k],tileKey),beforeProgress)
   await page.getByRole('button',{name:'Back to board'}).click()
   assert.equal(await page.locator('#tiles dialog[open]').count(),0)
   await page.locator('#tiles .next-goal').click()
   await page.keyboard.press('Escape')
   assert.equal(await page.locator('#tiles dialog[open]').count(),0)
   const goals=page.getByRole('button',{name:'Goals & Progress',exact:true})
   for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[1280,720]]){
    await page.setViewportSize({width,height})
    const box=await goals.boundingBox(),footer=await page.locator('#tiles footer').boundingBox()
    assert(box.height>=44&&box.y>=footer.y+footer.height-1&&box.y+box.height<=height,'Visible progress link below controls at '+width)
    const board=await page.locator('#tiles .well').boundingBox(),back=await page.locator('#game-back').boundingBox()
    assert(back.x+back.width<=board.x||back.y+back.height<=board.y,'Back must clear the board at '+width)
    assert(await page.locator('#tiles').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'No horizontal scrolling at '+width)
   }
   await page.setViewportSize({width:390,height:844})
   await goals.tap()
   await page.locator('#tiles .progress-screen[open]').waitFor()
   await page.getByRole('button',{name:'Back to board'}).click()
   assert.equal(await page.evaluate(k=>localStorage[k],tileKey),beforeProgress)

   await page.locator('#tiles').press('ArrowLeft')
   assert.equal(await page.locator('#tiles .crown').getAttribute('data-tier'),'Silver')
   assert.equal(await page.locator('#tiles .current-goal strong').textContent(),'8,192')
   assert.equal(await page.locator('#tiles .next-goal strong').textContent(),'16,384')
   await page.evaluate(()=>play(2))
   assert.equal(await page.locator('#tiles .crown').getAttribute('data-tier'),'Silver')
   await page.getByRole('button',{name:'Undo'}).click()
   assert.equal(await page.locator('#tiles .crown').getAttribute('data-tier'),'Bronze')
   await seedTiles([256,256,4])
   const lavender='rgb(212, 204, 255)'
   assert.equal(await page.locator('#tiles .tile[data-cell="2"]').evaluate(el=>getComputedStyle(el).backgroundColor),lavender)
   assert(Math.abs(await meter()-.125)<.01)
   await page.locator('#tiles').press('ArrowLeft')
   assert(Math.abs(await meter()-.25)<.01,'Progress follows the highest tile')
   await page.getByRole('button',{name:'Undo',exact:true}).click()
   assert(Math.abs(await meter()-.125)<.01,'Undo restores progress')
   await seedTiles([2,2])
   await page.getByRole('button',{name:'Hint',exact:true}).click()
   assert.match(await page.locator('#tiles .hint').getAttribute('aria-label'),/^Hint: swipe /)
   assert.equal(await page.evaluate(k=>JSON.parse(localStorage[k]).score,tileKey),0)
   await page.getByRole('button',{name:'Game options'}).click()
   assert.match(await page.locator('#tiles dialog').innerText(),/How to play/)
   const examples=page.locator('#tiles .merge-example')
   assert.deepEqual(await examples.locator('span').allTextContents(),['2','2','4','4','4','8'])
   assert.equal(await examples.first().locator('span').last().evaluate(el=>getComputedStyle(el).backgroundColor),lavender)
   assert.equal(await page.locator('#tiles dialog').getByText('Goals & Progress').count(),0)
   await page.getByRole('button',{name:'Vibration: On'}).click()
   await page.getByRole('button',{name:'Vibration: Off'}).click()
   await page.getByRole('button',{name:'Close',exact:true}).click()
   await page.emulateMedia({reducedMotion:'no-preference'})
   await seedTiles([2,2])
   if(await page.locator('#gwp-intro').isVisible())await page.locator('#gwp-intro button').first().click()
   const fast=await page.evaluate(k=>{
    const root=document.querySelector('#tiles')
    root.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}))
    const first=JSON.parse(localStorage[k])
    root.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}))
    return {first,second:JSON.parse(localStorage[k])}
   },tileKey)
   assert.equal(fast.first.score,4)
   assert.deepEqual(fast.second.prev.cells,fast.first.cells,'second input accepted before the first slide finishes')
   assert.notDeepEqual(fast.second.cells,fast.first.cells)
   await page.emulateMedia({reducedMotion:'reduce'})
   const boardBox=await page.locator('#tiles .grid').boundingBox()
   assert(boardBox.height>=boardBox.width,'portrait board prioritizes tall tiles')
   console.log('2048 crowns, goal upgrades, legacy resume, hint, undo and rapid inputs passed')


   // 2048 awards a moving crown instead of using the shared particle layer.
   // Observe the actual merge synchronously so a slow frame cannot miss it.
   await page.emulateMedia({reducedMotion:'no-preference'})
   await seedTiles([1024,1024])
   assert(await page.locator('#tiles').evaluate(board=>{
    const crown=board.querySelector('.crown')
    if(!crown.hidden||winEffect('tiles',board)!==undefined)return false
    board.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true,cancelable:true}))
    return crown.dataset.tier==='Bronze'&&crown.clientWidth>0&&crown.clientHeight>0&&
     crown.getAnimations().some(a=>a.effect.getTiming().duration>0&&
      new Set(a.effect.getKeyframes().map(k=>k.transform)).size>1)
   }),'tiles victory crown must move on a real merge')
   assert.deepEqual(tileErrors,[],'2048 browser runtime errors')
  } finally {await tileContext.close()}
 } catch(error) {await browser.close();throw error}
 try { await require('./arcade.test.cjs')(browser,url) } catch(error) { await browser.close();throw error }
 const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true,serviceWorkers:'block'})
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort())
 // Measure the first real signal sent to the output in each game, even on a muted CI computer.
 await page.addInitScript(()=>{
  window.outputs=new Map()
  window.audible=new Set()
  window.tracks=[]
  const meters=new Map()
  if(!window.AudioNode)return
  const startBuffer=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(when,offset,...rest){
   if(this.track)this.track.offset=offset||0
   return startBuffer.call(this,when,offset,...rest)
  }
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(target,...args){
   const result=connect.call(this,target,...args)
   const id=document.querySelector('main>div[id]')?.id
   // Keep the original effects test independent of the new music.
   if(id&&target===this.context.destination&&this.buffer?.sampleRate===32000&&this.buffer.duration>=1.8){
    const samples=this.buffer.getChannelData(0)
    const track={id,seconds:this.buffer.duration,signature:samples.slice(4000,4016).join(','),ended:false}
    tracks.push(track)
    this.track=track
    this.addEventListener('ended',()=>track.ended=true)
   // The silent one-sample sound that wakes iPhone audio on a tap isn't a game sound.
   }else if(id&&target===this.context.destination&&this.buffer?.length!==1){
    // Meter actual audio blocks. A short first effect can fit between two
    // animation frames, particularly on WebKit right after a gesture resumes audio.
    let meter=meters.get(id)
    if(!meter||meter.context!==this.context){
     meter=this.context.createScriptProcessor(1024,1,1)
     meter.onaudioprocess=event=>{
      if(!audible.has(id)&&event.inputBuffer.getChannelData(0).some(x=>Math.abs(x)>.0001))audible.add(id)
     }
     // The probe's output stays silent. Keep the original speaker route intact.
     connect.call(meter,target)
     meters.set(id,meter)
    }
    connect.call(this,meter)
    outputs.set(id,this.context)
   }
   return result
  }
 })
 // Windows Playwright WebKit has no Web Audio API. Exercise its silent fallback separately.
 const webAudio=await page.evaluate(()=>!!(window.AudioContext||window.webkitAudioContext))
 if(channel!=='webkit')assert(webAudio,'Web Audio must be enabled for the audio tests')
 const intro=id=>webAudio&&page.waitForFunction(id=>tracks.some(t=>t.id===id&&t.seconds>=2.3&&t.seconds<=3),id,{timeout:4000})
 const hear=id=>webAudio&&page.waitForFunction(id=>audible.has(id),id,{timeout:3000})
 try{
  // Analytics must remain local in test and must not duplicate terminal events.
  const analyticsPage=await browser.newPage({serviceWorkers:'block'})
  await analyticsPage.route('https://**/*',r=>r.abort())
  await analyticsPage.goto(url)
  const analytics=await analyticsPage.evaluate(()=>{
   current=gameSlugs['tic-tac-toe']
   window.gwpTestEvents=[]
   gameAnalytics.start()
   gameAnalytics.complete({won:true,score:1})
   gameAnalytics.complete({won:true,score:1})
   gameAnalytics.start()
   gameAnalytics.end('navigation')
   gameAnalytics.end('navigation')
   gameAnalytics.start(true)
   gameAnalytics.complete({won:false})
   return {events:window.gwpTestEvents,remote:[...document.scripts].some(s=>s.src.includes('googletagmanager.com'))}
  })
  assert.deepEqual(analytics.events.map(e=>e.name),['game_start','game_complete','game_replay','game_start','game_exit','game_resume','game_complete'])
  assert.equal(analytics.events[1].outcome,'win')
  assert.equal(analytics.events[6].outcome,'loss')
  assert.equal(analytics.remote,false)
  const reasons=await analyticsPage.evaluate(async()=>{
   const {roomFailureReason}=await import('/friends.js')
   return ['This room is full or the game has started.','The host closed the room.','Invalid room.','Lost connection to the room.','Couldn’t join in 10 seconds.','You’re offline.'].map(roomFailureReason)
  })
  assert.deepEqual(reasons,['room_unavailable',null,'protocol','connection_lost','join_failed','offline'])
  // The analytics sequence above completed two rounds and abandoned one.
  await analyticsPage.reload()
  await analyticsPage.locator('.player-card').click()
  const profilePanel=analyticsPage.locator('.player-panel')
  assert.equal(await profilePanel.locator('tbody tr').count(),14)
  assert.deepEqual((await profilePanel.locator('tbody tr').nth(5).locator('td').allTextContents()).slice(0,3),['Tic Tac Toe','2','1'])
  await profilePanel.locator('input').fill('Nova <b>7</b>')
  await profilePanel.getByRole('button',{name:'Fox'}).click()
  await profilePanel.locator('.player-save').click()
  await analyticsPage.reload()
  assert.equal(await analyticsPage.locator('.player-card strong').textContent(),'Nova <b>7</b>')
  assert.equal(await analyticsPage.locator('.player-card b').textContent(),'🦊')
  assert.equal(await analyticsPage.locator('.player-card small').textContent(),'2 completed · 1 win')
  console.log('Shared profile, round counts, avatar and literal name persistence passed')
  await analyticsPage.close()
  // Serve only local HTML on a simulated origin. Block all network traffic including GA.
  const daily=await browser.newPage({serviceWorkers:'block'})
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
  await daily.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({contentType:'text/html',body:html}):r.abort())
  for(const route of ['/test/','/']){
   for(const count of [1,0]){
    await daily.goto('https://gameweplay.com'+route)
    const counts=await daily.evaluate(()=>[
     (window.gwpTestEvents||[]).filter(e=>e.name==='player_active_day').length,
     Array.from(window.dataLayer||[]).filter(e=>e[0]==='event'&&e[1]==='player_active_day').length
    ])
    assert.deepEqual(counts,route==='/'?[0,count]:[count,0])
   }
  }
  await daily.close()
  console.log('Analytics lifecycle, deduplication and test isolation passed')
  // The Android WebView keeps #ludo as its entry point, including after a shortcut.
  const app=await browser.newPage({viewport:{width:360,height:640},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'})
  try{
   const errors=[]
   app.on('pageerror',e=>errors.push(e.message))
   await app.addInitScript(()=>{
    window.exits=0
    window.MiniPlayApp={exit:()=>window.exits++}
    localStorage['ludo.match.v1']=JSON.stringify({mode:1,first:3,difficulty:1,pieces:[[8,-1,-1,-1],[-1,-1,-1,-1]],turn:0,sixes:0,die:0,pending:-1})
    localStorage['gameweplay.ladders.v1']=JSON.stringify({cpu:false,turn:0,die:0,ms:1234,players:[0,1].map(color=>({name:'Player '+color,color,at:9+color,up:0,down:0,rolls:2}))})
   })
   await app.goto(url+'/#ludo')
   const card=app.getByRole('button',{name:'Play Snakes & Ladders',exact:true})
   const saves=()=>app.evaluate(()=>[localStorage['ludo.match.v1'],localStorage['gameweplay.ladders.v1']])
   const before=await saves()
   assert(await card.isVisible())
   assert(await card.locator('.viper').evaluate(c=>c.getAnimations().length===0&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v)))
   await app.locator('#ludo .setting').first().getByText('Pass & play').tap()
   await app.getByRole('button',{name:'4',exact:true}).tap()
   for(const [width,height] of [[320,568],[390,844],[640,360],[844,390]]){
    await app.setViewportSize({width,height})
    assert(await card.evaluate(b=>{
     const r=b.getBoundingClientRect(),start=document.querySelector('#ludo .start').getBoundingClientRect()
     return r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
      (r.top>=start.bottom||r.left>=start.right)&&b.scrollWidth<=b.clientWidth+1
    }),'Android shortcut fit at '+width)
   }
   await card.tap()
   await app.locator('#climb .lobby .resume').waitFor()
   assert.equal(await app.evaluate(()=>current),10)
   assert.deepEqual(await saves(),before)
   await app.locator('#game-back').tap()
   await app.locator('#ludo .resume button').tap()
   assert.equal(await card.count(),0)
   assert.equal(await app.evaluate(()=>current),0)
   assert.equal(await app.evaluate(()=>JSON.parse(localStorage['ludo.match.v1']).pieces[0][0]),8)
   assert.equal((await saves())[1],before[1])
   await app.locator('#game-back').tap()
   assert.equal(await app.evaluate(()=>window.exits),1)
   assert.deepEqual(errors,[])
   console.log('Android Ludo shortcut, both saves, game IDs, Back and layout passed')
  }finally{await app.close()}
  // Check viewport anchoring independent of each game's header and internal scroll.
  const nav=await browser.newPage({hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'})
  await nav.route('https://**/*',r=>r.abort())
  // WebKit may create all the buttons but defer painting them behind a stylesheet.
  let releaseCSS
  const pendingCSS=new Promise(resolve=>releaseCSS=resolve)
  await nav.route('**/pwa.css',async route=>{await pendingCSS;await route.continue()})
  const launch=nav.goto(url)
  try{
   await nav.locator('main .card').first().tap({timeout:5000})
   await nav.locator('#ludo .start').waitFor({timeout:3000})
   assert.equal(await nav.locator('#ludo .climb-card').count(),0,'Android shortcut stays out of the browser lobby')
  }finally{releaseCSS()}
  await launch
  await nav.locator('#game-back').tap()
  await nav.locator('main .list').waitFor()
  for(const [width,height] of [[390,844],[844,390],[320,568]]){
   await nav.setViewportSize({width,height})
   for(let id=0;id<14;id++){
    await nav.evaluate(i=>play(i),id)
    const label='game '+id+' '+width+'x'+height
    if(id===12){
     await nav.locator('#royal .rc-lobby [data-action=start]').tap()
     assert.equal(await nav.locator('.rc-dealing').count(),0,'Reduced motion skips the board entrance')
     const layout=await nav.locator('#royal').evaluate(root=>{
      const cells=[...root.querySelectorAll('[data-square]')]
      const cell=cells[0].getBoundingClientRect(),piece=cells[0].firstChild.getBoundingClientRect()
      return {
       cells:cells.length,ratio:cell.height/cell.width,
       pieceWidth:piece.width/cell.width,pieceHeight:piece.height/cell.height,
       fits:root.scrollHeight<=root.clientHeight&&root.scrollWidth<=root.clientWidth,
       reachable:cells.every(b=>{
        const r=b.getBoundingClientRect()
        return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===b
       })
      }
     })
     assert.equal(layout.cells,64)
     assert(Math.abs(layout.ratio-1.15)<.01,label)
     assert(Math.abs(layout.pieceWidth-1)<.01&&Math.abs(layout.pieceHeight-1)<.01,label)
     assert(layout.fits&&layout.reachable,label+' '+JSON.stringify(layout))
    }
    const back=nav.locator('.gwp-back:visible')
    assert.equal(await back.count(),1,label)
    assert.deepEqual(await back.boundingBox(),{x:12,y:10,width:44,height:44},label)
    assert(await back.evaluate(b=>document.elementFromPoint(34,32)?.closest('button')===b),label)
    await back.tap()
    await nav.locator('main .list').waitFor({timeout:2500})
    assert.equal(await back.count(),0,label+' no Back on catalogue')
   }
  }
  // Exercise both starting marks, every orientation, and a draw at phone width.
  await nav.setViewportSize({width:390,height:844})
  await nav.evaluate(()=>{
   localStorage['miniplay.tictactoe.v1']=JSON.stringify({mode:'duo',round:0,sound:false})
   play(5)
  })
  const result=nav.locator('#gwp-result')
  for(const win of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]){
   const other=[0,1,2,3,4,5].filter(i=>!win.includes(i))
   const centers=await nav.evaluate(moves=>{
    const cells=document.querySelectorAll('#ttt .cell')
    for(const i of moves)cells[i].click()
    const line=document.querySelector('#ttt .line line')
    const point=i=>{
     const r=cells[i].getBoundingClientRect()
     return new DOMPoint(r.x+r.width/2,r.y+r.height/2).matrixTransform(line.getScreenCTM().inverse())
    }
    const x=line.x1.baseVal.value,y=line.y1.baseVal.value,dx=line.x2.baseVal.value-x,dy=line.y2.baseVal.value-y
    return moves.filter((_,i)=>i%2===0).every(i=>{
     const c=point(i),t=((c.x-x)*dx+(c.y-y)*dy)/(dx*dx+dy*dy)
     return t>=0&&t<=1&&Math.hypot(c.x-x-t*dx,c.y-y-t*dy)<.4
    })
   },[win[0],other[0],win[1],other[1],win[2]])
   assert(centers,'Line must pass through '+win)
   // An SVG line can have zero bounding-box height or width even with a visible stroke.
   await result.locator('.tic-recap').waitFor({timeout:3000})
   assert(await result.locator('.tic-recap line').evaluate(el=>getComputedStyle(el).stroke!=='none'&&el.getTotalLength()>75))
   await result.locator('.primary-result').click()
   assert.equal(await nav.locator('#ttt .line').count(),0)
  }
  await nav.evaluate(()=>{const cells=document.querySelectorAll('#ttt .cell');for(const i of [0,1,2,4,3,5,7,6,8])cells[i].click()})
  await result.waitFor({timeout:3000})
  assert.equal(await result.locator('h2').textContent(),'Draw')
  assert.equal(await nav.locator('#ttt .line,.tic-recap').count(),0)
  console.log('All eight Tic Tac Toe lines, result previews, replay and draw passed')
  await nav.close()
  const devices=require('playwright').devices
  for(const [name,profile] of channel==='webkit'?[['iPhone',devices['iPhone 13']]]:[['Android',devices['Pixel 5']],['Desktop',{viewport:{width:1440,height:900}}]]){
   const screen=await browser.newPage({...profile,reducedMotion:'reduce',serviceWorkers:'block'})
   screen.setDefaultTimeout(6000)
   screen.on('pageerror',e=>errors.push(e.message))
   await screen.route('https://**/*',r=>r.abort())
   await screen.goto(url,{waitUntil:'domcontentloaded'})
   const games=['ludo','snake','tiles','mem','bb','ttt','mine','rx','puzzle','tc','climb','arrows','royal','vx']
   for(const [id,game] of games.entries()){
    await screen.evaluate(i=>play(i),id)
    const view=screen.locator('#'+game)
    await view.waitFor()
    if(game==='mem'||game==='mine'){
     await view.locator('.records').click()
     await view.locator('dialog[open] .plain').click()
     assert.equal(await view.locator('.foot:visible').count(),0)
    }
    if(game==='mem')for(const control of await view.locator('.top button:visible,.size select:visible').all())assert((await control.boundingBox()).height>=44,name+' Memory controls')
    if(game==='rx')for(const control of await view.locator('.seg button:visible').all())assert((await control.boundingBox()).height>=44,name+' Reaction controls')
    if(game==='mine')for(const button of await view.locator('.mode button').all())assert((await button.boundingBox()).height>=48)
    if(game==='ttt')assert.equal(await view.locator('.acts button').count(),2)
    if(game==='bb'){
     if(!profile.hasTouch)await view.locator('.fs').click()
     const score=await view.locator('.hud>div').nth(1).boundingBox()
     assert(Math.abs(score.x+score.width/2-screen.viewportSize().width/2)<2,name+' score '+JSON.stringify(score))
     if(profile.hasTouch)assert(score.y<20)
    }
    if(game==='arrows'){
     assert((await view.locator('.ae-streak').boundingBox()).height>=48)
     await view.locator('.ae-play').click()
     assert.deepEqual(await view.locator('.minus,.plus').allTextContents(),['Zoom out','Zoom in'])
    }
    await screen.locator('.gwp-back:visible').click()
    await screen.locator('main .list').waitFor()
   }
   console.log(name+' passed all 14 game screens and Stage 1 layout checks')
   await screen.close()
  }
  console.log('Fixed Back passed on 14 games in three phone viewports')
  await page.goto(url)
  // Arrow Escape: hit the body of an arrow and check that saves reflect actual play.
  const arrowKey='gameweplay.arrow-escape.v1',arrowState=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),arrowKey)
  const menu=page.locator('main .list .card'),arrowCard=menu.nth(1),snakeCard=menu.nth(2)
  assert.match(await menu.first().innerText(),/Ludo/)
  assert.match(await arrowCard.innerText(),/Arrow Escape/)
  assert.match(await snakeCard.innerText(),/Snake\b/)
  assert.equal((await arrowCard.boundingBox()).y,(await snakeCard.boundingBox()).y)
  const arrowCover=arrowCard.locator('.ax-cover')
  assert(await arrowCover.isVisible())
  assert.match(await arrowCover.evaluate(el=>getComputedStyle(el).backgroundImage),/covers\.webp/)
  assert.equal(await arrowCard.locator('svg.ae-logo').count(),0)
  const columns=()=>page.locator('main>.list').evaluate(list=>getComputedStyle(list).gridTemplateColumns.split(' ').length)
  const checkOrder=async()=>{
   assert.match(await menu.nth(3).innerText(),/Snakes & Ladders/)
   assert.match(await menu.nth(4).innerText(),/2048/)
   const [climb,tiles]=await Promise.all([menu.nth(3).boundingBox(),menu.nth(4).boundingBox()])
   assert(climb.x<tiles.x&&climb.y===tiles.y,'Snakes & Ladders sits beside 2048')
   assert.match(await menu.nth(5).innerText(),/Number Puzzle/)
   assert.match(await menu.nth(6).innerText(),/Memory Match/)
   const [puzzle,memory]=await Promise.all([menu.nth(5).boundingBox(),menu.nth(6).boundingBox()])
   assert(puzzle.x>tiles.x&&puzzle.y===tiles.y,'Number Puzzle follows 2048')
   assert(memory.x<puzzle.x&&memory.y>=puzzle.y+puzzle.height,'Memory Match starts the next row')
   // Every row is full: the cards end flush with the grid's right edge.
   const right=await page.locator('main>.list').evaluate(list=>{
    const edge=list.getBoundingClientRect().right,rows={}
    for(const card of list.children){const b=card.getBoundingClientRect();rows[Math.round(b.top)]=Math.max(rows[Math.round(b.top)]||0,b.right)}
    return Object.entries(rows).sort((a,b)=>a[0]-b[0]).slice(0,-1).every(([,r])=>Math.abs(r-edge)<2)
   })
   assert(right,'Home rows have no gaps')
  }
  await checkOrder()
  assert.equal(await columns(),3)
  await page.setViewportSize({width:1280,height:800})
  assert.equal(await columns(),6)
  await checkOrder()
  await arrowCard.tap()
  const playArrow=page.locator('#arrows .ae-play')
  assert.equal(await playArrow.innerText(),'Play')
  assert.equal(await page.locator('#arrows .ae-brand b').textContent(),'Level 1')
  await page.locator('#arrows .ae-browse').tap()
  assert.equal(await page.locator('#arrows .ae-picker button:disabled').count(),199)
  await page.locator('#arrows dialog>button').tap()
  await page.locator('#arrows .ae-config').tap()
  const options=page.locator('#arrows .ae-settings')
  await options.getByLabel('Sounds').uncheck()
  await options.getByLabel('Native refresh rate').uncheck()
  await options.locator('button').tap()
  const language=page.locator('#arrows .ae-languages button')
  assert.equal(await language.count(),10)
  await language.filter({hasText:'Español'}).tap()
  assert.equal(await options.getByLabel('Sonidos').isChecked(),false)
  await page.reload()
  assert.equal(await playArrow.innerText(),'Jugar')
  assert.equal((await arrowState()).nativeRate,false)
  await page.locator('#arrows .ae-config').tap()
  await options.locator('button').tap()
  await language.filter({hasText:'English'}).tap()
  await options.getByLabel('Sounds').check()
  await options.getByLabel('Native refresh rate').check()
  await page.locator('#arrows dialog>button').tap()
  await playArrow.tap()
  await intro('arrows')
  const opening=page.locator('#gwp-intro[open]')
  assert.equal(await opening.count(),0,'Reduced motion keeps the intro tune without adding a wait')
  const arrow=page.locator('#arrows')
  assert.equal(await arrow.locator('.ae-racers,.ae-duel-hearts,.ae-vs').count(),0,'Solo keeps the original board and controls')
  assert(await arrow.locator('h1 .ae-logo').isVisible())
  assert.equal(await arrow.locator('.ae-corner,.ae-waves,.ae-dock').count(),0,'Decorative chrome is removed')
  assert.equal(await arrow.locator('.ae-progress').getAttribute('aria-valuenow'),'0')
  assert.deepEqual(await arrow.locator('footer button').evaluateAll(buttons=>buttons.map(b=>b.className)),['restart','fit','hint','minus','plus'])
  for(const [width,height] of [[1280,800],[768,1024],[320,568],[568,320],[390,844]]){
   await page.setViewportSize({width,height})
   const fits=await arrow.locator('header button, footer button').evaluateAll(buttons=>buttons.every(b=>{
    const r=b.getBoundingClientRect()
    return r.width>=44&&r.height>=44&&r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
   }))
   assert(fits,'Arrow controls fit '+width+'x'+height)
   if(width>=760){
    const title=await arrow.locator('h1').boundingBox(),level=await arrow.locator('.levels').boundingBox()
    const board=await arrow.locator('canvas').boundingBox(),dock=await arrow.locator('footer').boundingBox()
    assert(title.x+title.width<level.x&&Math.abs(level.x+level.width/2-width/2)<1)
    assert.equal(board.width,width)
    assert(dock.y>=board.y+board.height&&Math.abs(dock.x+dock.width/2-width/2)<1)
   }
  }
  await arrow.locator('.plus').tap()
  assert(await arrow.locator('.minus').isEnabled())
  await arrow.locator('.minus').tap()
  assert(await arrow.locator('.minus').isDisabled())
  const boardFraction=()=>arrow.locator('canvas').evaluate(async c=>{
   await new Promise(requestAnimationFrame)
   return c.getContext('2d').getTransform().a*arrowBoard(1).width/c.width
  })
  const initial=await boardFraction()
  assert(initial>.75&&initial<.85,'Level 1 leaves breathing room on a phone')
  await arrow.locator('.plus').tap()
  assert(await boardFraction()>initial)
  await arrow.locator('.fit').tap()
  assert.equal(await boardFraction(),initial)
  await arrow.locator('.levels').tap()
  assert.equal(await arrow.locator('.ae-picker button:disabled').count(),199)
  await arrow.getByText('Back to game').tap()
  const arrowPoint=(id,level=1)=>page.evaluate(async({level,id})=>{
    await new Promise(requestAnimationFrame)
    const b=arrowBoard(level),p=b.paths[id][1],c=document.querySelector('#arrows canvas'),r=c.getBoundingClientRect()
    const at=new DOMPoint(p%b.pitch-.5,Math.floor(p/b.pitch)-.5).matrixTransform(c.getContext('2d').getTransform())
    return {x:r.x+at.x*r.width/c.width,y:r.y+at.y*r.height/c.height}
  },{id,level})
  const tapArrow=async(id,level)=>{
   const {x,y}=await arrowPoint(id,level)
   await page.touchscreen.tap(x,y)
   await arrow.locator('canvas[aria-busy=false]').waitFor({timeout:3000})
  }
  if(webAudio)await page.evaluate(async()=>{await gameContext.suspend();audible.delete('arrows')})
  await arrow.locator('.hint').tap()
  await hear('arrows')
  await arrow.locator('.hint').tap()
  assert.equal(await boardFraction(),initial,'Revealing a hint keeps the opening board at its fitted scale')
  assert.equal((await arrowState()).runs[1].hints,2,'Revealing the same hint costs only one')
  await tapArrow(0)
  assert.deepEqual((await arrowState()).runs[1].removed,[0])
  assert.equal(await arrow.locator('.ae-progress').getAttribute('aria-valuenow'),'17')
  // Reload the active game directly, without racing a second hash navigation.
  await page.reload()
  assert.equal(await playArrow.innerText(),'Resume')
  await playArrow.tap()
  await arrow.locator('.pause').tap()
  await arrow.getByRole('button',{name:'Home',exact:true}).tap()
  assert(await playArrow.isVisible())
  await playArrow.tap()
  assert.equal(await arrow.locator('.ae-count span').textContent(),'5 left')
  const blocked=await page.evaluate(()=>{
   const b=arrowBoard(1);arrowRemove(b,0)
   return b.paths.findIndex((p,id)=>id>0&&arrowBlocker(b,id)>=0)
  })
  // A long press previews either path without committing a move.
  for(const [id,label] of [[blocked,'Blocked'],[1,'Clear']]){
   const {x,y}=await arrowPoint(id)
   await page.mouse.move(x,y)
   await page.mouse.down()
   await arrow.locator('.ae-msg.visible').filter({hasText:label}).waitFor({timeout:2500})
   await page.mouse.up()
   assert.equal((await arrowState()).runs[1].lives,3)
   assert.deepEqual((await arrowState()).runs[1].removed,[0])
  }
  for(let lives=2;lives>=0;lives--){
   await tapArrow(blocked)
   assert.equal(await arrow.locator('.ae-lives').getAttribute('aria-label'),lives===1?'1 life left':lives+' lives left')
   assert.equal(await arrow.locator('.ae-lives use:not(.lost)').count(),lives)
  }
  assert.equal(await arrow.locator('.ae-prize').count(),0)
  await arrow.getByRole('button',{name:'Try again'}).tap()
  assert.equal((await arrowState()).runs[1].lives,3)
  // Dispatch both taps synchronously, before even a reduced-motion flight can finish.
  const points=await Promise.all([0,1].map(i=>arrowPoint(i)))
  await arrow.locator('canvas').evaluate((c,points)=>{
   // Synthetic pointers are not registered with the OS for pointer capture.
   c.setPointerCapture=()=>{}
   try{
    for(const {x,y} of points)for(const type of ['pointerdown','pointerup']){
     c.dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:'touch',clientX:x,clientY:y}))
    }
   }finally{delete c.setPointerCapture}
  },points)
  assert.deepEqual((await arrowState()).runs[1].removed,[0,1])
  for(let i=2;i<6;i++)await tapArrow(i)
  const prize=arrow.locator('dialog .ae-prize')
  await prize.waitFor({timeout:3000})
  assert.equal(await arrow.locator('dialog .ae-lives use:not(.lost)').count(),3)
  assert.equal(await prize.evaluate(el=>el.getAnimations({subtree:true}).length),0,'Reduced motion uses a still trophy')
  assert.equal(await prize.locator('#ae-gold').count(),1)
  assert.equal(await arrow.locator('.ae-confetti').count(),0)
  if(webAudio)await page.waitForFunction(()=>tracks.some(t=>t.id==='arrows'&&t.seconds===2))
  await arrow.getByRole('button',{name:'Choose level',exact:true}).tap()
  await arrow.getByText('Back to game').tap()
  await arrow.getByText('Next level').tap({timeout:3000})
  assert.equal((await arrowState()).level,2)
  assert.equal((await arrowState()).cleared,1)
  assert.equal((await arrowState()).stars[1],3,'Perfect clear earns three stars')
  assert.equal((await arrowState()).days.length,1)
  assert.equal(await arrow.locator('.ae-streak b').textContent(),'1')
  await arrow.locator('.ae-streak').tap()
  assert.equal(await arrow.locator('.ae-week .done').count(),1)
  await arrow.getByRole('button',{name:'Back to puzzle'}).tap()
  await page.setViewportSize({width:1280,height:800})
  await page.waitForFunction(()=>{
   const c=document.querySelector('#arrows canvas')
   return c.width===innerWidth*devicePixelRatio&&c.getContext('2d').getTransform().a>1
  },null,{timeout:3000})
  await tapArrow(0,2)
  assert.deepEqual((await arrowState()).runs[2].removed,[0],'Wide board hit testing matches the drawn arrow')
  await page.setViewportSize({width:390,height:844})
  // Open the final board as a returning player. A tap at overview scale only zooms.
  await page.evaluate(k=>{localStorage.setItem(k,JSON.stringify({level:200,cleared:199}));play(11)},arrowKey)
  await playArrow.tap()
  await arrow.locator('canvas').tap()
  assert(await arrow.locator('.minus').isEnabled())
  assert.equal((await arrowState()).runs[200].lives,3)
  await arrow.locator('.fit').tap()
  await arrow.locator('.pause').tap()
  assert.deepEqual(await arrow.locator('dialog button').allTextContents(),['Resume','Choose level','Restart level','Settings','Home','All games'])
  await arrow.locator('dialog').getByText('Settings').tap()
  await arrow.getByLabel('Dark board').check()
  assert(await arrow.evaluate(el=>el.classList.contains('ae-dark')))
  assert.equal((await arrowState()).dark,true)
  await arrow.getByLabel('Dark board').uncheck()
  await arrow.getByRole('button',{name:'Back',exact:true}).tap()
  await arrow.getByText('Resume').tap()
  await arrow.locator('.hint').tap()
  assert.equal(await arrow.locator('.ae-msg').textContent(),'Follow the highlighted arrow')
  await page.locator('#game-back').tap()
  await page.locator('main .list').waitFor()
  // Finish the final saved board with one life and motion enabled.
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.setViewportSize({width:568,height:320})
  await page.evaluate(k=>{
   const removed=arrowBoard(200).paths.slice(0,-1).map((_,i)=>i)
   localStorage.setItem(k,JSON.stringify({level:200,cleared:199,runs:{200:{removed,lives:1,hints:0}}}))
  },arrowKey)
  await arrowCard.tap()
  await playArrow.tap()
  assert.equal((await arrowState()).runs[200].removed.length,999)
  assert.equal(await opening.count(),0)
  await arrow.locator('canvas').press('ArrowRight')
  await arrow.locator('canvas').press('Enter')
  await prize.waitFor({timeout:3000})
  const heading=arrow.locator('dialog h2')
  assert.equal(await heading.textContent(),'All 200 levels complete!')
  const art=await prize.boundingBox()
  assert(art.x+art.width<=(await heading.boundingBox()).x,'Landscape trophy stays beside the title')
  assert.equal(await arrow.locator('dialog .ae-lives use:not(.lost)').count(),1)
  assert.equal(await prize.locator('svg').evaluate(el=>el.getAnimations()[0].effect.getTiming().duration),2000)
  const confetti=arrow.locator('dialog .ae-confetti')
  assert.equal(await confetti.locator('i').count(),94)
  // A registered numeric --time used to turn the shower into 94 zero-duration animations.
  assert(await confetti.locator('i').evaluateAll(bits=>bits.every(bit=>
   bit.getAnimations().some(a=>a.animationName==='ae-shower'&&a.effect.getTiming().duration>=1200))))
  assert(await confetti.evaluate(layer=>[...layer.querySelectorAll('i')].some(bit=>{
   const a=bit.getAnimations()[0],{duration,delay}=a.effect.getTiming()
   a.currentTime=delay+duration/2
   const rect=bit.getBoundingClientRect()
   return rect.top>0&&rect.bottom<innerHeight&&rect.left>0&&rect.right<innerWidth&&Number(getComputedStyle(bit).opacity)>0
  })))
  assert.equal(await confetti.locator('strong').textContent(),'Amazing!')
  assert.deepEqual(await confetti.boundingBox(),{x:0,y:0,width:568,height:320})
  assert.equal(await confetti.evaluate(el=>getComputedStyle(el).pointerEvents),'none')
  assert.equal(await arrow.getByText('Next level').count(),0)
  await arrow.locator('dialog').getByRole('button',{name:'All games'}).tap()
  assert.match(await arrowCard.innerText(),/Best 200/)
  assert.doesNotMatch(await snakeCard.innerText(),/Best 200/)
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto(url)
  console.log('Arrow Escape touch controls, hints, resume, retries, unlock and final board passed')
  await page.evaluate(()=>{window.gwpTestEvents=[]})
  const seenAnalytics=new Set()
  const checkAnalytics=async slug=>{const events=await page.evaluate(()=>window.gwpTestEvents||[]);assert(events.some(e=>e.game===slug&&(e.name==='game_start'||e.name==='game_resume')),slug+' real gameplay analytics start');seenAnalytics.add(slug)}
  const open=async(i,selector)=>{await page.evaluate(i=>play(i),i);await page.locator(selector).waitFor()}
  // 2048 merge, points, undo restores exact board and score.
  await page.evaluate(()=>localStorage.setItem('miniplay.2048.v1',JSON.stringify({cells:[2,2,...Array(14).fill(0)],score:0,prev:null,muted:true})))
  await open(2,'#tiles .grid');await page.locator('#tiles').focus();await page.keyboard.press('ArrowLeft')
  await page.waitForFunction(()=>JSON.parse(localStorage['miniplay.2048.v1']).score===4)
  await page.getByRole('button',{name:'Undo'}).click()
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage['miniplay.2048.v1']).cells),[2,2,...Array(14).fill(0)])
  assert.equal(await page.evaluate(()=>outputs.has('tiles')),false)
  await page.locator('#tiles .sound').click()
  await hear('tiles')
  if(webAudio)assert.equal(await page.evaluate(()=>tracks.length),0,'Saved mute silences the intro')
  await page.locator('#tiles footer .primary').click()
  await page.locator('#tiles dialog .primary').click()
  await intro('tiles')
  await checkAnalytics('2048')
  console.log('2048 merge and undo passed')
  // Memory match, use a real pair and verify displayed metrics.
  await open(3,'#mem .cards');const cards=page.locator('#mem .mc'),count=await cards.count()
  const pair=await cards.evaluateAll(es=>{const f=es[0].querySelector('.front').textContent;return [0,es.findIndex((e,i)=>i>0&&e.querySelector('.front').textContent===f)]})
  assert(pair[1]>0);await cards.nth(pair[0]).click();await cards.nth(pair[1]).click()
  assert.equal(await page.locator('#mem .m b').textContent(),'1');assert.equal(await page.locator('#mem .p b').textContent(),String(count/2-1))
  await hear('mem')
  await intro('mem')
  await page.locator('#mem .game-sound').click()
  if(webAudio)await page.waitForFunction(()=>tracks.at(-1).ended,null,{timeout:1200})
  await open(3,'#mem .cards')
  assert.equal(await page.locator('#mem .game-sound').getAttribute('aria-label'),'Turn sound on')
  if(webAudio)assert.equal(await page.evaluate(()=>tracks.filter(t=>t.id==='mem').length),1)
  // Starting with a legacy zero record must not make a real win impossible to improve.
  await page.evaluate(()=>{localStorage['miniplay.memory.v1']=JSON.stringify({size:1,muted:true,best:{'4x4':{time:0,moves:0}}})})
  await open(3,'#mem .cards')
  assert.equal(await page.locator('#mem .foot b').nth(1).textContent(),'--')
  await cards.first().click()
  await page.waitForFunction(()=>document.querySelector('#mem .t b').textContent!=='00:00',null,{timeout:2500})
  await cards.evaluateAll(es=>{
   const fruit=e=>e.querySelector('.front').textContent
   const first=es.shift()
   es.splice(es.findIndex(e=>fruit(e)===fruit(first)),1)[0].click()
   // Emoji collation differs between engines. Play each exact matching pair.
   const pairs=new Map()
   for(const card of es){
    const face=fruit(card),mate=pairs.get(face)
    if(mate){mate.click();card.click();pairs.delete(face)}
    else pairs.set(face,card)
   }
   if(pairs.size)throw Error('Unpaired cards in the test board')
  })
  await page.locator('#mem dialog[open]').waitFor({timeout:2500})
  const stats=await page.locator('#mem dialog .row b').allTextContents()
  assert.deepEqual(stats,[stats[0],'8',stats[0],'1'])
  assert.notEqual(stats[0],'00:00')
  assert(await page.evaluate(()=>JSON.parse(localStorage['miniplay.memory.v1']).best['4x4'].time>=1000))
  await page.locator('#mem .again').click()
  assert.equal(await page.locator('#mem .t b').textContent(),'00:00')
  await checkAnalytics('memory-match')
  console.log('Memory matching, clock, best time and replay passed')
  const checkHints=async(selector,highlight,reset)=>{
   const control=page.locator(selector),badge=control.locator('.hint-count')
   for(let i=3;i>0;i--){
    assert.equal(await badge.textContent(),String(i))
    await control.click()
    assert.equal(await page.locator(highlight).count(),1)
   }
   assert.equal(await badge.textContent(),'0')
   assert(await control.isDisabled())
   await page.locator(reset).click()
   assert.equal(await badge.textContent(),'3')
   assert(await control.isEnabled())
  }
  // Number puzzle: move one adjacent tile and pause.
  await open(8,'#puzzle .grid')
  await checkHints('#puzzle .bulb','#puzzle .tile.hint','#puzzle .retry')
  const tile=await page.locator('#puzzle .tile').evaluateAll(es=>{const h=document.querySelector('#puzzle .hole'),x=Number(h.style.getPropertyValue('--x')),y=Number(h.style.getPropertyValue('--y'));return es.findIndex(e=>Math.abs(Number(e.style.getPropertyValue('--x'))-x)+Math.abs(Number(e.style.getPropertyValue('--y'))-y)===1)})
  assert(tile>=0);await page.locator('#puzzle .tile').nth(tile).click();assert.equal(await page.locator('#puzzle .stats b').nth(1).textContent(),'1')
  await page.getByRole('button',{name:'Pause',exact:true}).click();assert(await page.locator('#puzzle .board.paused').isVisible())
  await intro('puzzle')
  const viewport=page.viewportSize()
  await page.setViewportSize({width:320,height:568})
  for(let n=6;n<=9;n++){
   await page.locator('#puzzle .size select').selectOption(String(n))
   const tiles=page.locator('#puzzle .tile')
   assert.equal(await tiles.count(),n*n-1)
   assert(await tiles.evaluateAll(buttons=>buttons.every(b=>{
    const r=b.getBoundingClientRect(),label=b.firstElementChild.getBoundingClientRect()
    return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&Math.abs(r.width-r.height)<1&&label.left>=r.left&&label.right<=r.right
   })),n+' by '+n+' fits a small phone')
   await page.locator('#puzzle .bulb').tap()
   await page.locator('#puzzle .tile.hint').tap()
   assert.equal(await page.locator('#puzzle .stats b').nth(1).textContent(),'1')
  }
  await page.setViewportSize(viewport)
  console.log('Number Puzzle movement, pause and 6–9 tile layouts with legal hints passed')
  // Minesweeper first click guaranteed safe, flag and undo.
  await open(6,'#mine .grid')
  assert.equal(await page.locator('#mine .t').count(),25)
  await page.locator('#mine .levels').click()
  const levels=page.locator('#mine .level-grid button')
  assert.equal(await levels.count(),100)
  assert(await levels.nth(1).isDisabled())
  await page.locator('#mine .picker .plain').click()
  // A fixed shuffle puts mines on 12 and 21, leaving safe cells after the opening flood.
  await page.evaluate(()=>{
   const saved=Math.random
   try{Math.random=()=>.23;document.querySelector('#mine .t').click()}finally{Math.random=saved}
  })
  assert(await page.locator('#mine .t.o').count()>0);assert.equal(await page.locator('#mine dialog[open]').count(),0)
  const before=Number(await page.locator('#mine .ml b').textContent())
  await page.locator('#mine .fl').click();await page.locator('#mine .t:not(.o)').first().click()
  assert.equal(Number(await page.locator('#mine .ml b').textContent()),before-1)
  await page.getByRole('button',{name:'Undo'}).click();assert.equal(Number(await page.locator('#mine .ml b').textContent()),before)
  await intro('mine')
  await page.locator('#mine .rv').click()
  await page.locator('#mine .t').evaluateAll(tiles=>tiles.forEach((t,i)=>{if(i!==12&&i!==21&&!t.classList.contains('o'))t.click()}))
  await page.locator('#mine dialog .again').click({timeout:3000})
  assert.equal(await page.locator('#mine .t').count(),36)
  assert.equal(await page.locator('#mine .ml b').textContent(),'3')
  await open(6,'#mine .grid')
  assert.equal(await page.locator('#mine .t').count(),36)
  await page.locator('#mine .levels').click()
  assert(await levels.nth(1).isEnabled())
  assert(await levels.nth(2).isDisabled())
  await levels.first().click()
  assert.equal(await page.locator('#mine .t').count(),25)
  console.log('Minesweeper safe start, flag, undo, level unlock, persistence and replay passed')
  // Reaction detection: early tap rejected, then a valid green tap recorded.
  await open(7,'#rx .go');await page.locator('#rx .go').click();await page.locator('#rx .panel.wait').click();await page.locator('#rx .panel.early').waitFor()
  await page.waitForTimeout(400);await page.locator('#rx .panel.early').click();await page.locator('#rx .panel.go').click({timeout:7000});await page.locator('#rx .panel.res .num').waitFor()
  await intro('rx')
  console.log('Reaction Test false start and valid response passed')
  // Tap Challenge: wait for first real target, tap and verify hit feedback.
  await open(9,'#tc .go');await page.locator('#tc .go').click();const target=page.locator('#tc .tg.red:not(.gone)').first();await target.waitFor({timeout:6500});await target.click({force:true});await page.waitForFunction(()=>document.querySelector('#tc .hud b')?.textContent==='10')
  await page.getByRole('button',{name:'Pause',exact:true}).click()
  await intro('tc')
  await checkAnalytics('tap-challenge')
  console.log('Tap Challenge target hit and pause passed')
  // Check a complete shuffled set in the reduced-motion preview and the first bite in play.
  await open(1,'#snake .go')
  const snake=page.locator('#snake'),theme=snake.locator('.theme')
  const fruit=()=>snake.locator('canvas.game').getAttribute('aria-label')
  const lightTile=()=>snake.locator('.bg').evaluate(c=>c.getContext('2d').getImageData(1,1,1,1).data[1])
  assert.equal(await snake.getAttribute('data-theme'),'light')
  const bright=await lightTile()
  await theme.click()
  assert((await lightTile())<bright)
  await open(1,'#snake .go')
  assert.equal(await snake.getAttribute('data-theme'),'dark')
  const fruits=new Set()
  for(let i=0;i<7;i++){
   if(i)await snake.locator('[data-mode="0"]').click()
   fruits.add((await fruit()).split(': ')[1])
  }
  assert.deepEqual([...fruits].sort(),['apple','cherries','grapes','mango','orange','strawberry','watermelon'])
  await snake.locator('.go').click()
  const first=await fruit()
  await snake.focus();await page.keyboard.press('ArrowRight')
  // Pause on the first bite before a randomly adjacent second fruit can be eaten.
  await page.waitForFunction(()=>{
   if(document.querySelector('#snake .score')?.textContent!=='10')return false
   document.querySelector('#snake .pause').click()
   return true
  },null,{timeout:5000})
  assert.equal(await snake.getAttribute('data-state'),'pause')
  assert.notEqual(await fruit(),first)
  await theme.click()
  assert.equal(await lightTile(),bright)
  assert.equal(await snake.getAttribute('data-state'),'pause')
  assert.equal(await snake.locator('.score').textContent(),'10')
  const field=await page.locator('#snake .stage').boundingBox()
  assert.equal(field.width,390)
  assert(field.height>760,'a single compact toolbar leaves the rest for gameplay')
  assert(!(await page.locator('#snake .pad').isVisible()))
  await page.locator('#snake .menu').click()
  await page.locator('#snake .arrows').click()
  await page.locator('#snake [data-mode="3"]').click()
  await page.locator('#snake .go').click()
  await page.locator('#snake .pad .u').tap()
  await page.waitForFunction(()=>document.querySelector('#snake').dataset.state==='play')
  await page.locator('#snake .pause').click()
  assert.equal(JSON.parse(await page.evaluate(()=>localStorage['miniplay.snake.v1'])).pad,true)
  await intro('snake')
  await checkAnalytics('snake')
  console.log('Snake 3D full-screen launch, seven fruits, themes, pause and optional arrow pad passed')
  // Brick Breaker real launch and pause.
  await page.evaluate(()=>{
   const engine=brickEngine
   brickEngine=(...args)=>(window.paddleGame=engine(...args))
  })
  await open(4,'#bb .stage')
  const pathXY=await page.locator('#bb .stage').evaluate(stage=>{
   const game=window.paddleGame,r=stage.getBoundingClientRect(),out=[]
   function touch(type,x,y){
    stage.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId:8,clientX:r.left+x*r.width/360,clientY:r.top+y*r.height/480,bubbles:true}))
    const p=game.paddle,b=game.balls[0]
    out.push([Math.round(p.x),Math.round(p.y),b.x===p.x&&b.y===p.y-8,game.state])
   }
   touch('pointerdown',180,400)
   touch('pointermove',180,300)
   touch('pointermove',100,300)
   touch('pointermove',100,350)
   touch('pointermove',200,350)
   touch('pointerup',200,350)
   return out
  })
  assert.deepEqual(pathXY,[[180,440],[180,340],[100,340],[100,390],[200,390],[200,390]].map(([x,y])=>[x,y,true,'ready']))
  await page.locator('#bb .stage').focus()
  await page.keyboard.down('ArrowUp')
  await page.waitForFunction(()=>paddleGame.paddle.y<380,null,{timeout:3000})
  await page.keyboard.up('ArrowUp')
  await page.keyboard.down('s')
  await page.waitForFunction(()=>paddleGame.paddle.y>=390,null,{timeout:3000})
  await page.keyboard.up('s')
  console.log('Four-direction touch, ball alignment and vertical keys passed')
  await page.keyboard.press('Space');await page.keyboard.press('Escape');await page.locator('#bb .over .resume').waitFor({timeout:5000})
  await intro('bb')
  await checkAnalytics('brick-breaker')
  console.log('Brick Breaker launch and pause passed')
  await hear('bb')
  await open(5,'#ttt .board')
  const cellBox=await page.locator('#ttt .cell').first().boundingBox()
  assert(Math.abs(cellBox.width-cellBox.height)<1,'Tic Tac Toe cells stay square')
  assert.equal(await page.locator('#ttt .tips').count(),0)
  await checkHints('#ttt .hb','#ttt .cell.hint','#ttt .new')
  await page.locator('#ttt .cell').first().click()
  await hear('ttt')
  await intro('ttt')
  // With Reduce Motion the opening is just its tune. It plays as the game opens, then Start goes straight in.
  await checkAnalytics('tic-tac-toe')
  await checkAnalytics('number-puzzle')
  await checkAnalytics('minesweeper')
  await checkAnalytics('reaction-test')
  await open(10,'#climb .play')
  await intro('climb')
  await page.locator('#climb .play').tap()
  // The die comes first, in the colour of the player whose turn it is, and their name follows it.
  const [climbDie,climbName]=await Promise.all([page.locator('#climb .pad').boundingBox(),page.locator('#climb .turn').boundingBox()])
  assert(climbName.y>=climbDie.y+climbDie.height-1,'Snakes & Ladders shows the die before the name')
  assert.equal(await page.locator('#climb .pad canvas').getAttribute('data-color'),'0')
  await page.locator('#climb .pad').tap()
  await hear('climb')
  await checkAnalytics('snakes-and-ladders')
  await open(0,'#ludo .start')
  await intro('ludo')
  await page.locator('#ludo .start').click()
  assert.equal(await page.locator('#ludo .top .seat b').textContent(),'Computer')
  assert.equal(await page.locator('#ludo .bottom .seat b').textContent(),'You')
  await checkAnalytics('ludo')
  const surface=await page.locator('#ludo .board').boundingBox()
  // Against the Computer too, one die sits below the board in the player's colour, and the name follows it.
  assert.equal(await page.locator('#ludo .die').count(),1)
  const [cpuDie,cpuName]=await Promise.all([page.locator('#ludo .pad .die').boundingBox(),page.locator('#ludo .turn b').boundingBox()])
  assert(cpuDie.y>=surface.y+surface.height)
  assert(cpuName.y>=cpuDie.y+cpuDie.height-1,'Ludo shows the die before the name')
  assert.equal(await page.locator('#ludo .pad .die canvas').getAttribute('data-color'),'3')
  const human=await page.locator('#ludo .yard[aria-label^="Blue"]').all()
  assert.equal(human.length,4)
  for(const pawn of human)assert((await pawn.boundingBox()).y>surface.y+surface.height/2)
  // Ludo real roll and legal piece movement, not just winner state.
  await page.evaluate(()=>localStorage.setItem('ludo.match.v1',JSON.stringify({mode:1,first:0,difficulty:1,playerNames:[],pieces:[[-1,-1,-1,-1],[-1,-1,-1,-1]],misses:[5,0],turn:0,sixes:0,die:0,pending:-1,startedAt:Date.now()})))
  await open(0,'#ludo .resume')
  // Reopening Ludo plays its opening again. Resume must not restart it.
  if(webAudio)await page.waitForFunction(()=>tracks.filter(t=>t.id==='ludo').length===2)
  await page.getByRole('button',{name:'Resume',exact:true}).click();await page.evaluate(()=>{Math.random=()=>.99})
  // This is Pass & play, so the one die sits beside the name of the player whose turn it is.
  const die=page.locator('#ludo .seat.active[data-seat="0"] .die')
  assert.equal(await page.locator('#ludo .die').count(),1)
  assert.equal(await page.locator('#ludo .pad .die').count(),0,'Pass & play has no die below the board')
  const [seat,face]=await Promise.all([page.locator('#ludo .seat[data-seat="0"]').boundingBox(),die.boundingBox()])
  assert(face.x>=seat.x&&face.x+face.width<=seat.x+seat.width+1&&face.y>=seat.y-1&&face.y+face.height<=seat.y+seat.height+1,'The die sits in the seat')
  // This save started with Red. Player 1 is always Blue now, and old saves resume that way.
  assert.equal(await die.locator('canvas').getAttribute('data-color'),'3')
  assert.equal(await page.locator('#ludo .seat[data-seat="0"] b').innerText(),'Blue')
  await die.click()
  await page.waitForFunction(()=>!!document.querySelector('#ludo .pawn.choice')||JSON.parse(localStorage['ludo.match.v1']).pieces[0].some(x=>x>=0))
  const choices=page.locator('#ludo .pawn.choice');if(await choices.count())await choices.first().click()
  await page.waitForFunction(()=>JSON.parse(localStorage['ludo.match.v1']).pieces[0].some(x=>x>=0),null,{timeout:6000})
  console.log('Ludo six-roll and pawn entry passed')
  // Ludo turn clock: 30 seconds to roll. The pause sheet stops it. Then the turn passes.
  {
   const timed=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true,serviceWorkers:'block'})
   const p=await timed.newPage();p.on('pageerror',e=>errors.push(e.message));await p.route('https://**/*',r=>r.abort())
   await p.clock.install()
   let releaseDice,requests=0
   const delayed=new Promise(resolve=>{releaseDice=resolve})
   await p.route('**/ludo-dice.wav',async route=>{requests++;await delayed;await route.continue()})
   const preload=p.waitForRequest('**/ludo-dice.wav',{timeout:5000})
   await p.goto(url+'/',{waitUntil:'domcontentloaded'})
   await preload
   await p.locator('main .list').waitFor()
   assert.equal(requests,1,'Dice download starts on the homepage')
   await p.locator('main .card[data-game="0"]').tap()
   const cold=await p.evaluate(()=>{
    const sounds=boardSounds(()=>false)
    sounds.playDiceSound()
    const source=[...activeEffects].find(node=>node.buffer)
    return source?.buffer.getChannelData(0).some(x=>Math.abs(x)>.01)
   })
   assert(cold,'A slow download still produces a roll immediately')
   releaseDice()
   await p.waitForFunction(()=>!!boardSounds.rollSound,null,{timeout:4000})
   assert.equal(requests,1,'All board screens share one download')
   await p.locator('#ludo .start').click()
   await p.locator('#ludo .pad .die:enabled').waitFor()
   assert.equal(await p.locator('#ludo .seat.timed b').textContent(),'You')
   await p.clock.fastForward(15000)
   await p.locator('#ludo .pause').click()
   await p.clock.fastForward(60000)
   await p.getByRole('button',{name:'Resume',exact:true}).click()
   assert.equal(await p.locator('#ludo .turn .left').textContent(),'','15 seconds are left after the pause')
   await p.clock.fastForward(5500)
   await p.locator('#ludo .seat.hurry').waitFor()
   assert.match(await p.locator('#ludo .turn .left').textContent(),/^(9|10)s$/)
   await p.clock.fastForward(10000)
   await p.locator('#ludo .turn').getByText('Time’s up!').waitFor()
   assert.equal(await p.locator('#ludo .turn small').textContent(),'Turn passed')
   await p.locator('#ludo .seat.active b',{hasText:'Computer'}).waitFor()
   assert.equal(await p.locator('#ludo .pad .die canvas').getAttribute('data-color'),'1','The die turns green for the Computer')
   assert.equal(await p.locator('#ludo .seat.timed').count(),0,'The Computer has no clock')
   console.log('Ludo turn clock, pause and pass passed')
   // When only one player is still racing, the match ends with everyone's places.
   // Leave the Computer match first, so it can't save over the new one.
   await p.evaluate(()=>{location.hash=''})
   await p.locator('main .list').waitFor()
   await p.evaluate(()=>{
    localStorage.setItem('ludo.match.v1',JSON.stringify({mode:2,first:3,difficulty:1,playerNames:['Ann','Ben','Cy'],pieces:[[56,56,56,55],[56,56,56,55],[2,-1,-1,-1]],misses:[-1,-1,-1],turn:0,sixes:0,die:0,pending:-1,startedAt:Date.now()}))
    location.hash='#ludo'
   })
   await p.getByRole('button',{name:'Resume',exact:true}).click()
   // In Pass & play the die sits beside the name of the player whose turn it is.
   assert.equal(await p.locator('#ludo .pad .die').count(),0)
   for(const name of ['Ann','Ben']){
    await p.locator('#ludo .seat.active b',{hasText:name}).waitFor()
    assert.equal(await p.locator('#ludo .seat.active .die').count(),1,'The die moves to '+name)
    await p.evaluate(()=>{Math.random=()=>0})
    await p.locator('#ludo .seat.active .die:enabled').click()
   }
   await p.locator('#gwr-title').waitFor()
   assert.equal(await p.locator('#gwr-title').innerText(),'Ann wins!')
   assert.deepEqual(await p.locator('.standings bdi').allTextContents(),['Ann','Ben','Cy'])
   await timed.close()
   console.log('Ludo ends when only one player is left')
  }
  // Snakes & Ladders has the same clock: 30 seconds to roll, a line around the player's card
  // that runs down, and red seconds at the end. The pause menu stops it. The Computer has none.
  {
   const timed=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true,serviceWorkers:'block'})
   const p=await timed.newPage();p.on('pageerror',e=>errors.push(e.message));await p.route('https://**/*',r=>r.abort())
   // Playwright's installed clock otherwise keeps ticking while clicks wait for paint.
   // Use exact intervals for this turn, then restore normal time for the Computer.
   const epoch=Date.now()
   await p.clock.install({time:epoch})
   await p.clock.pauseAt(epoch+1000)
   await p.goto(url+'/#snakes-and-ladders')
   const remaining=()=>p.evaluate(()=>document.querySelector('#climb .player.timed')?.style.getPropertyValue('--time'))
   await p.locator('#climb .play').click()
   await p.locator('#climb .pad:enabled').waitFor()
   assert.equal(await p.locator('#climb .player.timed bdi').textContent(),'You')
   await p.clock.fastForward(15000)
   assert.equal(await remaining(),'0.5000','Half the turn remains after 15 seconds')
   await p.locator('#climb .pause').click()
   await p.clock.fastForward(60000)
   assert.equal(await remaining(),'0.5000','A minute on the pause sheet costs no time')
   await p.getByRole('button',{name:'Resume',exact:true}).click()
   assert.equal(await p.locator('#climb .turn .left').textContent(),'','15 seconds are left after the pause')
   await p.clock.fastForward(5500)
   await p.locator('#climb .player.hurry').waitFor()
   assert.match(await p.locator('#climb .turn .left').textContent(),/^(9|10)s$/)
   assert.equal(await remaining(),'0.3167','9.5 seconds remain after 20.5 seconds of play')
   // Watch the Computer's card through its short turn.
   await p.evaluate(()=>{
    const card=document.querySelector('#climb .player[data-seat="1"]')
    window.cpu={active:false,timed:false}
    new MutationObserver(()=>{cpu.active||=card.classList.contains('active');cpu.timed||=card.classList.contains('timed')})
     .observe(card,{attributes:true,attributeFilter:['class']})
   })
   await p.clock.fastForward(10000)
   await p.locator('#climb .hint',{hasText:'Time’s up! Turn passed'}).waitFor()
   await p.clock.resume()
   // The Computer rolls, and the clock starts again for you.
   await p.locator('#climb .player.timed bdi',{hasText:'You'}).waitFor({timeout:15000})
   assert.deepEqual(await p.evaluate(()=>cpu),{active:true,timed:false},'The Computer gets the turn, without a clock')
   await timed.close()
   console.log('Snakes & Ladders turn clock, pause and pass passed')
  }
  // iPhone Safari can leave a page's sound stuck after the player switches apps: "interrupted"
  // with resume() never finishing, or "running" with its clock stopped. A later tap replaces it.
  if(webAudio){
   const stuck=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true,serviceWorkers:'block'})
   const p=await stuck.newPage();p.on('pageerror',e=>errors.push(e.message));await p.route('https://**/*',r=>r.abort())
   await p.addInitScript(()=>{
    const Engine=window.AudioContext,made=window.made=[]
    window.AudioContext=class extends Engine{
     constructor(...a){super(...a);made.push(this);this.starts=0}
     get state(){return this.stuck==='interrupted'?'interrupted':super.state}
     get currentTime(){return this.stuck?(this.frozen??=super.currentTime):super.currentTime}
     resume(){return this.stuck==='interrupted'?new Promise(()=>{}):super.resume()}
    }
    for(const node of ['OscillatorNode','AudioBufferSourceNode']){
     const start=window[node].prototype.start
     window[node].prototype.start=function(...a){this.context.starts++;return start.apply(this,a)}
    }
   })
   await p.goto(url+'/#ludo')
   await p.locator('#ludo .start').tap()
   await p.locator('#ludo .pad .die:enabled').waitFor()
   for(const state of ['interrupted','running']){
    const before=await p.evaluate(s=>{gameContext.stuck=s;return made.indexOf(gameContext)},state)
    await p.locator('#ludo .turn').tap()
    assert.equal(await p.evaluate(()=>made.indexOf(gameContext)),before,'One tap gives stuck sound time to recover')
    // Frequent taps used to keep resetting the stalled-clock deadline.
    for(let n=0;n<5;n++){
     await p.waitForTimeout(450)
     await p.locator('#ludo .turn').tap()
    }
    await p.locator('#ludo .turn').tap()
    const after=await p.evaluate(()=>({i:made.indexOf(gameContext),state:gameContext.state}))
    assert(after.i>before,'A later tap replaces '+state+' sound')
    await p.waitForFunction(()=>gameContext.state==='running')
   }
   // The game's sounds now play through the new context.
   const fresh=await p.evaluate(()=>gameContext.starts)
   await p.locator('#ludo .pad .die:enabled').tap()
   await p.waitForFunction(n=>gameContext.starts>n,fresh)
   const muted=await p.evaluate(async()=>{
    const roll=[...activeEffects].find(node=>node.buffer===boardSounds.rollSound)
    if(!roll)return false
    const ended=new Promise(resolve=>roll.addEventListener('ended',()=>resolve(true),{once:true}))
    document.querySelector('#ludo .audio').click()
    return !activeEffects.size&&await Promise.race([ended,new Promise(r=>setTimeout(()=>r(false),350))])
   })
   assert(muted,'Mute cuts off the recorded roll before its natural end')
   // Render the actual envelopes without relying on the host's speaker volume.
   const peaks=await p.evaluate(async()=>{
    const peak=samples=>samples.reduce((max,x)=>Math.max(max,Math.abs(x)),0)
    const liveAudio=gameAudio
    async function render(play,muted=false){
     const ctx=new OfflineAudioContext(1,48000,48000)
     gameAudio=()=>ctx
     try{
      play(boardSounds(()=>muted,false))
      return peak((await ctx.startRendering()).getChannelData(0))
     }finally{gameAudio=liveAudio}
    }
    const recording=boardSounds.rollSound
    let fallback
    try{
     boardSounds.rollSound=null
     fallback=await render(s=>s.playDiceSound())
    }finally{boardSounds.rollSound=recording}
    return {
     dice:await render(s=>s.playDiceSound()),
     original:peak(recording.getChannelData(0)),
     fallback,rawFallback:peak(boardSounds.fallback.getChannelData(0)),
     ludo:await render(s=>s.step(scaleHz(293.66,2),.07)),
     climb:await render(s=>s.step(392,.085)),
     rung:await render(s=>s.step(scaleHz(392,1),.17)),
     cue:await render(s=>s.note(720)),
     muted:await render(s=>{s.playDiceSound();s.step(392,.085)},true),
     rapid:await render(s=>{
      s.playDiceSound()
      for(let i=0;i<6;i++)s.step(scaleHz(392,i),.085)
      s.step(scaleHz(392,1),.17)
     })
    }
   })
   assert(Math.abs(peaks.dice/peaks.original-.25)<.02,'Recorded roll plays at quarter gain')
   assert(Math.abs(peaks.fallback/peaks.rawFallback-.25)<.02,'Fallback roll plays at quarter gain')
   for(const key of ['ludo','climb','rung'])assert(Math.abs(peaks[key]-.4)<.08,key+' step retains its original level')
   assert(peaks.cue>.09&&peaks.cue<=.14,'Other board cues retain their original level')
   assert.equal(peaks.muted,0)
   assert(peaks.rapid>0&&peaks.rapid<1,'A fast six and ladder must not clip')
   console.log('Board sound peaks',peaks)
   await stuck.close()
   console.log('Stuck iPhone sound is replaced by the next tap')
  }
  if(webAudio){
   const intros=await page.evaluate(()=>tracks.filter(t=>t.seconds>=2.3))
   assert.equal(new Set(intros.map(t=>t.signature)).size,11,'Each game since the Arrow Escape reload has a distinct intro')
   assert.equal(intros.filter(t=>t.id==='ludo').length,2,'Ludo plays its intro each time it opens, and Resume does not restart it')
   assert.deepEqual(await page.evaluate(()=>[...audible].sort()),['bb','climb','ludo','mem','mine','puzzle','rx','snake','tc','tiles','ttt'])
   assert.equal(await page.evaluate(()=>new Set(outputs.values()).size),1)
   console.log('All 12 games produced audio, including the first hint after suspension')
  }else console.log('No Web Audio in this browser build. Checked gameplay only.')
  // Each opener runs over its real game. Only the intro should accept input.
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.reload() // Restore random shuffling after the forced six in Ludo.
  const starts=[
   [0,'ludo','#ludo .start'],[1,'snake','#snake .go'],[2,'tiles'],[3,'memory'],
   [4,'brick'],[5,'tic'],[6,'mines'],[7,'reaction','#rx .go'],[8,'puzzle'],
   [9,'tap','#tc .go'],[10,'climb','#climb .play'],[11,'arrow','#arrows .ae-play'],
   [12,'chess','#royal .rc-lobby [data-action=start]']
  ]
  // Arrow Escape, Chess and 2048 are checked on real wins. Exercise each other game's
  // particle renderer without requiring a score record or a completed campaign.
  for(const [,name] of starts){
   if(name==='arrow'||name==='chess'||name==='tiles')continue
   assert(await page.evaluate(id=>{
    const host=document.createElement('div')
    host.innerHTML='<div class="winner-pawn" style="height:240px"></div>'
    document.body.append(host)
    try{
     const fx=winEffect(id,host)
     return fx.clientWidth>0&&fx.clientHeight>0&&fx.getAnimations({subtree:true}).some(a=>
      a.effect.getTiming().duration>0&&new Set(a.effect.getKeyframes().map(k=>k.transform)).size>1)
    }finally{host.remove()}
   },name),name+' victory effect must move')
  }
  // Every opener plays as its game opens. Games with a start screen show it afterwards, and Start goes straight in.
  for(const [i,name,start] of starts){
   await page.evaluate(i=>{localStorage.clear();tracks.length=0;play(i)},i)
   if(name==='arrow'){
    // Its tune plays with the start screen's logo animation, and Play keeps it going.
    assert(await page.locator('#arrows .ae-route').first().evaluate(p=>getComputedStyle(p).animationName==='aeInk'))
    if(webAudio)await page.waitForFunction(()=>tracks.some(t=>t.id==='arrows'),null,{timeout:2000})
    await page.locator(start).tap()
    assert.equal(await opening.count(),0,'Play must open the puzzle immediately')
    assert(await page.locator('#arrows canvas').isVisible())
    await checkAnalytics('arrow-escape')
    assert.equal(seenAnalytics.size,12,'All 12 games emitted actual gameplay starts or resumes')
    if(webAudio){
     await page.waitForTimeout(300)
     assert.equal(await page.evaluate(()=>tracks.filter(t=>t.id==='arrows').length),1,'Play does not restart the tune')
     await page.locator('#arrows .pause').tap()
     await page.waitForFunction(()=>tracks[0].ended,null,{timeout:700})
     await page.getByRole('button',{name:'Resume',exact:true}).tap()
     await page.waitForFunction(()=>tracks.length===2,null,{timeout:1000})
     assert(await page.evaluate(()=>tracks[1].offset>0&&tracks[1].offset<tracks[0].seconds),'Resume continues the same tune')
    }
    continue
   }
   await opening.waitFor({timeout:2000})
   assert.equal(await opening.getAttribute('data-game'),name)
   const skip=opening.getByRole('button',{name:'Skip'})
   assert(await skip.isVisible())
   if(webAudio)await page.waitForFunction(()=>tracks.length>0,null,{timeout:2000})
   if(start)assert.equal(await page.locator(start).count(),1,name+' start screen sits under the opening')
   if(name==='chess'){
    assert.equal(await opening.locator('.rc-pair i').count(),2)
    if(webAudio)assert.equal(await page.evaluate(()=>tracks[0].seconds),2.5)
   }
   if(name==='snake'){
    assert.equal(await opening.locator('canvas').count(),0,'The intro should use the real board')
    const camera=page.locator('#snake .camera')
    await page.waitForTimeout(420)
    assert.match(await camera.getAttribute('style'),/scale\(/)
    const frame=()=>camera.locator('.game').evaluate(c=>{
     const preview=document.createElement('canvas')
     preview.width=60;preview.height=120
     preview.getContext('2d').drawImage(c,0,0,60,120)
     return preview.toDataURL()
    })
    const first=await frame()
    await page.waitForTimeout(250)
    assert(first!==await frame(),'Selected snake moves during the intro')
    await opening.waitFor({state:'detached',timeout:4000})
    assert.equal(await camera.getAttribute('style'),null)
    assert.equal(await page.locator('#snake').getAttribute('data-state'),'menu')
   }else if(name==='ludo'){
    const art=opening.locator('canvas')
    const frame=()=>art.evaluate(c=>c.toDataURL())
    const first=await frame()
    await page.waitForTimeout(400)
    assert(first!==await frame(),'Ludo moves during the tune')
    await page.waitForFunction(()=>{
     const c=document.querySelector('#gwp-intro canvas')
     if(!c)return false
     const ctx=c.getContext('2d'),s=c.width/432
     const pixel=(x,y)=>ctx.getImageData(x*s,y*s,1,1).data
     const [r,,b]=pixel(30,340),[red,green,blue]=pixel(402,340)
     return b>r+70 && red>blue+90 && green>blue+55
    },null,{timeout:1600})
    await opening.waitFor({state:'detached',timeout:4000})
    if(webAudio)await page.waitForFunction(()=>tracks[0].ended)
   }else{
    if(name==='tic'){
     const frame=()=>opening.locator('canvas').evaluate(c=>c.toDataURL())
     const first=await frame()
     await page.waitForTimeout(430)
     assert.notEqual(await frame(),first,name+' opening should move')
    }
    await skip.tap()
    assert.equal(await opening.count(),0)
    if(webAudio)await page.waitForFunction(()=>tracks[0].ended,null,{timeout:1200})
   }
   if(!start)continue
   await page.locator(start).tap()
   assert.equal(await opening.count(),0,name+': Start goes straight into the game')
   if(name==='chess'){
    const board=page.locator('#royal .rc-wrap')
    const setup=await board.evaluate(root=>{
     const men=[...root.querySelectorAll('.rc-board .rc-man')]
     const anim=sq=>root.querySelector('[data-square='+sq+'] .rc-man').getAnimations()[0].effect
     const first=sq=>anim(sq).getKeyframes()[0].transform
     return {locked:root.inert,count:men.length,
      black:first('a8'),white:first('a1'),delays:['h7','a7','a8','d8','e8'].map(sq=>anim(sq).getTiming().delay)}
    })
    assert.equal(setup.count,32)
    assert(setup.locked)
    assert.match(setup.black,/, -\d+%/)
    assert.match(setup.white,/, \d+%/)
    assert(setup.delays.every((d,i,all)=>!i||d>all[i-1]),'Pawns arrive first and the king last')
    await page.waitForTimeout(1250)
    assert.deepEqual(await board.locator('time').allTextContents(),['10:00','10:00'])
    await page.locator('#royal .rc-wrap:not([inert])').waitFor({timeout:2500})
    assert.equal(await board.locator('.rc-turn').innerText(),'Your move · White')
    const checkGlow=async(color,pawns)=>{
     const state=await board.evaluate(b=>{
      const width=s=>b.querySelector(s).getBoundingClientRect().width
      return {lit:[...b.querySelectorAll('.rc-lit')].map(el=>el.getAttribute('aria-label').slice(3)),
       clocks:[...b.querySelectorAll('.rc-clock')].map(el=>el.classList.contains('active')),
       pawn:width('[data-square=a2] .rc-man')/width('[data-square=a2]'),
       rook:width('[data-square=a1] .rc-man')/width('[data-square=a1]'),
       turn:getComputedStyle(b.querySelector('.rc-turn')).clipPath}
     })
     assert.deepEqual(state.lit,Array(pawns).fill(color+' pawn'))
     assert.deepEqual(state.clocks,[color==='white',color==='black'])
     assert(Math.abs(state.pawn-.8)<.01 && state.rook===1)
     assert.notEqual(state.turn,'none')
    }
    await checkGlow('white',8)
    assert.deepEqual(await board.locator('.rc-player strong').allTextContents(),['You','Computer'])
    assert.deepEqual(await board.locator('.rc-player small').allTextContents(),['White','Black'])
    assert.deepEqual(await board.locator('.rc-tools button').allTextContents(),['Flip','Hint','Undo','Theme','Menu'])
    await board.locator('[data-square=e2]').tap()
    assert.equal(await board.locator('.legal').count(),2)
    // A tap ends the entrance and selects nothing.
    await page.locator('#royal .rc-tools [data-action=menu]').tap()
    await page.locator('#royal dialog [data-action=new]').tap()
    await page.locator('#royal [data-mode="1"]').tap()
    await page.locator(start).tap()
    assert(await board.evaluate(b=>b.inert))
    await page.touchscreen.tap(195,420)
    await page.locator('#royal .rc-wrap:not([inert])').waitFor({timeout:1000})
    assert.deepEqual(await board.evaluate(b=>[b.inert,b.querySelectorAll('.picked').length]),[false,0])
    assert.deepEqual(await board.locator('.rc-player strong').allTextContents(),['Player 1','Player 2'])
    const impact=await board.evaluate(b=>{
     for(const sq of ['b1','c3','d7','d5','c3','d5'])b.querySelector('[data-square='+sq+']').click()
     return [b.querySelector('.rc-turn').textContent,!!b.querySelector('.rc-trail'),b.querySelector('.rc-impact')?.parentElement.dataset.square]
    })
    assert.deepEqual(impact,['Black to move',true,'d5'])
    await board.locator('.rc-impact,.rc-trail').first().waitFor({state:'detached'})
    assert.equal(await board.locator('.rc-taken .rc-man').count(),1)
    const captures=board.locator('.rc-taken .rc-row')
    const lost=()=>captures.locator('span').allTextContents()
    assert.deepEqual(await lost(),['Black lost · 1',''])
    assert.equal(await captures.locator('span').first().getAttribute('aria-label'),'White captured 1')
    assert.equal(await board.locator('[data-square=d5]').getAttribute('aria-label'),'d5 white knight')
    await checkGlow('black',7)
    await board.locator('[data-action=flip]').tap()
    await checkGlow('black',7)
    for(const sq of ['d8','d5'])await board.locator('[data-square='+sq+']').tap()
    assert.deepEqual(await lost(),['Black lost · 1','White lost · 1'])
    await board.locator('[data-action=undo]').tap()
    assert.deepEqual(await lost(),['Black lost · 1',''])
    await board.locator('[data-action=undo]').tap()
    assert.equal(await captures.count(),0)
    await checkGlow('white',8)
    await board.evaluate(b=>{
     for(let i=0;i<2;i++)b.querySelector('[data-action=undo]').click()
     for(const sq of ['f2','f3','e7','e5','g2','g4','d8','h4'])b.querySelector('[data-square='+sq+']').click()
    })
    await board.locator('.fallen').waitFor()
    const win=page.locator('#royal dialog.win[open]')
    await win.waitFor({timeout:3000})
    assert(await win.locator('.rc-hero .win-fx').evaluate(layer=>layer.clientHeight>0&&layer.getAnimations({subtree:true}).length>0))
    const champion=win.locator('.rc-black .rc-champion')
    assert.equal(await champion.evaluate(el=>getComputedStyle(el).animationName),'rc-triumph')
    assert.equal(await champion.evaluate(el=>getComputedStyle(el).backgroundPositionX),'100%')
    assert.equal(await win.locator('.rc-rival').evaluate(el=>getComputedStyle(el).animationName),'rc-bow')
    assert.equal(await win.locator('.rc-score .rc-face').count(),2)
    assert.equal(await win.locator('.rc-stats span').first().evaluate(el=>getComputedStyle(el).animationName),'rc-rise')
    await win.locator('[data-action=close]').tap()
    await win.waitFor({state:'hidden'})
   }
   if(name==='snake'){
    assert.equal(await page.locator('#snake').getAttribute('data-state'),'ready')
    assert.equal(await page.locator('#snake .score').textContent(),'0')
   }
   if(name==='ludo')await page.waitForFunction(()=>JSON.parse(localStorage['ludo.match.v1']||'{}').die===0)
   if(name==='reaction')await page.locator('#rx .panel.wait').waitFor({timeout:1000})
   // Tap Challenge counts down 3, 2, 1 before the first target.
   if(name==='tap')await page.locator('#tc .tg').first().waitFor({timeout:5000})
   if(name==='climb')await page.locator('#climb .track').waitFor({timeout:1000})
   assert.equal(await opening.count(),0)
  }
  // Reopen the same saved board. Skip once and allow the muted replay to finish.
  const savedBoard=await page.evaluate(()=>{
   const engine=brickEngine()
   engine.newRun()
   const snap=engine.snapshot()
   snap.hp[0]=0;snap.score=10;snap.lives=2
   localStorage['miniplay.brick.v1']=JSON.stringify({snap})
   return snap
  })
  for(const muted of [false,true]){
   await page.evaluate(muted=>{
    const save=JSON.parse(localStorage['miniplay.brick.v1'])
    save.sound=!muted
    localStorage['miniplay.brick.v1']=JSON.stringify(save)
    play(4)
   },muted)
   await opening.waitFor({timeout:2500})
   assert.equal(await opening.getAttribute('data-game'),'brick')
   const canvas=opening.locator('canvas')
   const picture=()=>canvas.evaluate(c=>c.toDataURL())
   const before=await picture()
   await page.waitForFunction(prev=>document.querySelector('#gwp-intro canvas')?.toDataURL()!==prev,before,{polling:120,timeout:2000})
   const skip=opening.getByRole('button',{name:'Skip',exact:true})
   assert(await skip.isVisible())
   if(!muted)await skip.tap()
   await opening.waitFor({state:'detached',timeout:5000})
   assert.match(await page.locator('#bb .over').innerText(),/Level 1 · Score 10 · 2 lives/)
   assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage['miniplay.brick.v1']).snap),savedBoard)
   await page.locator('#game-back').tap()
   await page.locator('main .list').waitFor()
  }
  console.log('Saved Brick Breaker intro, Skip, muted playback and board preservation passed')
  await page.evaluate(()=>{
   tracks.length=0
   localStorage['miniplay.memory.v1']=JSON.stringify({muted:true})
   play(3)
  })
  await opening.waitFor()
  await page.waitForTimeout(350)
  assert.equal(await page.evaluate(()=>tracks.length),0,'Muted intro still shows the animation')
  await opening.getByRole('button',{name:'Skip'}).tap()
  await page.locator('#mem .records').click()
  await page.locator('#mem .retry').click()
  await opening.waitFor()
  await page.evaluate(()=>home())
  await page.locator('main .list').waitFor()
  assert.equal(await opening.count(),0,'Leaving during replay removes the intro')
  console.log('All 13 animated intros, music, timers, skip, replay, mute and reduced motion passed')
  assert.deepEqual(errors,[])
  console.log('All gameplay interaction checks passed')
 }finally{await ctx.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
