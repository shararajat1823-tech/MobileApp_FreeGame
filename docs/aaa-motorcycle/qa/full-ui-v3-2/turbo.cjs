// node turbo.cjs NEW_OUTPUT STAGED_TEST_DIR|--public [--before] [--movie]
// Isolated TEST context. Speed samples come from the displayed race clock and speedometer.
'use strict'
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const [,,out,site,...flags]=process.argv
const live=site==='--public',before=flags.includes('--before'),movie=flags.includes('--movie')
const root=path.resolve(site),origin=live?'https://gameweplay.com':'http://127.0.0.1:18144'
const sha=data=>require('node:crypto').createHash('sha256').update(data).digest('hex')
const info={started:new Date().toISOString(),entry:origin+'/test/#velocity-x',before,checks:[],errors:[],files:{},events:[]}
const frames=[]
fs.mkdirSync(out)
const write=(name,obj)=>fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(obj,null,1)+'\n')
function check(name,value){
 info.checks.push({name,pass:!!value})
 if(!value)console.error('FAIL',name)
}
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 info.browser=browser.version()
 try{
  const p=await browser.newPage({viewport:{width:430,height:932},deviceScaleFactor:2,hasTouch:true,isMobile:true,serviceWorkers:'block'})
  const button=key=>p.locator('[data-vx="'+key+'"]'),tap=key=>button(key).tap()
  const turn=button('autoTurn'),gas=button('auto'),boost=p.locator('[data-key=boost]')
  const shot=async name=>{info.files[name+'.png']=sha(await p.screenshot({path:path.join(out,name+'.png')}))}
  const pause=()=>p.locator('button[aria-label=Pause]').tap()
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>info.errors.push(e.message))
  p.on('console',m=>{if(/Shader Error|GL_INVALID|program not valid|TypeError:|ReferenceError:/i.test(m.text()))info.errors.push(m.text())})
  await p.route('**/*',r=>{
   const u=new URL(r.request().url())
   if(u.origin!==origin||!u.pathname.startsWith('/test/')||r.request().method()!=='GET')return r.abort()
   if(live)return r.continue()
   const f=path.resolve(root,u.pathname.slice(6)||'index.html')
   return f.startsWith(root+path.sep)&&fs.statSync(f,{throwIfNoEntry:false})?.isFile()?r.fulfill({path:f}):r.abort()
  })
  const ready=async res=>{
   const hash=sha(await res.body())
   if(info.index)assert.equal(hash,info.index)
   info.index=hash
   await p.locator('.vx-boot').waitFor({state:'detached'})
   await p.locator('.vx-pit .vx-machine').waitFor()
   assert.equal(await p.evaluate(()=>window.GAMEWEPLAY_ENV),'test')
   await tap('tools')
  }
  const load={waitUntil:'domcontentloaded'}
  await ready(await p.goto(info.entry,load))
  await tap('settings')
  const setting=async (b,expected)=>(await b.textContent()).replace(/\s+/g,'').toLowerCase()===expected
  await p.waitForTimeout(400)
  await shot('default')
  if(before)check('Baseline has no auto turn control',await turn.count()===0)
  else{
   check('Auto turn off by default',await setting(turn,'autoturnoff'))
   await turn.tap()
   check('Auto turn on independently',await setting(turn,'autoturnon')&&await setting(gas,'throttleauto'))
   await gas.tap()
   check('Throttle independent',await setting(turn,'autoturnon')&&await setting(gas,'throttlemanual'))
   await gas.tap()
   await ready(await p.reload(load))
   await tap('settings')
   check('Saved after reload',await setting(turn,'autoturnon')&&await setting(gas,'throttleauto'))
  }
  check('Chase camera',await setting(button('camera'),'camerachase'))
  await tap('back')
  await tap('tools')
  await tap('mode2')
  await tap('map9')
  check('Time trial on Midnight',/midnight circuit/i.test(await p.locator('.vx-tour').innerText()))
  const client=await p.context().newCDPSession(p)
  const touch=async key=>{
   const points=[]
   if(key){
    const {x,y,width,height}=await p.locator('[data-key='+key+']').boundingBox()
    points.push({x:x+width/2,y:y+height/2,id:1})
   }
   await client.send('Input.dispatchTouchEvent',{type:key?'touchStart':'touchEnd',touchPoints:points})
  }
  const mark=async phase=>{
   const sample=await p.evaluate(()=>window.turboProbe.read())
   info.events.push({phase,...sample})
   return sample
  }
  const pressed=async b=>b.getAttribute('aria-pressed')
  await p.evaluate(()=>{
   const read=()=>{
    const clock=document.querySelector('.vx-bar b').textContent.match(/(\d+):(\d+\.\d+)/)
    const {live,stage}=document.querySelector('[data-key=boost]').dataset
    return {t:(performance.timeOrigin+performance.now())/1000,ms:clock?Math.round((+clock[1]*60+ +clock[2])*1000):0,
     speed:Number(document.querySelector('.vx-meter span').textContent),live:live==='true',stage}
   }
   window.turboProbe={read,rows:[]}
   function record(){
    const probe=window.turboProbe
    if(probe.sampling)probe.rows.push(read())
    requestAnimationFrame(record)
   }
   requestAnimationFrame(record)
  })
  async function measure(key){
   const useBoost=key==='turbo'
   await tap(useBoost?'restart':'go')
   // After restart the previous speed stays visible until the next HUD draw.
   await p.waitForFunction(()=>{const s=window.turboProbe.read();return s.speed===0&&s.ms===0})
   await p.waitForFunction(()=>window.turboProbe.read().speed>=35)
   await p.evaluate(()=>{const s=window.turboProbe;s.rows=[];s.sampling=true})
   const start=await mark(key)
   if(useBoost)await touch('boost')
   await p.waitForFunction(ms=>window.turboProbe.read().ms>=ms,start.ms+540)
   await shot(key)
   await p.waitForFunction(ms=>window.turboProbe.read().ms>=ms,start.ms+1150)
   if(useBoost)await touch()
   const rows=await p.evaluate(()=>{const s=window.turboProbe;s.sampling=false;return s.rows})
   const end=rows.find(row=>row.ms>=start.ms+1150)||rows.at(-1)
   info[key]={start,end,gain:end.speed-start.speed,rows}
   check(key+' measured from 35 km/h',start.speed>=35&&start.speed<46&&end.ms-start.ms>=1050&&end.ms-start.ms<1300)
   check(key+' boost status',useBoost?rows.some(r=>r.live&&r.stage==='Boost'):rows.every(r=>!r.live))
   console.log(key,start.speed,'to',end.speed,'km/h over',end.ms-start.ms,'ms')
  }
  await measure('normal')
  await pause()
  await p.locator('.vx-break').waitFor()
  if(!before){
   check('Pause shows both enabled',await pressed(turn)==='true'&&await pressed(gas)==='true')
   await turn.tap()
   check('Pause toggles steering alone',await pressed(turn)==='false'&&await pressed(gas)==='true')
   await turn.tap()
   check('Pause restores auto turn',await pressed(turn)==='true')
   await shot('pause')
  }
  if(movie){
   client.on('Page.screencastFrame',f=>{
    const name=String(frames.length).padStart(5,'0')+'.jpg'
    fs.writeFileSync(path.join(out,name),Buffer.from(f.data,'base64'))
    frames.push({name,t:f.metadata.timestamp})
    client.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})
   })
   await client.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:860,maxHeight:1864,everyNthFrame:1})
  }
  await mark('restart')
  await measure('turbo')
  await mark('release')
  await p.waitForFunction(()=>!window.turboProbe.read().live)
  await p.waitForTimeout(420)
  check('Touch release stops boost',await boost.getAttribute('data-live')==='false')
  await shot('released')
  await p.keyboard.down('ShiftLeft')
  // Brake as soon as Shift reaches full boost. A fixed wall-clock wait
  // can cross the track's automatic braking point under heavy load.
  await p.waitForFunction(()=>{
   const s=window.turboProbe.read()
   return s.live&&s.stage==='Boost'
  })
  const peak=await mark('brake')
  await touch('brake')
  await p.waitForFunction(()=>!window.turboProbe.read().live)
  await p.waitForTimeout(430)
  const stopped=await mark('brake-cutoff')
  check('Braking interrupts Shift boost',peak.live&&!stopped.live&&stopped.speed<peak.speed)
  await shot('braking')
  await p.keyboard.up('ShiftLeft');await touch()
  await pause()
  if(movie){
   await p.waitForTimeout(400)
   await client.send('Page.stopScreencast')
   check('Continuous movie includes boost',frames.length>30&&frames[0].t<info.turbo.start.t&&frames.at(-1).t>stopped.t)
  }
  info.additionalKmh=info.turbo.gain-info.normal.gain
  check('Faster with boost',info.additionalKmh>(before?0:50))
  check('No browser errors',!info.errors.length)
  console.log(info.index,info.additionalKmh,'additional km/h',info.checks.length,'checks',info.checks.filter(c=>!c.pass).length,'failed')
  assert(info.checks.every(c=>c.pass))
 }finally{
  write('audit',info)
  if(movie)write('capture',{...info,frames})
  await browser.close()
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
