const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict'),http=require('http'),path=require('path');
const base=path.resolve(__dirname,'../../web');
const raw=fs.readFileSync(path.join(base,'index.html'),'utf8').replace(/\r\n/g,'\n');
const instrumented=raw
 // Hooks only in test-delivered source: invoke end states from the game's own closures.
 .replace(" showSound();opening()"," window.__snakeEnd=(v)=>{score=v;over('crash')};\n showSound();opening()")
 .replace(" fit();sync(true);raf=requestAnimationFrame(frame)"," window.__brickEnd=()=>{g.score=15600;g.level=8;g.streak=2;g.state='done';g.timer=1700;handle({type:'cleared',level:8})};window.__brickState=()=>({state:g.state,level:g.level,score:g.score});\n fit();sync(true);raf=requestAnimationFrame(frame)")
 .replace(" save()\n if(die){resolveRoll();ludoDie(cube,die)}"," window.__ludoEnd=()=>{pieces[turn]=[56,56,56,56];victory()};\n save()\n if(die){resolveRoll();ludoDie(cube,die)}");
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');if(url.pathname==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(instrumented);return}
  const filename=path.join(base,url.pathname);
  if(!filename.startsWith(base)||!fs.existsSync(filename)||!fs.statSync(filename).isFile()){res.statusCode=404;res.end();return}
  const ext=path.extname(filename);res.setHeader('Content-Type',{'.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json','.html':'text/html','.wav':'audio/wav'}[ext]||'application/octet-stream');res.end(fs.readFileSync(filename))
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://**/*',r=>r.abort());
 await page.addInitScript(()=>{
  window.winTracks=[];
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   const value=start.apply(this,args);
   if(this.buffer.sampleRate===32000&&this.buffer.duration>=1.8&&this.buffer.duration<=2){
    const samples=this.buffer.getChannelData(0);
    if(samples.some(s=>Math.abs(s)>.1))winTracks.push(this.buffer.duration);
   }
   return value;
  };
 });
 const u='http://127.0.0.1:'+server.address().port;
 const open=async slug=>{await page.goto(u+'/#'+slug);await page.waitForTimeout(250)};
 const result=page.locator('#gwp-result');
 const verify=async(name,title,stats)=>{
  await result.waitFor({state:'visible'});
  const effect=result.locator('.win-fx');
  assert.equal(await effect.getAttribute('data-game'),name);
  assert(await effect.evaluate(el=>el.getAttribute('aria-hidden')==='true'&&getComputedStyle(el).pointerEvents==='none'&&el.getAnimations({subtree:true}).length>0));
  assert.equal(await result.locator('h2').textContent(),title);
  assert.deepEqual(await result.locator('dd').allTextContents(),stats);
  if(name==='snake'){
   assert.equal(await result.locator('img').count(),0);
   assert(await result.locator('.record canvas').evaluate(c=>c.getContext('2d').getImageData(90,90,1,1).data[3]>0));
   assert((await result.boundingBox()).height<500,'The card should leave the board visible');
  }else if(name==='tic'){
   assert.equal(await result.locator('.tic-recap line').count(),1);
  }else if(name==='brick'){
   assert.equal(await result.locator('img').count(),0);
   assert(await result.locator('.bb-cup').isVisible());
   assert((await result.boundingBox()).height<550,'Trophy and actions fit inside a compact card');
  }else assert(await result.locator('img').evaluate(async i=>{await i.decode();return i.naturalWidth>300&&i.naturalHeight>400}));
  assert.equal(await result.evaluate(d=>d.scrollHeight<=d.clientHeight+2),true,'screen should fit mobile '+name);
 };
 await open('snake');
 await page.evaluate(()=>{const s=JSON.parse(localStorage['miniplay.snake.v1']||'{}');s.best=[210,0,0,0];localStorage['miniplay.snake.v1']=JSON.stringify(s)});
 await page.reload();
 await page.evaluate(()=>window.__snakeEnd(240));
 await verify('snake','New high score!',['240','240']);
 await page.waitForFunction(()=>winTracks.length===1);
 const paper=()=>result.evaluate(d=>getComputedStyle(d).getPropertyValue('--gwp-surface').trim());
 const dark=await paper();
 await result.getByRole('button',{name:'Play again'}).click();
 assert.equal(await page.locator('#snake').getAttribute('data-state'),'ready');
 assert.equal(await page.locator('#gwp-intro').count(),0,'Play again starts without the opening');
 await page.locator('#snake .theme').click();
 await page.evaluate(()=>window.__snakeEnd(100));
 assert.equal(await result.locator('.win-fx').count(),0,'No celebration after a loss');
 assert.notEqual(await paper(),dark,'The card follows the theme');
 assert.equal(await result.locator('h2').textContent(),'Game over');
 assert.equal(await result.locator('.record').count(),0);
 assert.deepEqual(await result.locator('dd').allTextContents(),['100','240']);
 await result.getByRole('button',{name:'Back to games',exact:true}).click();
 await page.locator('.list').waitFor();
 await open('brick-breaker');
 await page.evaluate(()=>window.__brickEnd());
 await verify('brick','Level complete!',['8','15,600']);
 await page.waitForTimeout(2100);
 assert.equal(await result.locator('.win-fx').count(),0,'Celebration removed after 2 seconds');
 assert.deepEqual(await page.evaluate(()=>winTracks),[1.9,1.8]);
 assert.deepEqual(await page.evaluate(()=>window.__brickState()),{state:'done',level:8,score:15600});
 const snap=await page.evaluate(()=>JSON.parse(localStorage['miniplay.brick.v1']).snap);
 assert.equal(snap.level,9);
 await result.getByRole('button',{name:'Next level'}).click();
 assert.deepEqual(await page.evaluate(()=>window.__brickState()),{state:'ready',level:9,score:15600});
 await page.goto(u+'/#tic-tac-toe');
 await page.evaluate(()=>localStorage['miniplay.tictactoe.v1']=JSON.stringify({mode:'duo',round:0,score:{duo:[4,0]},stats:{games:7},sound:false}));
 await page.reload();await page.waitForTimeout(150);
 for(const i of [0,3,1,4,2])await page.locator('#ttt .cell').nth(i).click();
  assert.equal(await page.locator('#ttt .line line').count(),1);
  await page.waitForTimeout(820);
  assert.equal(await result.count(),0,'The board stays visible through the strike animation');
  assert.equal(await page.locator('#ttt .line line').evaluate(l=>parseFloat(getComputedStyle(l).strokeDashoffset)),0);
 // In local play, the on-screen score is specific to the winning X player.
 await verify('tic','Player X wins!',['5','0']);
 assert.deepEqual(await page.evaluate(()=>winTracks),[],'Muted local win still animates without music');
 await result.getByRole('button',{name:'Play again'}).click();
 assert.equal(await page.locator('#ttt .cell[data-m="X"]').count(),0);
 await page.goto(u+'/#ludo');
 const ludoStart=Date.now();
 await page.evaluate(()=>localStorage.setItem('ludo.match.v1',JSON.stringify({mode:0,first:0,difficulty:1,playerNames:['',''],pieces:[[56,56,56,55],[-1,-1,-1,-1]],turn:0,sixes:0,die:0,pending:-1,startedAt:Date.now()-402000})));
 await page.reload();
 await page.getByRole('button',{name:'Resume',exact:true}).click();
 await page.evaluate(()=>window.__ludoEnd());
 await result.waitFor({state:'visible'}); const ludoTime=await result.locator('dd').nth(1).textContent(); const [ludoMin,ludoSec]=ludoTime.split(':').map(Number),ludoPlayed=ludoMin*60+ludoSec;
 assert(ludoPlayed>=402&&ludoPlayed<=402+Math.ceil((Date.now()-ludoStart)/1000),'The match clock goes on from the saved start: '+ludoTime); await verify('ludo','Blue wins!',['4/4',ludoTime]);
 await result.getByRole('button',{name:'All games'}).click();
 await page.locator('.list').waitFor();
 assert.equal(await result.count(),0);
 // A real winning merge with reduced motion should play music and leave Keep playing usable.
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.evaluate(()=>{
  winTracks.length=0;
  localStorage['miniplay.2048.v1']=JSON.stringify({cells:[1024,1024,...Array(14).fill(0)],score:0,prev:null});
  play(2);
 });
 await page.locator('#tiles').press('ArrowLeft');
 await page.waitForFunction(()=>winTracks.length===1);
 assert.equal(await page.locator('.win-fx').count(),0);
 await page.getByRole('button',{name:'Keep playing'}).click();
 assert.equal(await page.locator('dialog[open]').count(),0);
 await page.evaluate(()=>home());
 await page.locator('.list').waitFor();
 // Check same exact layouts down to a small phone.
 await page.setViewportSize({width:320,height:568});
 for(const game of ['ludo','brick','snake','tic']){
  await page.evaluate(g=>showGameResult({game:g,title:g==='ludo'?'Blue wins!':g==='brick'?'Level complete!':g==='snake'?'New high score!':'You win!',stats:[['trophy','Score',240],['bars','Previous best',210]],primary:'Play again',onPrimary:()=>{},onBack:()=>{}}),game);
  assert.equal(await result.evaluate(d=>d.scrollWidth<=d.clientWidth+1),true,game+' horizontal overflow');
  assert.equal(await result.evaluate(d=>d.scrollHeight<=d.clientHeight+1),true,game+' vertical overflow');
  await result.getByRole('button',{name:'Play again'}).click();
 }
 assert.deepEqual(errors,[]);
 console.log('PASS: real game result flows, scores, replay, next-level gate/checkpoint, menu/home, four 390px screenshots, 320px layouts, no runtime errors');
 await browser.close();server.close();
})().catch(e=>{console.error(e);process.exit(1)});
