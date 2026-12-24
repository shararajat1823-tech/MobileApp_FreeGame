// Integration smoke test with independent browser contexts and real Firebase.
// Run only on demand/CI; creates temporary private rooms and closes them.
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
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL})
  for(const slug of ['ludo','snakes-and-ladders']){
   const contexts=await Promise.all([0,1].map(()=>browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})))
   const [host,guest]=await Promise.all(contexts.map(c=>c.newPage()))
   for(const p of [host,guest]){
    p.on('pageerror',e=>console.error('Page:',e.message))
    p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('Browser:',m.text())})
   }
   if(slug==='ludo'){
    // Hold only the host's receipt of a new channel, like a phone in the share sheet.
    await host.route('**/firebase-peer.js',async route=>{
     const response=await route.fetch()
     const body=(await response.text()).replace('async accept(path){','async accept(path){ await window.hostGate;')
     await route.fulfill({response,body})
    })
   }
   await host.goto(base+'#'+slug)
   await host.getByRole('button',{name:'Play with friends'}).click()
   await host.locator('#friends input').first().fill('Test Host')
   const createAt=Date.now()
   await host.getByRole('button',{name:'Create private room'}).click()
   await host.locator('#friends .code').waitFor({timeout:10000})
   console.log('Room creation took',Date.now()-createAt,'ms')
   const code=(await host.locator('#friends .code').innerText()).replace(/\s/g,'')
   assert.match(code,/^[A-Z2-9]{12}$/)
   await guest.goto(base+'#'+slug+'/room/'+code)
   await guest.locator('#friends input').first().fill('Test Guest')
   const joinAt=Date.now()
   await guest.locator('#friends .submit').click()
   try{await guest.locator('#friends .roster').waitFor({timeout:10000})}
   catch(e){
    for(const p of [host,guest])console.log(slug,'lobby status:',await p.locator('#friends .message').allTextContents())
    throw e
   }
   console.log('Guest joined in',Date.now()-joinAt,'ms')
   await host.getByText('Test Guest',{exact:true}).waitFor({timeout:15000})
   if(slug==='ludo'){
    await host.evaluate(()=>{window.hostGate=new Promise(resolve=>{window.resumeHost=resolve})})
    const late=await browser.newPage({reducedMotion:'reduce',serviceWorkers:'block'})
    try{
     await late.goto(base+'#ludo/room/'+code)
     await late.locator('#friends input').first().fill('Late Guest')
     await late.locator('#friends .submit').click()
     await late.getByText(/Room found/).waitFor({timeout:10000})
     await late.getByText(/Still waiting/).waitFor({timeout:11500})
     await host.evaluate(()=>window.resumeHost())
     await late.locator('#friends .roster').waitFor({timeout:9000})
     assert.equal(await host.getByText('Late Guest',{exact:true}).count(),1)
     await late.locator('#friends .return').click()
     await host.getByText('Late Guest',{exact:true}).waitFor({state:'detached',timeout:6000})
     console.log('Ludo joined after delayed host response without resubmitting')
    }finally{await late.close()}
   }
   await host.getByRole('button',{name:'Start game'}).click()
   if(slug==='ludo'){
    await Promise.all([host,guest].map(p=>p.locator('#ludo .board').waitFor({timeout:15000})))
    // Both players miss twice. A third-roll six is generated only by the host.
    await host.evaluate(()=>{Math.random=()=>0})
    for(const p of [host,guest,host,guest,host])await p.locator('#ludo .die:enabled').click()
    assert(await guest.locator('#ludo .die').isDisabled())
    await host.locator('#ludo .pawn.choice').first().waitFor({timeout:15000})
    await guest.getByText('Choosing a pawn…',{exact:true}).waitFor({timeout:15000})
    await host.locator('#ludo .pawn.choice').first().click()
    for(const p of [host,guest])await p.waitForFunction(()=>document.querySelector('#ludo .pawn[aria-label*="at step 0"]'),null,{timeout:15000})
    const positions=p=>p.locator('#ludo .pawn[aria-label*="at step 0"]').first().getAttribute('aria-label')
    assert.equal(await positions(host),await positions(guest))
   }else{
    const die='#climb .pad'
    await host.locator(die+':enabled').waitFor()
    assert(await guest.locator(die).isDisabled())
    await host.evaluate(()=>{Math.random=()=>0})
    await host.locator(die).click()
    await guest.locator(die+':enabled').waitFor()
    assert(await host.locator(die).isDisabled())
    await host.evaluate(()=>{Math.random=()=>.4})
    await guest.locator(die).click()
    await host.locator(die+':enabled').waitFor()
    for(const p of [host,guest]){
     await p.locator('#climb .player.active').filter({hasText:'Test Host'}).waitFor()
     assert.deepEqual(await p.locator('#climb .position').allTextContents(),['1','3'])
    }
   }
   // Close the game explicitly so the private room and channels are removed.
   await host.getByRole('button',{name:'Room details'}).click()
   await host.getByRole('button',{name:'End game for everyone'}).click()
   await host.getByRole('button',{name:'Leave Room',exact:true}).click()
   await guest.getByText('The host closed the room.',{exact:true}).waitFor({timeout:20000})
   // The code is now expired. A failed join must return the filled form promptly.
   await guest.getByRole('button',{name:'All games',exact:true}).click()
   await guest.locator('main .list').waitFor()
   await guest.goto(base+'?retry#'+slug+'/room/'+code)
   await guest.locator('#friends input').first().fill('Test Guest')
   const failedAt=Date.now()
   await guest.locator('#friends .submit').click()
   await guest.getByText(/Couldn’t join in 10 seconds/).waitFor({timeout:12000})
   assert(Date.now()-failedAt>=9900,'Allow recovery during the ten second window')
   assert.equal(await guest.locator('#friends .code-field input').inputValue(),code.match(/.{4}/g).join(' '))
   assert.equal(await guest.locator('#friends input').first().inputValue(),'Test Guest')
   console.log(slug,'Firebase joining, synchronized moves and bounded retries passed.')
   await Promise.all(contexts.map(c=>c.close()))
  }
 }finally{await browser?.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
