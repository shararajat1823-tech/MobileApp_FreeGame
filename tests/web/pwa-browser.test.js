// Browser smoke checks (requires Playwright + Chromium).
// Run: npm install --no-save --package-lock=false playwright && npx playwright install chromium
//      node tests/web/pwa-browser.test.js
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const root=path.join(__dirname,'../../web');
const mime={'.html':'text/html','.png':'image/png','.webp':'image/webp','.wav':'audio/wav','.js':'text/javascript',
 '.css':'text/css','.webmanifest':'application/manifest+json'};
let serverRelease='test-release-1';
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const relative=decodeURIComponent(url.pathname).replace(/^\/+/, '');
 const name=path.resolve(root,relative+(url.pathname.endsWith('/')?'index.html':''));
 if(!name.startsWith(root+path.sep)) {res.writeHead(403).end();return;}
 fs.readFile(name,(err,bytes)=>{
  if(err){res.writeHead(404).end();return;}
  if(path.basename(name)==='sw.js')bytes=Buffer.from(bytes.toString().replace('__GAMEWEPLAY_RELEASE__',serverRelease));
  if(path.basename(name)==='index.html')bytes=Buffer.from(bytes.toString().replace('<html lang="en">','<html lang="en" data-test-release="'+serverRelease+'">'));
  res.writeHead(200,{'content-type':mime[path.extname(name)]||'application/octet-stream','x-test-release':serverRelease,'cache-control':'no-cache'}).end(bytes);
 });
});
const slugs=['ludo','snake','2048','memory-match','brick-breaker','tic-tac-toe','minesweeper','reaction-test','number-puzzle','tap-challenge','snakes-and-ladders','arrow-escape','chess','velocity-x'];
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 // Chrome excludes private profiles from its installability check. Use an isolated temporary profile.
 const context=await chromium.launchPersistentContext('',{
  headless:true,channel:process.env.PLAYWRIGHT_CHANNEL,args:['--enable-unsafe-swiftshader'],viewport:{width:390,height:844},isMobile:true,hasTouch:true
 });
 try{
  await context.route('https://www.googletagmanager.com/**',r=>r.abort());
  const page=context.pages()[0] || await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  // An optional stylesheet must never hold the game list behind a blank screen.
  let releaseStyles;
  const stylesReady=new Promise(resolve=>releaseStyles=resolve);
  await page.route('**/pwa.css',async route=>{await stylesReady;await route.continue()});
  // Observe navigation immediately. If the readiness check fails first, closing
  // the profile must not replace the assertion with an unhandled goto rejection.
  await Promise.all([page.goto(base),(async()=>{
   try{
    await page.locator('main .card').first().tap({trial:true,timeout:5000});
    assert.equal(await page.locator('main .card').count(),slugs.length);
    assert.equal(await page.locator('#gwp-launch').count(),0);
   }finally{releaseStyles()}
  })()]);
  await page.unroute('**/pwa.css');
  await page.getByRole('button',{name:'Install app'}).waitFor();
  await page.waitForFunction(()=>document.querySelector('.gwp-brand-icon')?.naturalWidth===192
   &&document.querySelector('.gwp-install img')?.naturalWidth===192);
  assert.equal(await page.locator('link[rel="icon"]').getAttribute('href'),'./icons/favicon.png?v=2');
  const cdp=await context.newCDPSession(page);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const manifest=await cdp.send('Page.getAppManifest');
  assert.equal(manifest.errors.length,0,JSON.stringify(manifest.errors));
  const installability=await cdp.send('Page.getInstallabilityErrors');
  assert.equal(installability.installabilityErrors.length,0,JSON.stringify(installability));
  console.log('Manifest and Chromium installability validation passed');
  // Simulate the browser-provided event to assert direct user-click prompt wiring.
  await page.evaluate(()=>{
   const e=new Event('beforeinstallprompt',{cancelable:true});
   e.prompt=()=>{window.__prompted=true;return Promise.resolve()};
   e.userChoice=Promise.resolve({outcome:'accepted'});window.dispatchEvent(e);
  });
  await page.getByRole('button',{name:'Install app'}).click();
  assert(await page.evaluate(()=>window.__prompted));
  const cacheURLs=await page.evaluate(async()=>{
   const key=(await caches.keys()).find(k=>k.startsWith('gameweplay-pwa:'));
   return (await (await caches.open(key)).keys()).map(r=>r.url);
  });
  assert(cacheURLs.includes(base+'/'));assert(cacheURLs.includes(base+'/ninja.png'));
  assert(!cacheURLs.includes(base+'/snake-game-over.webp'));
  assert(cacheURLs.includes(base+'/climb-setup.webp'));
  assert(cacheURLs.includes(base+'/climb-snakes.webp'));
  assert(cacheURLs.includes(base+'/climb-podium.webp'));
  // Both large files should be requested by the first race, never by the hub.
  assert(!cacheURLs.includes(base+'/three-160.min.js'));
  for(const asset of ['vx-horizon.webp','vx-forest.webp'])assert(!cacheURLs.includes(base+'/'+asset));
  assert(!cacheURLs.some(url=>url.startsWith(base+'/vx-quay-')));
  const modelURL=base+'/velocity-glb.js';
  const revision=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'velocity-glb.js'))).digest('hex').slice(0,12);
  assert(!cacheURLs.some(url=>url.startsWith(modelURL)));
  // Simulate an older tab putting its unversioned pack into the new cache.
  await page.evaluate(async url=>{
   const key=(await caches.keys()).find(k=>k.startsWith('gameweplay-pwa:'));
   await (await caches.open(key)).put(url,new Response('/* old motorcycle pack */'));
  },modelURL);
  await page.goto(base+'/#velocity-x');
  await page.locator('#vx .vx-go').waitFor();
  assert(await page.evaluate(async url=>!!(await caches.match(url))&&vxFleet.grid.getObjectByName('Body_Paint')!==undefined,modelURL+'?v='+revision));
  assert(!await page.evaluate(async()=>!!await caches.match('./vx-quay-frame.js')));
  await page.locator('[data-vx=mode0]').click();
  await page.locator('[data-vx=quay]').click();
  await page.locator('[data-q=ride]').waitFor();
  await page.locator('[data-season=rain]').click();
  await page.waitForSelector('[data-season=rain][aria-pressed=true]');
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('[data-vx=mode0]').click();
  await page.locator('[data-vx=quay]').click();
  await page.locator('[data-season=rain]').click();
  await page.waitForSelector('[data-season=rain][aria-pressed=true]');
  await page.locator('[data-q=ride]').click();
  await page.waitForFunction(()=>Number(document.querySelector('.q-speed b')?.textContent)>15);
  await context.setOffline(false);
  await page.goto(base+'/');
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Install app'}).waitFor();
  await page.waitForFunction(()=>document.querySelector('.gwp-brand-icon')?.naturalWidth===192);
  assert.equal(await page.locator('.list .card').count(),slugs.length);
  for(const slug of slugs){
   await page.goto(base+'/#'+slug);
   await page.waitForFunction(()=>!document.querySelector('main .list')&&document.querySelector('main')?.innerText.trim().length>3);
   if(slug==='velocity-x'){
    await page.locator('#vx .vx-go').tap();
    assert(await page.evaluate(()=>vxSkyline?.naturalWidth>0&&vxForest?.naturalWidth>0));
    await page.locator('#vx .vx-world').waitFor();
    await page.waitForFunction(()=>Number(document.querySelector('#vx .vx-meter span')?.textContent)>5);
   }
   if(slug==='snake'){
    // The snake's entrance plays as the game opens, then the menu's Play starts at once.
    const backBox={x:12,y:10,width:44,height:44};
    await page.locator('#gwp-intro .gwp-back').waitFor();
    assert.deepEqual(await page.locator('#gwp-intro .gwp-back').boundingBox(),backBox);
    await page.locator('#gwp-intro').getByRole('button',{name:'Skip',exact:true}).tap();
    await page.locator('#snake .go').tap();
    assert.equal(await page.locator('#gwp-intro').count(),0);
    await page.locator('#snake .stage').tap();
    await page.locator('#gwp-result .gwr-emblem canvas').waitFor({timeout:6000});
    assert.equal(await page.locator('#gwp-result img').count(),0);
    assert.deepEqual(await page.locator('#gwp-result .gwp-back').boundingBox(),backBox);
    await page.locator('#gwp-result .secondary-result').tap();
    await page.locator('main .list').waitFor();
   }
   if(slug==='chess'){
    const chess=page.locator('#royal');
    const action=name=>chess.locator('[data-action="'+name+'"]:visible').first().tap();
    const move=async squares=>{for(const sq of squares.split(' '))await chess.locator('[data-square="'+sq+'"]').tap()};
    const theme=name=>chess.locator('[data-theme="'+name+'"]:visible').tap();
    await page.locator('#gwp-intro[data-game=chess]').getByRole('button',{name:'Skip'}).tap();
    assert.equal(await chess.locator('[data-theme=mist]').getAttribute('aria-pressed'),'true');
    await theme('midnight');await action('start');
    await page.locator('#royal.midnight').waitFor();
    assert.equal(await chess.locator('[data-square]').count(),64);
    assert.equal(await chess.locator('.rc-board .rc-man').count(),32);
    assert.equal(await page.locator('#royal.smoke').count(),0);
    await move('e2 e4');
    await chess.locator('.rc-log span').nth(1).waitFor();
    const moves=await chess.locator('.rc-log').innerText();
    await action('theme');await theme('smoke');await action('close');
    assert.equal(await chess.locator('.rc-log').innerText(),moves);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.locator('#royal.smoke').waitFor();
    await page.locator('#gwp-intro[data-game=chess]').getByRole('button',{name:'Skip'}).tap();
    await action('resume');
    assert.equal(await chess.locator('.rc-log').innerText(),moves);
    await action('hint');assert.equal(await chess.locator('.hinted').count(),1);
    await action('undo');assert.equal(await chess.locator('.rc-log span').count(),0);
    await action('settings');await theme('mist');
    await chess.locator('dialog [data-action=new]').tap();
    await chess.locator('[data-mode="1"]').tap();await action('start');
    await move('f2 f3 e7 e5 g2 g4 d8 h4');
    // The beaten king tips over before the result opens.
    await chess.locator('.fallen').waitFor();
    await chess.locator('dialog.rc-result[open]').waitFor();
    assert.match(await chess.locator('dialog').innerText(),/Black wins.*Checkmate/is);
    await page.evaluate(()=>Promise.all(['avatars','players','crown','hall'].map(name=>{
     const img=new Image();img.src='./chess-'+name+'.webp';return img.decode();
    })));
    await action('rematch');
    assert.equal(await chess.locator('.rc-board .rc-man').count(),32);
    assert.equal(await page.locator('#royal.smoke').count(),0);
   }
   if(slug==='arrow-escape'){
    await page.locator('#arrows .ae-play').tap();
    await page.locator('#arrows .hint').tap();
    await page.reload({waitUntil:'domcontentloaded'});
    await page.getByRole('button',{name:'Resume',exact:true}).tap();
    assert.equal(await page.locator('#arrows .ae-badge').textContent(),'2');
    assert.equal(await page.locator('#arrows .ae-count span').textContent(),'6 left');
   }
   if(slug==='snakes-and-ladders'){
    await page.waitForFunction(()=>document.querySelector('#climb .jungle')?.naturalWidth>0);
    await page.locator('#climb .play').tap();
    await page.locator('#climb .pad').tap();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('gameweplay.ladders.v1'))?.players[0].at>0);
    await page.locator('#climb .pause').tap();
    await page.reload({waitUntil:'domcontentloaded'});
    await page.locator('#climb .resume').tap();
    assert(await page.evaluate(()=>JSON.parse(localStorage.getItem('gameweplay.ladders.v1')).players[0].at>0));
    assert(await page.locator('#climb .onboard').first().isVisible());
    assert.equal(await page.locator('#climb .player strong, #climb .actions .help').count(),0);
   }
   console.log('Offline game opened: '+slug);
  }
  await page.goto(base+'/brick-breaker/');
  await page.getByRole('button',{name:'Install app'}).waitFor();
  await page.waitForFunction(()=>document.querySelector('.gwp-brand-icon')?.naturalWidth===192);
  await page.locator('a.play').first().click();
  assert.equal(new URL(page.url()).hash,'#brick-breaker');
  // Simulate a new deployment while a player is in an active game.
  await context.setOffline(false);
  await page.waitForFunction(()=>!!window.GameWePlayPWA&&!!navigator.serviceWorker.controller);
  await page.evaluate(()=>{
   window.__gameSessionAlive=true;
   navigator.serviceWorker.addEventListener('controllerchange',()=>window.__releaseChanged=true,{once:true});
  });
  serverRelease='test-release-2';
  const onlineManifestRelease=await page.evaluate(async()=>{
   const response=await fetch('/manifest.webmanifest');
   return response.headers.get('x-test-release');
  });
  assert.equal(onlineManifestRelease,'test-release-2','Manifest metadata must not get stuck in old cache');
  const onlineIconRelease=await page.evaluate(async()=>{
   const response=await fetch('/icons/icon-192.png?v=next');
   return response.headers.get('x-test-release');
  });
  assert.equal(onlineIconRelease,'test-release-2','A new icon revision must not return old cached bytes while online');
  await page.evaluate(()=>{navigator.serviceWorker.getRegistration().then(r=>r.update());});
  await page.waitForFunction(()=>window.__releaseChanged&&window.__gameSessionAlive);
  assert.equal(await page.locator('main .list').count(),0);
  assert.equal(await page.getByRole('button',{name:'Update App'}).count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.testRelease),'test-release-1');
  console.log('New worker activated without reloading the active game');
  // Return through the game's own Back flow. A direct goto can replace the
  // document and lose the in-memory update notification before we assert it.
  await page.evaluate(()=>home());
  await page.locator('main .list').waitFor();
  assert.equal(await page.evaluate(()=>window.__gameSessionAlive),true,'Returning home must keep the current document');
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.testRelease),'test-release-1');
  const update=page.getByRole('button',{name:'Update App'});
  try { await update.waitFor(); } catch (error) {
   console.error('Update card diagnostics:', await page.evaluate(()=>({
    slots:[...document.querySelectorAll('[data-gwp-install]')].map(el=>({hidden:el.hidden,text:el.innerText,html:el.innerHTML})),
    controlled:!!navigator.serviceWorker.controller,release:document.documentElement.dataset.testRelease,
    online:navigator.onLine,hash:location.hash
   })), 'Page errors:',errors);
   throw error;
  }
  await page.evaluate(()=>{localStorage.setItem('miniPlay','{"5":42}')});
  await update.click();
  await page.waitForFunction(()=>document.documentElement.dataset.testRelease==='test-release-2');
  assert.equal(await page.locator('.list .card').count(),slugs.length);
  await page.waitForFunction(()=>!!window.GameWePlayPWA&&!!navigator.serviceWorker.controller);
  // Standalone installs share the update slot and stay on the current screen until tapped.
  await page.evaluate(()=>{
   Object.defineProperty(navigator,'standalone',{value:true});
   window.GameWePlayPWA.mount();
  });
  await page.locator('.gwp-update').getByText('Up to date').waitFor();
  // An automatic check during navigation can overlap the explicit update.
   await page.evaluate(()=>{
    window.__standaloneChanged=false;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{window.__standaloneChanged=true},{once:true});
   });
   serverRelease='test-release-3';
   try {
    for(let attempt=0;attempt<5;attempt++){
     await page.evaluate(async()=>{if(!window.__standaloneChanged)await (await navigator.serviceWorker.getRegistration()).update()});
     try {await page.waitForFunction(async()=>window.__standaloneChanged||!!(await navigator.serviceWorker.getRegistration())?.waiting,undefined,{timeout:4000});break;}
     catch(error){if(attempt===4)throw error;}
    }
    await update.waitFor();
   } catch(error) {
    console.error('Standalone update diagnostics:',await page.evaluate(async()=>{
     const r=await navigator.serviceWorker.getRegistration();
     return {changed:window.__standaloneChanged,release:document.documentElement.dataset.testRelease,
      active:r?.active?.state,installing:r?.installing?.state,waiting:r?.waiting?.state,
      slots:[...document.querySelectorAll('[data-gwp-install]')].map(el=>el.innerText),caches:await caches.keys()};
    }), 'Page errors:',errors);
    throw error;
   }
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.testRelease),'test-release-2');
  assert.equal(await page.locator('[data-gwp-install] button').count(),1);
  await page.evaluate(()=>{
   for(const event of ['touchstart','click','pagehide'])window.addEventListener(event,e=>console.log('Standalone update:',event,e.target?.tagName,document.documentElement.dataset.testRelease,navigator.serviceWorker.controller?.state),true);
  });
  page.on('console',msg=>{if(msg.text().startsWith('Standalone update:'))console.log(msg.text())});
  await update.tap();
  try {
   await page.waitForFunction(()=>document.documentElement.dataset.testRelease==='test-release-3');
  } catch(error) {
   console.error('After tap:',await page.evaluate(()=>({release:document.documentElement.dataset.testRelease,controller:navigator.serviceWorker.controller?.state,slot:document.querySelector('[data-gwp-install]')?.innerText})),errors);
   throw error;
  }
  assert.equal(await page.locator('.list .card').count(),slugs.length);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.miniPlay)[5]),42);
  console.log('Update App installs the complete release in place and preserves scores');
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.testRelease==='test-release-3');
  assert.equal(await page.locator('.list .card').count(),slugs.length);
  console.log('New release is still available offline');
  assert.deepEqual(errors,[]);
  // Simulate manual installation without opening an OS installer.
  await page.addInitScript(()=>{
   window.addEventListener('beforeinstallprompt',e=>{
    if(e.isTrusted){e.preventDefault();e.stopImmediatePropagation()}
   },true);
   Object.defineProperty(navigator,'install',{configurable:true,value:undefined});
   Object.defineProperty(navigator,'share',{value:()=>{throw Error('Install guide must not trigger Web Share')}});
   if(sessionStorage.testUA) Object.defineProperty(navigator,'userAgent',{value:sessionStorage.testUA});
   if(sessionStorage.testUA==='iPad desktop mode'){
    Object.defineProperty(navigator,'platform',{value:'MacIntel'});
    Object.defineProperty(navigator,'maxTouchPoints',{value:5});
   }
  });
  const install=page.getByRole('button',{name:/^Install (app|GameWePlay)$/});
  const hint=page.locator('.gwp-hint');
  const steps=hint.locator('li');
  const help=hint.locator('.gwp-safari summary');
  async function loadAs(ua,path='/ludo/'){
   await page.evaluate(value=>{sessionStorage.testUA=value},ua);
   await page.goto(base+path,{waitUntil:'domcontentloaded'});
  }
  await page.setViewportSize({width:320,height:568});
  const iphone='Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 ';
  for(const id of ['Version/18.6','CriOS/136','FxiOS/138','EdgiOS/135','iPad desktop mode']){
   const ipad=id==='iPad desktop mode';
   await loadAs(ipad?id:iphone+id+' Mobile/15E148 Safari/604.1',ipad?'/ludo/':'/');
   await hint.waitFor();
   assert.deepEqual(await steps.evaluateAll(items=>items.map(li=>li.lastChild.textContent)),['Browser Share','Add to Home Screen','Tap Add']);
   const toggle=hint.locator(':scope > details > summary');
   assert.equal(await toggle.innerText(),ipad?'Install on iPad':'Install on iPhone');
   assert.equal(await install.count(),0);
   assert.equal(await page.getByRole('dialog').count(),0);
   assert.equal(await page.getByRole('button',{name:'Got it'}).count(),0);
   assert(await hint.evaluate(el=>el.scrollWidth<=el.clientWidth && el.offsetHeight<270));
   if(!ipad){
    assert.equal(await page.locator('.list .card').count(),slugs.length);
    const hero=await page.locator('.ax-hero').boundingBox();
    const guide=await hint.boundingBox();
    const daily=await page.locator('.ax-resume').boundingBox();
    assert(guide.y>=hero.y+hero.height-1 && guide.y+guide.height<=daily.y+1,'Install guide follows the banner');
   }
   assert.equal(await hint.getByRole('button',{name:'Share'}).count(),0);
   await toggle.tap();
   assert(!(await steps.first().isVisible()));
   await page.evaluate(()=>window.GameWePlayPWA.mount());
   assert(!(await steps.first().isVisible()));
   await toggle.tap();
   await help.tap();
   assert.match(await hint.innerText(),/Edit Actions/);
   await help.tap();
  }
  await page.evaluate(()=>{
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async link=>{window.copied=link}}});
  });
  await help.tap();
  assert.match(await hint.innerText(),/Edit Actions/);
  await hint.getByRole('button',{name:'Copy link'}).tap();
  assert.equal(await page.evaluate(()=>window.copied),base+'/');
  await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw new Error('denied')}});
  await hint.getByRole('button',{name:'Link copied'}).tap();
  assert.equal(await hint.getByRole('textbox').inputValue(),base+'/');
  await help.tap();
  assert.equal(await hint.getByRole('textbox').count(),0);
  await page.evaluate(()=>{Object.defineProperty(navigator,'standalone',{value:true});window.GameWePlayPWA.mount()});
  assert.equal(await hint.count(),0);
  console.log('iOS guide, collapse, Safari help, copy fallback and installed mode passed');

  const android='Mozilla/5.0 (Android 16) Chrome/143.0 Mobile Safari/537.36';
  for(const [ua,expected] of [
   ['Mozilla/5.0 (Macintosh) Version/18.6 Safari/605.1.15',/Add to Dock/],
   [android,/Install and create shortcut/],
   ['Mozilla/5.0 (Android 16) Firefox/143.0',/Add to Home screen/],
   ['Mozilla/5.0 (Windows NT 10.0) Chrome/143.0 Safari/537.36 Edg/143.0',/More tools/],
   ['Mozilla/5.0 (Windows NT 10.0) Firefox/150.0',/Pin to taskbar/],
   ['Mozilla/5.0 (X11) Chrome/143.0 Safari/537.36',/Address bar/],
   ['Unknown browser',/bookmark/]
  ]){
   await loadAs(ua);
   assert.equal(await page.locator('.gwp-ios').count(),0);
   assert.equal(await install.innerText(),ua.includes('Android')?'Install GameWePlay':'Install app');
   await install.click();
   assert.match(await hint.innerText(),expected,ua);
   assert.equal(await page.getByRole('dialog').count(),0);
   assert(await hint.evaluate(el=>el.scrollWidth<=el.clientWidth));
  }
  console.log('Inline Android and desktop menu instructions passed');

  // A late browser prompt should replace the manual hint and run only on a tap.
  await loadAs(android,'/');
  await install.waitFor();
  assert.equal(await page.locator('.gwp-android button').count(),1);
  assert.equal(await page.locator('.gwp-ios').count(),0);
  const banner=await page.locator('.ax-hero').boundingBox();
  const action=await install.boundingBox();
  assert(action.y>=banner.y+banner.height-1 && action.y+action.height<=(await page.locator('.ax-resume').boundingBox()).y+1);
  await install.tap();
  await hint.waitFor();
  await page.evaluate(()=>{
   const e=new Event('beforeinstallprompt',{cancelable:true});
   e.prompt=()=>{window.calls++};
   e.userChoice=Promise.resolve({outcome:'dismissed'});
   window.calls=0;
   window.dispatchEvent(e);
  });
  await install.waitFor();
  assert.equal(await page.evaluate(()=>window.calls),0);
  await install.tap();
  assert.equal(await page.evaluate(()=>window.calls),1);
  assert.equal(await hint.count(),0);
  assert(await install.isVisible());
  await page.evaluate(()=>{
   Object.defineProperty(navigator,'install',{configurable:true,value:async()=>{throw new DOMException('Dismissed','AbortError')}});
  });
  await install.click();
  assert(await install.isVisible());
  assert.equal(await hint.count(),0);
  await page.evaluate(()=>{
   Object.defineProperty(navigator,'install',{value:async()=>{throw new Error('unavailable')}});
  });
  await install.click();
  await hint.waitFor();
  await page.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
  await hint.waitFor({state:'hidden'});
  await install.waitFor({state:'hidden'});
  await loadAs(android,'/');
  await page.evaluate(()=>{Object.defineProperty(navigator,'install',{value:async()=>({})})});
  await install.click();
  await install.waitFor({state:'hidden'});
  // Chromium can report navigator.onLine=true after a service-worker navigation
  // even with network requests blocked. Exercise the actual offline event as well.
  await page.locator('.gwp-update').waitFor();
  await page.evaluate(()=>{
   Object.defineProperty(navigator,'onLine',{configurable:true,value:false});
   window.dispatchEvent(new Event('offline'));
  });
  await page.locator('.gwp-update').getByText('Offline').waitFor();
  console.log('Native Android prompt, cancellation and installed offline status passed');

  // For now players are sent to the web app, not the APK. Until 1 April 2027 Android visitors are
  // asked to uninstall the downloaded app and install the web app with the install card. Never on
  // other devices (except with ?app-notice, for previewing) or once the web app is installed.
  const notice=page.locator('.gwp-old-app');
  const desktop='Mozilla/5.0 (Windows NT 10.0) Chrome/143.0 Safari/537.36';
  if(Date.now()<Date.UTC(2027,3,1)){
   await page.evaluate(()=>localStorage.removeItem('miniplay.old-app-notice'));
   await loadAs(android,'/');
   await notice.waitFor();
   assert(await notice.evaluate(el=>el.offsetHeight<58));
   await notice.locator('summary').tap();
   const text=await notice.innerText();
   for(const words of [/Switch to the web app/,/MiniPlay/,/Uninstall the old app/,/Tap Install GameWePlay below/])assert.match(text,words);
   assert.equal(await page.locator('a[href*=".apk"], a[href*="releases/download"]').count(),0);
   // Straight above the install card it points to, outside the game grid.
   assert(await notice.evaluate(el=>el.nextElementSibling.matches('[data-gwp-install]')));
   assert(await install.isVisible());
   assert(await notice.evaluate(el=>el.scrollWidth<=el.clientWidth&&el.getBoundingClientRect().right<=innerWidth));
   assert.equal(await page.locator('main').evaluate(m=>m.lastElementChild.className),'list');
   assert.equal(await page.locator('.list .card').count(),slugs.length);
   // Installing the web app hides it, like the install card.
   await page.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
   await notice.waitFor({state:'detached'});
   await install.waitFor({state:'hidden'});
   await loadAs(android,'/snake/');
   await notice.waitFor();
   await notice.locator('summary').tap();
   await notice.getByRole('button',{name:'Done'}).tap();
   await notice.waitFor({state:'detached'});
   await loadAs(android,'/');
   await install.waitFor(); // The install card and the notice are drawn in the same step.
   assert.equal(await notice.count(),0);
   await page.evaluate(()=>localStorage.removeItem('miniplay.old-app-notice'));
  }
  await loadAs(desktop,'/');
  await install.waitFor();
  assert.equal(await notice.count(),0);
  await loadAs(desktop,'/?app-notice');
  await notice.waitFor();
  console.log('Android notice to switch from the downloaded app to the web app passed');
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
})().then(()=>require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'result-screens.test.js')],{stdio:'inherit'})).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
