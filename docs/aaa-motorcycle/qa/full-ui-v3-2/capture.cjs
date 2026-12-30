// Uncut DevTools screencast with the compositor's presentation timestamps.
// Usage: node capture.cjs NEW_OUTPUT STAGED_TEST_DIR (or --public).
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const [,,output,site]=process.argv
const live=site==='--public',dir=path.resolve(site)
const origin=live?'https://gameweplay.com':'http://127.0.0.1:18144'
const info={started:new Date().toISOString(),frames:[],errors:[],events:[]}
fs.mkdirSync(output)
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 info.browser=browser.version()
 try{
  const p=await browser.newPage({viewport:{width:430,height:932},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'})
  p.on('pageerror',e=>info.errors.push(e.message))
  await p.route('**/*',r=>{
   const u=new URL(r.request().url())
   if(u.origin!==origin||r.request().method()!=='GET'||!u.pathname.startsWith('/test/'))return r.abort()
   if(live)return r.continue()
   const f=path.resolve(dir,u.pathname.slice(6)||'index.html')
   return f.startsWith(dir+path.sep)&&fs.statSync(f,{throwIfNoEntry:false})?.isFile()?r.fulfill({path:f}):r.abort()
  })
  const page=await p.goto(origin+'/test/#velocity-x',{waitUntil:'domcontentloaded'})
  info.index=require('node:crypto').createHash('sha256').update(await page.body()).digest('hex')
  const tap=cmd=>p.locator('[data-vx="'+cmd+'"]').tap()
  await tap('mode0');await tap('map9')
  await p.locator('.vx-select').waitFor()
  await p.waitForTimeout(350)
  const client=await p.context().newCDPSession(p)
  client.on('Page.screencastFrame',f=>{
   const index=info.frames.length
   const name=String(index).padStart(5,'0')+'.jpg'
   fs.writeFileSync(path.join(output,name),Buffer.from(f.data,'base64'))
   info.frames.push({name,t:f.metadata.timestamp})
   client.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})
  })
  const mark=async phase=>info.events.push({phase,t:await p.evaluate(()=>Date.now()/1000)})
  await client.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:860,maxHeight:1864,everyNthFrame:1})
  await mark('preview')
  await p.waitForTimeout(2400)
  await tap('go')
  await mark('grid')
  await p.waitForFunction(()=>Number(document.querySelector('.vx-meter span')?.textContent)>12)
  await mark('moving')
  await p.waitForTimeout(3800)
  await p.locator('button[aria-label=Pause]').tap()
  await mark('pause')
  await p.waitForTimeout(1450)
  await tap('go')
  await mark('resume')
  await p.waitForTimeout(1500)
  await client.send('Page.stopScreencast')
  assert.deepEqual(info.errors,[])
  const f=info.frames
  assert(f.length>30)
  f.sort((a,b)=>a.t-b.t)
  console.log(info.index,info.events, f.length,'frames', f.at(-1).t-f[0].t,'s')
 }finally{
  fs.writeFileSync(path.join(output,'capture.json'),JSON.stringify(info,null,1)+'\n')
  await browser.close()
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
