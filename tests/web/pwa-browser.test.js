// Browser smoke checks (requires Playwright + Chromium).
// Run: npm install --no-save --package-lock=false playwright && npx playwright install chromium
//      node tests/web/pwa-browser.test.js
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const root=path.join(__dirname,'../../web');
const mime={'.html':'text/html','.png':'image/png','.wav':'audio/wav','.js':'text/javascript',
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
const slugs=['ludo','snake','2048','memory-match','brick-breaker','tic-tac-toe','minesweeper','reaction-test','number-puzzle','tap-challenge','snakes-and-ladders'];
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await context.route('https://www.googletagmanager.com/**',r=>r.abort());
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base);
  await page.getByRole('button',{name:'Install app'}).waitFor();
  await page.waitForFunction(()=>document.querySelector('.gwp-brand-icon')?.naturalWidth===192
   &&document.querySelector('.gwp-install img')?.naturalWidth===192);
  assert.equal(await page.locator('link[rel="icon"]').getAttribute('href'),'./icons/favicon.png?v=2');
  const cdp=await context.newCDPSession(page);
  await page.evaluate(()=>navigator.serviceWorker.ready);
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
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Install app'}).waitFor();
  await page.waitForFunction(()=>document.querySelector('.gwp-brand-icon')?.naturalWidth===192);
  assert.equal(await page.locator('.list .card').count(),slugs.length);
  for(const slug of slugs){
   await page.goto(base+'/#'+slug);
   await page.waitForFunction(()=>!document.querySelector('main .list')&&document.querySelector('main')?.innerText.trim().length>3);
   if(slug==='snakes-and-ladders'){
    await page.waitForFunction(()=>document.querySelector('#climb .jungle')?.naturalWidth>0);
    await page.locator('#climb .play').tap();
    await page.locator('#climb .pad').tap();
    await page.waitForFunction(()=>document.querySelector('#climb .player strong')?.textContent!=='0');
    await page.locator('#climb .pause').tap();
    await page.reload({waitUntil:'domcontentloaded'});
    await page.locator('#climb .resume').tap();
    assert(Number(await page.locator('#climb .player strong').first().textContent())>0);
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
  assert.equal(await page.getByRole('button',{name:'Update now'}).count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.testRelease),'test-release-1');
  console.log('New worker activated without reloading the active game');
  // Return to hub; refresh safely using the update action.
  await page.goto(base+'/#');
  await page.getByRole('button',{name:'Update now'}).waitFor();
  await page.getByRole('button',{name:'Update now'}).click();
  await page.waitForFunction(()=>document.documentElement.dataset.testRelease==='test-release-2');
  assert.equal(await page.locator('.list .card').count(),slugs.length);
  await page.waitForFunction(()=>!!window.GameWePlayPWA&&!!navigator.serviceWorker.controller);
  // An idle foreground home can automatically refresh, without a user action.
  serverRelease='test-release-3';
  await page.evaluate(()=>{navigator.serviceWorker.getRegistration().then(r=>r.update());});
  await page.waitForFunction(()=>document.documentElement.dataset.testRelease==='test-release-3');
  assert.equal(await page.locator('.list .card').count(),slugs.length);
  console.log('Idle hub refreshed automatically to the completed release');
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.testRelease==='test-release-3');
  assert.equal(await page.locator('.list .card').count(),slugs.length);
  console.log('New release is still available offline');
  assert.deepEqual(errors,[]);
  const ios=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
    userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1'});
  await ios.addInitScript(()=>window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();e.stopImmediatePropagation()},true));
  await ios.route('https://www.googletagmanager.com/**',r=>r.abort());
  const ip=await ios.newPage();await ip.goto(base);
  await ip.getByRole('button',{name:'Install app'}).click();
  await ip.getByRole('dialog').waitFor();
  assert.match(await ip.getByRole('dialog').innerText(),/Add to Home Screen/);
  await ip.getByRole('button',{name:'Got it'}).click();
  await ip.getByRole('dialog').waitFor({state:'hidden'});
  await ip.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
  await ip.getByRole('button',{name:'Install app'}).waitFor({state:'hidden'});
  console.log('iOS fallback instructions and installed-state hiding passed (simulated user agent)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
