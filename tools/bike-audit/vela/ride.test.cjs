// Run with node tools/bike-audit/vela/ride.test.cjs <staged site> or --test <deployed SHA>.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const assert=require('node:assert/strict'),{createHash}=require('node:crypto')
const {chromium}=require('playwright')
const web=path.resolve(__dirname,'../../../web'),remote=process.argv[2]==='--test'
const dir=process.env.MOTO_INSPECTION_DIR
const hash=b=>createHash('sha256').update(b).digest('hex')
// Match the LF bytes published from Git even in a Windows checkout.
const pack=Buffer.from(fs.readFileSync(path.join(web,'vx-vela.js'),'utf8').replace(/\r\n/g,'\n'))
assert.equal(hash(pack),'3dd5ddbf056507eb2d9a4c00c373431eabcea90cfcbbf0d4c1b20a3f67839f52')
const revision=hash(pack).slice(0,12)
assert(pack.length<2954756)
assert(fs.readFileSync(path.join(web,'index.html'),'utf8').includes("'vx-vela':'"+revision+"'"))
const glb=require('node:zlib').gunzipSync(Buffer.from(JSON.parse(pack.toString().split('.vela=')[1]),'base64'))
assert.equal(glb.readUInt32LE(8),glb.length)
const end=20+glb.readUInt32LE(12),model=JSON.parse(glb.subarray(20,end)),bin=glb.subarray(end+8)
let triangles=0
for(const mesh of model.meshes){
 const prim=mesh.primitives[0],pos=model.accessors[prim.attributes.POSITION],indices=model.accessors[prim.indices]
 const p=model.bufferViews[pos.bufferView],i=model.bufferViews[indices.bufferView]
 for(let k=0;k<pos.count*3;k++)assert(Number.isFinite(bin.readFloatLE(p.byteOffset+4*k)))
 for(let k=0;k<indices.count;k++)assert(bin.readUInt16LE(i.byteOffset+2*k)<pos.count)
 if(/^(Front|Rear)_Grip$/.test(mesh.name))assert(Math.abs(pos.min[1])<.0005)
 triangles+=indices.count/3
}
assert.equal(model.scenes[model.scene].name,'Vela_Lance')
assert.equal(model.meshes.length,30)
assert.equal(triangles,94230)
console.log('Vela',revision,triangles,pack.length)
function serve(root){
 const mime={'.js':'text/javascript','.html':'text/html','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json','.css':'text/css','.woff2':'font/woff2','.wav':'audio/wav'}
 return http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''))
  if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
  fs.readFile(file,(err,data)=>{
   if(err)return res.writeHead(404).end()
   res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(data)
  })
 })
}
async function check(browser,base){
 const errors=[]
 const open=async(control=false)=>{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,serviceWorkers:control?'allow':'block'})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(/Shader Error|GL_INVALID|program not valid/i.test(m.text()))errors.push(m.text())})
  await page.context().route(/google(tagmanager|analytics)|doubleclick/,r=>r.abort())
  return page
 }
 const snap=async(page,tag)=>{
  if(dir){fs.mkdirSync(dir,{recursive:true});await page.screenshot({path:path.join(dir,tag+'.png')})}
 }
 const game=base+'test/',ready=p=>p.locator('.vx-go').waitFor({timeout:45000})
 if(!remote){
  // Control traffic isolated to the staged copy. Never test failure injection on live.
  const plain=await open()
  let loaded=false
  plain.on('request',r=>{if(r.url().includes('vx-vela.js'))loaded=true})
  await plain.goto(base+'#velocity-x');await ready(plain)
  assert(!loaded)
  assert.equal(await plain.evaluate(()=>!!vxFleet.bike.userData.vela),false)
  await plain.close()
  const fallback=await open()
  let aborted=false
  await fallback.route('**/vx-vela.js*',r=>{aborted=true;return r.abort()})
  await fallback.goto(game+'#velocity-x');await ready(fallback)
  assert(aborted)
  assert(await fallback.evaluate(()=>!vxFleet.bike.userData.vela&&!!vxFleet.bike.getObjectByName('Body_Paint')))
  await fallback.close()
  console.log('Standard and missing pack fallback passed')
 }
 const p=await open(true)
 let loaded=false
 p.on('request',r=>{if(r.url().includes('vx-vela.js'))loaded=true})
 await p.goto(game,{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
 const sw=await p.evaluate(()=>fetch('./sw.js',{cache:'no-store'}).then(r=>r.text()))
 const release=sw.match(/const RELEASE = '([^']+)'/)[1]
 console.log('Release',release)
 assert(release.startsWith('test-'+(remote?process.argv[3]:'')))
 await p.goto(game+'#2048')
 await p.waitForFunction(()=>document.querySelector('#gwp-test-badge')!==null)
 assert(!loaded)
 await p.goto(game+'#velocity-x');await ready(p)
 assert(await p.evaluate(()=>vxFleet.bike.userData.vela&&!vxFleet.grid.userData.vela))
 const cached=await p.evaluate(async name=>{
  const file=await caches.match(name)
  return file&&Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer()))).map(i=>i.toString(16).padStart(2,'0')).join('')
 },'./vx-vela.js?v='+revision)
 assert.equal(cached,hash(pack))
 await snap(p,'race-menu')
 await p.locator('.vx-go').tap()
 await p.waitForFunction(()=>Number(document.querySelector('.vx-meter span')?.textContent)>12)
 await snap(p,'race')
 // The live timer has proportional digits. Verify a stable touch target across
 // frames instead of depending on identical fractional bounding-box edges.
 const switcher=p.locator('[aria-label="Switch camera"]')
 assert.equal(await switcher.count(),1)
 const target=await switcher.evaluate(async button=>{
  const rows=[]
  for(let i=0;i<12;i++){
   await new Promise(requestAnimationFrame)
   const {left,right,top,bottom}=button.getBoundingClientRect()
   rows.push({left,right,top,bottom})
  }
  const x=Math.round((rows[0].left+rows[0].right)/2),y=Math.round((rows[0].top+rows[0].bottom)/2)
  for(const box of rows){
   if(x-box.left<20||box.right-x<20||y-box.top<20||box.bottom-y<20)throw Error('Camera tap region moved')
  }
  return {x,y,drift:Math.max(...rows.map(r=>r.left))-Math.min(...rows.map(r=>r.left))}
 })
 console.log('Camera target',target)
 for(const view of [1,2]){
  assert(await switcher.isVisible()&&await switcher.isEnabled())
  assert(await switcher.evaluate((button,{x,y})=>button.contains(document.elementFromPoint(x,y)),target))
  await p.touchscreen.tap(target.x,target.y)
  await p.waitForFunction(expected=>JSON.parse(localStorage.getItem('gameweplay.velocity.v1'))?.settings?.view===expected,view)
 }
 await p.waitForSelector('.vx-hud.vx-cockpit',{state:'attached'})
 await p.keyboard.down('Space')
 await p.waitForFunction(()=>document.querySelector('.vx-meter span')?.textContent==='0')
 await p.keyboard.up('Space')
 await snap(p,'brake')
 await p.context().setOffline(true)
 await p.reload({waitUntil:'domcontentloaded'});await ready(p)
 assert(await p.evaluate(()=>vxFleet.bike.userData.vela))
 await p.close()
 console.log('Release, lazy asset, hash, moving race, brake and offline reload passed')
 const q=await open()
 await q.setViewportSize({width:390,height:844})
 const requests=[]
 q.on('request',r=>requests.push(r.url()))
 await q.goto(game+'?quay=1#velocity-x',{waitUntil:'domcontentloaded'})
 await q.locator('[data-q=ride]').waitFor({timeout:45000})
 assert(requests.some(s=>s.includes('vx-vela.js?v='+revision)))
 assert(!requests.some(s=>s.includes('vx-quay-frame.js')||s.includes('vx-quay-drive.js')))
 await snap(q,'quay')
 await q.locator('[data-q=rider]').tap()
 await q.locator('[data-q=ride]').tap()
 await q.waitForFunction(()=>Number(document.querySelector('.q-speed b')?.textContent)>10)
 await snap(q,'quay-ride')
 await q.close()
 assert.deepEqual(errors,[])
 console.log('Portrait Quay, rider, acceleration and shaders passed')
}
;(async()=>{
 const server=remote?null:serve(path.resolve(process.argv[2]))
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL})
 try{
  if(server)await new Promise(r=>server.listen(0,'127.0.0.1',r))
  await check(browser,remote?'https://gameweplay.com/':'http://127.0.0.1:'+server.address().port+'/')
 }finally{await browser.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
