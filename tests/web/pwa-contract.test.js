// Run with: node --test tests/web/pwa-contract.test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {test} = require('node:test');
const root = path.join(__dirname,'../../web');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const slugs=['2048','arrow-escape','brick-breaker','ludo','memory-match','minesweeper','number-puzzle',
 'reaction-test','snake','snakes-and-ladders','tap-challenge','tic-tac-toe'];
test('manifest has a stable ID, standalone launch, correct PNG sizes and maskable icon',()=>{
 const m=JSON.parse(read('manifest.webmanifest'));
 assert.equal(m.id,'./'); assert.equal(m.start_url,'./'); assert.equal(m.scope,'./');
 assert.equal(m.display,'standalone'); assert.equal(m.name,'GameWePlay');
 for(const icon of m.icons){
   const png=fs.readFileSync(path.join(root,new URL(icon.src,'https://gameweplay.example/').pathname.slice(1)));
   assert.equal(png.subarray(1,4).toString(),'PNG');
   const [w,h]=icon.sizes.split('x').map(Number);
   assert.equal(png.readUInt32BE(16),w); assert.equal(png.readUInt32BE(20),h);
 }
 assert(m.icons.some(i=>i.sizes==='192x192'&&i.purpose==='any'));
 assert(m.icons.some(i=>i.sizes==='512x512'&&i.purpose==='any'));
 assert(m.icons.some(i=>i.purpose==='maskable'));
 const apple=fs.readFileSync(path.join(root,'icons/apple-touch-icon.png'));
 assert.equal(apple.readUInt32BE(16),180);assert.equal(apple.readUInt32BE(20),180);
 const favicon=fs.readFileSync(path.join(root,'icons/favicon.png'));
 assert.equal(favicon.readUInt32BE(16),64);assert.equal(favicon.readUInt32BE(20),64);
 assert(m.icons.every(i=>i.src.endsWith('?v=2')), 'Versioned icon URLs refresh previously installed app metadata');
});
test('install affordance is present on the home hub and all game landing pages',()=>{
 const html=read('index.html');
 assert(html.includes("if (/^https?:$/.test(location.protocol) && !window.MiniPlayApp)"));
 assert(html.includes('window.GameWePlayPWA?.mount()'));
 for(const file of ['index.html',...slugs.map(s=>s+'/index.html')]){
   const s=read(file);
   assert(s.includes('manifest.webmanifest'),file); assert(s.includes('data-gwp-install hidden'),file);
   assert(s.includes('pwa.js'),file); assert(s.includes('apple-touch-icon.png?v=2'),file);
   assert(s.includes('favicon.png?v=2'),file); assert(s.includes('gwp-brand-icon'),file);
 }
});
function worker(failInstall = false){
 const handlers={},added=[],deleted=[],actions=[],network=[];
 let offline=false;
 const url='https://gameweplay.example/';
 const self={
  registration:{scope:url},clients:{claim:async()=>actions.push('claim')},
  skipWaiting:async()=>actions.push('skipWaiting'),
  addEventListener:(type,fn)=>handlers[type]=fn
 };
 const caches={
  open:async name=>({
    addAll:async reqs=>{
      if(failInstall)throw Error('Incomplete release');
      added.push(...reqs.map(r=>r.url));actions.push('precache');
    },
    match:async key=>key
  }),
  keys:async()=>['gameweplay-pwa:/:old','gameweplay-pwa:/:__GAMEWEPLAY_RELEASE__','unrelated'],
  delete:async name=>deleted.push(name)
 };
 vm.runInNewContext(read('sw.js'),{self,caches,URL,Request,Response,AbortController,setTimeout,clearTimeout,fetch:async(req,opts)=>{
  network.push({url:req.url,opts});
  if(offline)throw Error('Offline');
  return {ok:true,url:req.url};
 }});
 return {handlers,added,deleted,actions,network,caches,url,setOffline:()=>{offline=true}};
}
test('service worker precaches all game landing pages and public assets, then removes only its old caches',async()=>{
 const {handlers,added,deleted,actions,url}=worker();
 let promise;handlers.install({waitUntil:p=>promise=p});await promise;
 assert(added.includes(url));assert(added.includes(url+'ninja.webp'));assert(added.includes(url+'snakes-and-ladders.webp'));assert(added.includes(url+'ludo-dice.wav'));assert(added.includes(url+'icons/favicon.png?v=2'));
 assert.deepEqual(actions,['precache','skipWaiting']);
 for(const s of slugs)assert(added.includes(url+s+'/'),s);
 for(const entry of added){
   const p=new URL(entry).pathname;
   const file=path.join(root,p.endsWith('/')?p.slice(1)+'index.html':p.slice(1));
   assert(fs.existsSync(file),file);
 }
 handlers.activate({waitUntil:p=>promise=p});await promise;
 assert.deepEqual(deleted,['gameweplay-pwa:/:old']);
 assert.deepEqual(actions,['precache','skipWaiting','claim']);
});
test('every picture, font and sound the page loads works offline and is bundled in the app',()=>{
 const sw=read('sw.js'),gradle=fs.readFileSync(path.join(root,'../app/build.gradle.kts'),'utf8');
 const page=['index.html','arcade.js','arcade.css'].map(read).join('\n').replaceAll("'./ludo-win-'+color+'.webp'","'./ludo-win-0.webp' './ludo-win-1.webp' './ludo-win-2.webp' './ludo-win-3.webp'");
 const used=new Set([...page.matchAll(/\.\/([\w-]+\.(?:webp|png|wav|woff2))/g)].map(m=>m[1]));
 assert(used.size>=11&&used.has('ludo-win-3.webp'));
 for(const file of used){
  assert(fs.existsSync(path.join(root,file)),file+' exists');
  assert(sw.includes("'"+file+"'"),file+' is cached for offline play');
  assert(gradle.includes('web/'+file+'"'),file+' is in the app');
 }
});
test('worker handles known public GET paths, never POST, analytics, unknown or range requests',async()=>{
 const {handlers,url}=worker();
 function fetchEvent(path,opts){
  let result;handlers.fetch({request:new Request(new URL(path,url),opts),respondWith:p=>result=p});return result;
 }
 assert.equal(await fetchEvent('/?utm_source=test'),url);
 assert.equal(await fetchEvent('/brick-breaker/index.html'),url+'brick-breaker/');
 assert.equal(await fetchEvent('/pwa.css'),url+'pwa.css');
 assert.equal(await fetchEvent('/icons/icon-192.png?v=2'),url+'icons/icon-192.png?v=2');
 assert.equal(fetchEvent('https://www.googletagmanager.com/gtag/js'),undefined);
 assert.equal(fetchEvent('/private'),undefined);
 assert.equal(fetchEvent('/',{method:'POST'}),undefined);
 assert.equal(fetchEvent('/ludo-dice.wav',{headers:{Range:'bytes=0-99'}}),undefined);
});

