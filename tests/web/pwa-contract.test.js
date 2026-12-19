// Run with: node --test tests/web/pwa-contract.test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {test} = require('node:test');
const root = path.join(__dirname,'../../web');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const slugs=['2048','brick-breaker','ludo','memory-match','minesweeper','number-puzzle',
 'reaction-test','snake','tap-challenge','tic-tac-toe'];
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
test('install affordance is present on the home hub and all ten game landing pages',()=>{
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
function worker(){
 const handlers={},added=[],deleted=[];
 const url='https://gameweplay.example/';
 const self={
  registration:{scope:url},clients:{claim:async()=>{}},
  addEventListener:(type,fn)=>handlers[type]=fn
 };
 const caches={
  open:async name=>({
    addAll:async reqs=>added.push(...reqs.map(r=>r.url)),
    match:async key=>key
  }),
  keys:async()=>['gameweplay-pwa:/:old','gameweplay-pwa:/:__GAMEWEPLAY_RELEASE__','unrelated'],
  delete:async name=>deleted.push(name)
 };
 vm.runInNewContext(read('sw.js'),{self,caches,URL,Request,fetch:async req=>req});
 return {handlers,added,deleted,url};
}
test('service worker precaches all game landing pages and public assets, then removes only its old caches',async()=>{
 const {handlers,added,deleted,url}=worker();
 let promise;handlers.install({waitUntil:p=>promise=p});await promise;
 assert(added.includes(url));assert(added.includes(url+'ninja.png'));assert(added.includes(url+'ludo-dice.wav'));assert(added.includes(url+'icons/favicon.png'));
 for(const s of slugs)assert(added.includes(url+s+'/'),s);
 for(const entry of added){
   const p=new URL(entry).pathname;
   const file=path.join(root,p.endsWith('/')?p.slice(1)+'index.html':p.slice(1));
   assert(fs.existsSync(file),file);
 }
 handlers.activate({waitUntil:p=>promise=p});await promise;
 assert.deepEqual(deleted,['gameweplay-pwa:/:old']);
});
test('worker handles known public GET paths, never POST, analytics, unknown or range requests',async()=>{
 const {handlers,url}=worker();
 function fetchEvent(path,opts){
  let result;handlers.fetch({request:new Request(new URL(path,url),opts),respondWith:p=>result=p});return result;
 }
 assert.equal(await fetchEvent('/?utm_source=test'),url);
 assert.equal(await fetchEvent('/brick-breaker/index.html'),url+'brick-breaker/');
 assert.equal(await fetchEvent('/pwa.css'),url+'pwa.css');
 assert.equal(await fetchEvent('/icons/icon-192.png?v=2'),url+'icons/icon-192.png');
 assert.equal(fetchEvent('https://www.googletagmanager.com/gtag/js'),undefined);
 assert.equal(fetchEvent('/private'),undefined);
 assert.equal(fetchEvent('/',{method:'POST'}),undefined);
 assert.equal(fetchEvent('/ludo-dice.wav',{headers:{Range:'bytes=0-99'}}),undefined);
});
