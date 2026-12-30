// Moto Apex only. Isolated browser contexts. Run node flow.cjs OUT STAGED_TEST or OUT --public
const {chromium,webkit}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const [,,out,site,...flags]=process.argv,live=site==='--public',baseline=flags.includes('--before'),apple=flags.includes('--webkit')
const url=live?'https://gameweplay.com':'http://127.0.0.1:18144',root=path.resolve(site)
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
fs.mkdirSync(out)
const info={start:new Date().toISOString(),checks:[],errors:[],files:{},entry:url+'/test/#velocity-x',delayMs:live?0:120}
function write(){fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify(info,null,2)+'\n')}
function check(name,v,detail){info.checks.push({name,pass:!!v,detail});if(!v)console.error('FAIL',name,detail);write()}
async function run(){
 const browser=apple?await webkit.launch():await chromium.launch({channel:'chrome'})
 info.browser=browser.version()
 try{
 const p=await browser.newPage({viewport:{width:430,height:932},hasTouch:true,isMobile:true,deviceScaleFactor:2,serviceWorkers:'block',reducedMotion:'no-preference'})
 const wait=ms=>p.waitForTimeout(ms),button=cmd=>p.locator('[data-vx="'+cmd+'"]'),tap=cmd=>button(cmd).tap()
 const shot=async name=>{const file=name+'.png';info.files[file]=sha(await p.screenshot({path:path.join(out,file)}));write()}
 p.on('pageerror',e=>info.errors.push(e.message))
 p.on('console',m=>{if(/Shader Error|GL_INVALID|program not valid|TypeError:|ReferenceError:/i.test(m.text()))info.errors.push(m.text())})
 await p.route('**/*',async r=>{
  const u=new URL(r.request().url())
  if(u.origin!==url||!u.pathname.startsWith('/test/')||r.request().method()!=='GET')return r.abort()
  if(live)return r.continue()
  const file=path.resolve(root,u.pathname.slice(6)||'index.html')
  if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return r.abort()
  if(/(vx-|velocity-glb|three-160)/.test(u.pathname))await new Promise(done=>setTimeout(done,info.delayMs))
  return r.fulfill({path:file})
 })
 await p.addInitScript(()=>{
  window.samples={boot:[],signals:[],frames:[]}
  let last,count,boot
  const now=()=>Math.round(performance.now())
  new MutationObserver(()=>{
   const b=document.querySelector('.vx-boot span')?.textContent
   if(b&&boot!==b){boot=b;samples.boot.push([now(),b])}
   if(!b&&boot&&!samples.ready&&document.querySelector('.vx-pit .vx-machine'))samples.ready=now()
   const signal=document.querySelector('.vx-count')?.textContent
   if(signal&&signal!==count){count=signal;samples.signals.push([now(),signal])}
  }).observe(document,{childList:true,subtree:true})
  function frame(t){
   const n=document.querySelector('.vx-count'),skip=document.querySelector('.vx-skip')
   if(n?.textContent&&skip&&!skip.hidden&&n.offsetWidth){
    const a=n.getBoundingClientRect(),b=skip.getBoundingClientRect()
    if(a.right>b.left&&b.right>a.left&&a.bottom>b.top&&b.bottom>a.top)samples.overlap=true
   }
   if(samples.measure&&last)samples.frames.push(+(t-last).toFixed(2))
   last=t;requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
 })
 const r=await p.goto(info.entry,{waitUntil:'domcontentloaded'})
 info.index=sha(await r.body())
 await p.locator('.vx-pit .vx-machine').waitFor()
 await p.locator('.vx-boot').waitFor({state:'detached'})
 check('TEST launch',await p.evaluate(()=>window.GAMEWEPLAY_ENV==='test'))
 info.load=await p.evaluate(()=>({boot:samples.boot,ready:samples.ready,resources:performance.getEntriesByType('resource').filter(r=>/vx-|velocity-glb|three-160/.test(r.name)).map(r=>[new URL(r.name).pathname,Math.round(r.startTime),Math.round(r.responseEnd)])}))
 console.log('load',JSON.stringify(info.load));write()
 if(flags.includes('--load'))return
 if(flags.includes('--skyline')){
  await tap('mode0')
  const active=async n=>{
   const current=p.locator('.vx-routes button[aria-pressed=true]')
   await current.waitFor()
   assert.equal(await current.getAttribute('data-vx'),'map'+n)
   await wait(150)
   check('Selected circuit visible '+n,await current.evaluate(e=>{
    const box=e.getBoundingClientRect(),bounds=e.parentNode.getBoundingClientRect()
    return box.left>=bounds.left-1&&box.right<=bounds.right+1
   }))
  }
  await active(8)
  await tap('later');await active(9)
  await tap('later');await active(0)
  await tap('earlier');await active(9)
  await tap('earlier');await active(8)
  await shot('skyline-circuit')
  await tap('go')
  await p.locator('.vx-skip').tap()
  await p.waitForFunction(()=>Number(document.querySelector('.vx-meter span')?.textContent)>80)
  await p.locator('button[aria-label="Pause"]').tap()
  await wait(400)
  check('Skyline paused',/skyline gp/i.test(await p.locator('.vx-break h2').textContent()))
  await shot('skyline-pause')
  const change=async key=>{
   const original=await button(key).getAttribute('aria-pressed')
   await tap(key)
   assert.notEqual(await button(key).getAttribute('aria-pressed'),original)
   await tap(key)
   check(key+' toggle restores state',await button(key).getAttribute('aria-pressed')===original)
  }
  await change('auto')
  await change('sound')
  await tap('home')
  await tap('setup')
  await tap('mode1')
  check('Career locks',await button('map1').isDisabled()&&await button('earlier').isDisabled()&&await button('later').isDisabled())
  await tap('home')
 }else{
  await midnight()
 }
 check('No errors',!info.errors.length,info.errors)
 console.log('checks',info.checks.length,'failed',info.checks.filter(x=>!x.pass).length)
 if(!baseline)assert(info.checks.every(c=>c.pass))
 async function midnight(){
  await tap('mode0')
  await tap('map9')
  await wait(650);await shot('midnight')
  check('Midnight Circuit',await p.locator('.vx-select').innerText().then(t=>/midnight circuit/i.test(t)))
  const layout=async(label)=>{
   const problems=await p.evaluate(()=>{
    // Compare the pixels buttons actually occupy inside a horizontally
    // scrolling strip. Off-screen choices cannot cover the neighbouring arrows.
    const bounds=e=>{
     const a=e.getBoundingClientRect(),strip=e.closest('.vx-routes')
     if(!strip)return a
     const b=strip.getBoundingClientRect()
     return {top:a.top,bottom:a.bottom,left:Math.max(b.left,a.left),right:Math.min(b.right,a.right)}
    }
    const visible=[...document.querySelectorAll('#vx .vx-panel button')].filter(b=>b.offsetWidth&&b.getBoundingClientRect().right>0&&b.getBoundingClientRect().left<innerWidth)
    return visible.flatMap((e,i)=>{
     const a=bounds(e),key=e.dataset.vx
     if(a.right<=a.left)return []
     if(!e.disabled&&e.getBoundingClientRect().width<=a.right-a.left+1&&!e.contains(document.elementFromPoint((a.left+a.right)/2,(a.top+a.bottom)/2)))return [key+' not reachable']
     if(a.top<-.5||a.bottom>innerHeight+.5||e.clientHeight+1<e.scrollHeight)return [key+' clipped']
     for(const j of visible.slice(i+1)){
      const b=bounds(j)
      if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)return [key+' crosses '+j.dataset.vx]
     }
     return []
    })
   })
   check(label,problems.length===0,problems)
  }
  const sizes=[[320,568],[375,667],[430,932],[568,320],[844,390],[1366,768],[430,932]]
  async function matrix(key){
   for(const [width,height] of sizes){
    await p.setViewportSize({width,height});await wait(260)
    await layout(key+' '+width+'x'+height)
    check('buffer '+key+' '+width+'x'+height,await p.locator('.vx-world').evaluate(c=>Math.abs(c.width/c.height-innerWidth/innerHeight)<.01))
    if(width!==430)await shot(key+'-'+width)
   }
  }
  if(!baseline)await matrix('circuits')
  await tap('go')
  await p.locator('.vx-count').waitFor()
  await wait(380);await shot('intro')
  await p.waitForFunction(()=>document.querySelector('.vx-count')?.textContent==='1')
  await wait(515);await shot('lights')
  await p.waitForFunction(()=>Number(document.querySelector('.vx-meter span')?.textContent)>12)
  await wait(300);await shot('race')
  await p.evaluate(()=>{samples.measure=true})
  await wait(1800)
  info.motion=await p.evaluate(()=>{samples.measure=false;return {signals:samples.signals,overlap:!!samples.overlap,frames:samples.frames,px:[document.querySelector('.vx-world').width,document.querySelector('.vx-world').height]}})
  check('Countdown clear of Skip',!info.motion.overlap)
  check('All race signals',['3','2','1','GO'].every(s=>info.motion.signals.some(r=>r[1]===s)))
  await p.locator('button[aria-label="Pause"]').tap()
  await wait(380);await shot('pause')
  if(!baseline)await matrix('pause')
  if(!baseline){
   const elapsed=p.locator('.vx-break dd').last()
   const frozen=info.frozen=await elapsed.innerText()
   await tap('auto');await tap('sound')
   check('Pause retains time on settings',await elapsed.innerText()===frozen)
   await tap('auto');await tap('sound')
  }else{await tap('auto');await tap('sound')}
  await tap('go')
  await p.waitForFunction(()=>Number(document.querySelector('.vx-meter span')?.textContent)>12)
  await wait(360)
  await p.locator('button[aria-label="Pause"]').tap()
  if(!baseline)check('Clock resumes',await p.locator('.vx-break dd').last().innerText()!==info.frozen)
  await tap('restart')
  await p.locator('.vx-skip').tap()
  check('Skip works',await p.locator('.vx-skip').isHidden())
  await p.keyboard.press('Escape')
  await p.locator('.vx-result').waitFor()
  await tap('home')
  await p.locator('.vx-pit .vx-machine').waitFor()
  check('Exit to bikes',await button('mode0').isVisible())
 }
 }finally{write();await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