test('unavailable or stalled cache falls back to network and failed launches offer Retry',async()=>{
 const {handlers,url,caches,network,setOffline}=worker();
 function navigate(){
  let result;
  const request={url,method:'GET',headers:new Headers(),mode:'navigate'};
  handlers.fetch({request,respondWith:p=>result=p});
  return result;
 }
 for(const open of [
  async()=>{throw Error('storage unavailable')},
  async()=>({match:async()=>{throw Error('read failed')}}),
  ()=>new Promise(()=>{})
 ]){
  caches.open=open;
  assert.equal((await navigate()).url,url);
 }
 assert.equal(network.length,3);
 caches.open=async()=>({match:async()=>undefined});
 setOffline();
 const retry=await navigate();
 assert.equal(retry.status,503);
 assert.match(await retry.text(),/location.reload\(\).*Retry/);
});
test('an incomplete release cannot activate over an existing working version',async()=>{
 const {handlers,actions}=worker(true);
 let promise;handlers.install({waitUntil:p=>promise=p});
 await assert.rejects(promise,/Incomplete release/);
 assert.equal(actions.includes('skipWaiting'),false);
});
test('manifest and new icon revisions use live metadata online and the complete release offline',async()=>{
 const {handlers,url,network,setOffline}=worker();
 function fetchEvent(path){
  let result;handlers.fetch({request:new Request(new URL(path,url)),respondWith:p=>result=p});return result;
 }
 assert.equal((await fetchEvent('/manifest.webmanifest')).url,url+'manifest.webmanifest');
 assert.equal((await fetchEvent('/icons/icon-192.png?v=3')).url,url+'icons/icon-192.png?v=3');
 assert.deepEqual(network.map(x=>x.opts.cache),['no-cache','no-cache']);
 assert.equal(await fetchEvent('/icons/icon-192.png?v=2'),url+'icons/icon-192.png?v=2');
 setOffline();
 assert.equal(await fetchEvent('/manifest.webmanifest'),url+'manifest.webmanifest');
 assert.equal(await fetchEvent('/icons/icon-192.png?v=3'),url+'icons/icon-192.png?v=2');
});
