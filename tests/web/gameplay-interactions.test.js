// Real gameplay smoke for the other nine games. Existing result tests cover Tic Tac Toe and Ludo wins.
const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'../../web'),mime={'.html':'text/html; charset=utf-8','.png':'image/png','.wav':'audio/wav','.js':'text/javascript','.css':'text/css'}
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),name=path.resolve(root,u.pathname.replace(/^\/+/, '')+(u.pathname.endsWith('/')?'index.html':''))
 if(!name.startsWith(root+path.sep))return res.writeHead(403).end()
 fs.readFile(name,(err,bytes)=>err?res.writeHead(404).end():res.writeHead(200,{'content-type':mime[path.extname(name)]||'application/octet-stream'}).end(bytes))
})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port
 const browser=await chromium.launch({headless:true}),ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true,serviceWorkers:'block'})
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort())
 try{
  await page.goto(url)
  const open=async(i,selector)=>{await page.evaluate(i=>play(i),i);await page.locator(selector).waitFor()}
  // 2048 merge, points, undo restores exact board and score.
  await page.evaluate(()=>localStorage.setItem('miniplay.2048.v1',JSON.stringify({cells:[2,2,...Array(14).fill(0)],score:0,prev:null,muted:true})))
  await open(2,'#tiles .grid');await page.locator('#tiles').focus();await page.keyboard.press('ArrowLeft')
  await page.waitForFunction(()=>JSON.parse(localStorage['miniplay.2048.v1']).score===4)
  await page.getByRole('button',{name:'Undo'}).click()
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage['miniplay.2048.v1']).cells),[2,2,...Array(14).fill(0)])
  console.log('2048 merge and undo passed')
  // Memory match, use a real pair and verify displayed metrics.
  await open(3,'#mem .cards');const cards=page.locator('#mem .mc'),count=await cards.count()
  const pair=await cards.evaluateAll(es=>{const f=es[0].querySelector('.front').textContent;return [0,es.findIndex((e,i)=>i>0&&e.querySelector('.front').textContent===f)]})
  assert(pair[1]>0);await cards.nth(pair[0]).click();await cards.nth(pair[1]).click()
  assert.equal(await page.locator('#mem .m b').textContent(),'1');assert.equal(await page.locator('#mem .p b').textContent(),String(count/2-1))
  console.log('Memory matching passed')
  // Number puzzle: move one adjacent tile and pause.
  await open(8,'#puzzle .grid')
  const tile=await page.locator('#puzzle .tile').evaluateAll(es=>{const h=document.querySelector('#puzzle .hole'),x=Number(h.style.getPropertyValue('--x')),y=Number(h.style.getPropertyValue('--y'));return es.findIndex(e=>Math.abs(Number(e.style.getPropertyValue('--x'))-x)+Math.abs(Number(e.style.getPropertyValue('--y'))-y)===1)})
  assert(tile>=0);await page.locator('#puzzle .tile').nth(tile).click();assert.equal(await page.locator('#puzzle .stats b').nth(1).textContent(),'1')
  await page.getByRole('button',{name:'Pause',exact:true}).click();assert(await page.locator('#puzzle .board.paused').isVisible())
  console.log('Number Puzzle movement and pause passed')
  // Minesweeper first click guaranteed safe, flag and undo.
  await open(6,'#mine .grid')
  await page.locator('#mine .t').first().click();assert(await page.locator('#mine .t.o').count()>0);assert.equal(await page.locator('#mine dialog[open]').count(),0)
  const before=Number(await page.locator('#mine .ml b').textContent())
  await page.locator('#mine .fl').click();await page.locator('#mine .t:not(.o)').first().click()
  assert.equal(Number(await page.locator('#mine .ml b').textContent()),before-1)
  await page.getByRole('button',{name:'Undo'}).click();assert.equal(Number(await page.locator('#mine .ml b').textContent()),before)
  console.log('Minesweeper safe start, flag and undo passed')
  // Reaction detection: early tap rejected, then a valid green tap recorded.
  await open(7,'#rx .go');await page.locator('#rx .go').click();await page.locator('#rx .panel.wait').click();await page.locator('#rx .panel.early').waitFor()
  await page.waitForTimeout(400);await page.locator('#rx .panel.early').click();await page.locator('#rx .panel.go').click({timeout:7000});await page.locator('#rx .panel.res .num').waitFor()
  console.log('Reaction Test false start and valid response passed')
  // Tap Challenge: wait for first real target, tap and verify hit feedback.
  await open(9,'#tc .go');await page.locator('#tc .go').click();const target=page.locator('#tc .tg.red:not(.gone)').first();await target.waitFor({timeout:6500});await target.click({force:true});await page.waitForFunction(()=>document.querySelector('#tc .hud b')?.textContent==='10')
  await page.getByRole('button',{name:'Pause',exact:true}).click()
  console.log('Tap Challenge target hit and pause passed')
  // Snake real start and first apple on the default path.
  await open(1,'#snake .go');await page.locator('#snake .go').click();await page.locator('#snake').focus();await page.keyboard.press('ArrowRight')
  await page.waitForFunction(()=>document.querySelector('#snake .score')?.textContent==='10',null,{timeout:5000})
  await page.locator('#snake .pause').click();assert.equal(await page.locator('#snake').getAttribute('data-state'),'pause')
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
  console.log('Snake 3D full-screen launch, apple, pause and optional arrow pad passed')
  // Brick Breaker real launch and pause.
  await open(4,'#bb .stage');await page.locator('#bb .stage').focus();await page.keyboard.press('Space');await page.keyboard.press('Escape');await page.locator('#bb .over .resume').waitFor({timeout:5000})
  console.log('Brick Breaker launch and pause passed')
  // Ludo real roll and legal piece movement, not just winner state.
  await page.evaluate(()=>localStorage.setItem('ludo.match.v1',JSON.stringify({mode:1,first:0,difficulty:1,playerNames:[],pieces:[[-1,-1,-1,-1],[-1,-1,-1,-1]],turn:0,sixes:0,die:0,pending:-1,startedAt:Date.now()})))
  await open(0,'#ludo .resume');await page.getByRole('button',{name:'Resume',exact:true}).click();await page.evaluate(()=>{Math.random=()=>.99});await page.locator('#ludo .die').click()
  await page.waitForFunction(()=>!!document.querySelector('#ludo .pawn.choice')||JSON.parse(localStorage['ludo.match.v1']).pieces[0].some(x=>x>=0))
  const choices=page.locator('#ludo .pawn.choice');if(await choices.count())await choices.first().click()
  await page.waitForFunction(()=>JSON.parse(localStorage['ludo.match.v1']).pieces[0].some(x=>x>=0),null,{timeout:6000})
  console.log('Ludo six-roll and pawn entry passed')
  assert.deepEqual(errors,[])
  console.log('All nine gameplay interaction checks passed')
 }finally{await ctx.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
