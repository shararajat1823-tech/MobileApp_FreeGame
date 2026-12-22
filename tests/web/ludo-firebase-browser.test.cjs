// Integration smoke test with independent browser contexts and real Firebase.
// Run only on demand/CI; creates one temporary private room and closes it.
const {chromium}=require('playwright')
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../../web'),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.wav':'audio/wav','.webp':'image/webp'}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),file=path.resolve(root,url.pathname.replace(/^\/+/, '')+(url.pathname.endsWith('/')?'index.html':''))
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
 fs.readFile(file,(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'}).end(data))
})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+server.address().port+'/'
 let browser
 try{
  browser=await chromium.launch()
  const contexts=await Promise.all([0,1].map(()=>browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})))
  const [host,guest]=await Promise.all(contexts.map(c=>c.newPage()))
  for(const p of [host,guest]){
   p.on('pageerror',e=>console.error('Page:',e.message))
   p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('Browser:',m.text())})
  }
  await host.goto(base+'#ludo')
  await host.getByRole('button',{name:'Play with friends'}).click()
  await host.locator('#friends input').first().fill('Test Host')
  await host.getByRole('button',{name:'Create private room'}).click()
  await host.locator('#friends .code').waitFor({timeout:45000})
  const code=(await host.locator('#friends .code').innerText()).replace(/\s/g,'')
  assert.match(code,/^[A-Z2-9]{12}$/)
  await guest.goto(base+'#ludo/room/'+code)
  await guest.locator('#friends input').first().fill('Test Guest')
  await guest.getByRole('button',{name:'Join room',exact:true}).last().click()
  await guest.locator('#friends .roster').waitFor({timeout:45000})
  await host.getByText('Test Guest',{exact:true}).waitFor({timeout:15000})
  await host.getByRole('button',{name:'Start game'}).click()
  await Promise.all([host,guest].map(p=>p.locator('#ludo .board').waitFor({timeout:15000})))
  await host.evaluate(()=>{Math.random=()=>.999})
  await host.locator('#ludo .die').click()
  await host.locator('#ludo .pawn.choice').first().waitFor({timeout:15000})
  await guest.getByText('Choosing a pawn…',{exact:true}).waitFor({timeout:15000})
  await host.locator('#ludo .pawn.choice').first().click()
  for(const p of [host,guest])await p.waitForFunction(()=>document.querySelector('#ludo .pawn[aria-label*="at step 0"]'),null,{timeout:15000})
  const positions=p=>p.locator('#ludo .pawn[aria-label*="at step 0"]').first().getAttribute('aria-label')
  assert.equal(await positions(host),await positions(guest))
  // Close the game explicitly so the private room and channels are removed.
  await host.getByRole('button',{name:'Room details'}).click()
  await host.getByRole('button',{name:'End game for everyone'}).click()
  await host.getByRole('button',{name:'Leave Room',exact:true}).click()
  await guest.getByText('The host closed the room.',{exact:true}).waitFor({timeout:20000})
  console.log('Firebase real browser Ludo room, guest joining, dice and pawn synchronization passed.')
 }finally{await browser?.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
