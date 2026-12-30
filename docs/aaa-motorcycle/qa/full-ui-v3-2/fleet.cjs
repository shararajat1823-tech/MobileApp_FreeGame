// Chrome only. TEST entry only. No storage injection, game hooks, or writes to the project.
// node fleet.cjs NEW_OUTPUT ../stage/test    or    node fleet.cjs NEW_OUTPUT --public
'use strict'
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto')
const {chromium}=require('playwright')
const [,,dest,site]=process.argv
if(!dest||!site)throw Error('Supply a fresh output directory and staged TEST directory or --public')
const out=path.resolve(dest),live=site==='--public',root=path.resolve(site)
const origin=live?'https://gameweplay.com':'http://127.0.0.1:18144',entry=origin+'/test/#velocity-x'
const models=['Lance','Strada','Vortex','Marina','Phantom']
const legacy=['Rosso Volt Pacific Jade Pearl Carbon','Citron Lagoon Ember Scarlet Cobalt Ice']
const sha=v=>crypto.createHash('sha256').update(v).digest('hex')
fs.mkdirSync(out)
const report={entry,at:new Date().toISOString(),playwright:require('playwright/package.json').version,checks:[],views:[],files:{},errors:[]}
const save=()=>fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify(report,null,1)+'\n')
function check(name,ok,detail){
 report.checks.push({name,pass:Boolean(ok),detail})
 if(!ok)console.error('FAIL',name,detail)
}
async function exercise(browser,touch){
 const width=touch?390:1440,height=touch?844:900,type=touch?'touch-rear':'keyboard-front'
 const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'})
 const view={type,width,height,bikes:[]}
 report.views.push(view)
 p.setDefaultTimeout(9000)
 p.on('pageerror',e=>report.errors.push(String(e)))
 p.on('console',m=>{if(/Shader Error|GL_INVALID|program not valid|TypeError:|ReferenceError:/i.test(m.text()))report.errors.push(m.text())})
 const btn=id=>p.locator('.vx-home [data-vx="'+id+'"]')
 const inDrawer=()=>p.locator('.vx-home.vx-pit.vx-expanded').isVisible()
 const settle=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))))
 const test=(name,ok,detail)=>check(type+' '+name,ok,detail)
 async function use(id){
  await btn(id).waitFor()
  if(touch)await btn(id).tap()
  else{
   for(let j=0;j<48;j++){
    if(await p.evaluate(()=>document.activeElement.dataset.vx)===id)break
    if(j===47)throw Error('No Tab path to '+id)
    await p.keyboard.press('Tab')
   }
   await p.keyboard.press('Enter')
  }
  await settle()
 }
 async function drawer(want){
  if(!touch||await inDrawer()===want)return
  await use('tools')
  if(await inDrawer()!==want)throw Error('Cannot '+(want?'open':'collapse')+' tools')
 }
 async function ready(response){
  if(!response.ok())throw Error('HTTP '+response.status())
  const hash=sha(await response.body())
  if(report.index&&report.index!==hash)throw Error('TEST changed during capture')
  report.index=hash
  await btn('nextbike').waitFor()
  await p.locator('.vx-boot').waitFor({state:'hidden'})
  if(!await p.evaluate(()=>window.GAMEWEPLAY_ENV==='test'&&location.hash==='#velocity-x'&&matchMedia('(prefers-reduced-motion: reduce)').matches))throw Error('Expected reduced-motion Moto Apex on TEST')
  if(touch)test('compact on entry',!await inDrawer())
  // Wait for the browser to present the first post-layout WebGL frame.
  await settle()
  await p.waitForTimeout(750)
 }
 async function machine(i,phase){
  const name=p.locator('.vx-machine strong:visible')
  await name.first().waitFor()
  const actual=await name.allInnerTexts()
  const arrows=await Promise.all(['prevbike','nextbike'].map(id=>btn(id).isVisible()))
  test(phase+' '+models[i],arrows.every(Boolean)&&actual.length===1&&actual[0].toLowerCase().includes(models[i].toLowerCase()),{actual,arrows})
  return actual[0]
 }
 const selected=prefix=>p.locator('.vx-home [data-vx^="'+prefix+'"][aria-pressed=true]').evaluateAll(nodes=>nodes.map(b=>b.dataset.vx))
 const paints=()=>p.locator('.vx-home button[data-vx^=paint]:visible').evaluateAll(nodes=>nodes.map(b=>{
  const box=b.getBoundingClientRect(),style=getComputedStyle(b),radius=style.borderTopLeftRadius
  const round=Math.abs(box.width-box.height)<2&&(radius.endsWith('%')?parseFloat(radius)>=50:parseFloat(radius)>=box.width/2-1)
  return {id:b.dataset.vx,label:b.getAttribute('aria-label')?.trim()||b.innerText.trim(),round}
 }))
 const crop=async()=>sha(await p.screenshot({clip:view.clip}))
 async function camera(k){
  await drawer(true)
  const id='angle'+k
  await use(id)
  const pressed=await selected('angle')
  test(id+' exclusively selected',pressed.join()===id,pressed)
  await drawer(false)
 }
 try{
  await p.route('**/*',async r=>{
   const u=new URL(r.request().url())
   if(u.origin!==origin||!u.pathname.startsWith('/test/')||r.request().method()!=='GET')return r.abort()
   if(live){
    const response=await r.fetch({maxRedirects:0})
    if(response.status()>=300&&response.status()<400)return r.abort()
    return r.fulfill({response})
   }
   const f=path.resolve(root,u.pathname.slice(6)||'index.html')
   return f.startsWith(root+path.sep)&&fs.statSync(f,{throwIfNoEntry:false})?.isFile()?r.fulfill({path:f}):r.abort()
  })
  await ready(await p.goto(entry,{waitUntil:'domcontentloaded'}))
  // Fixed crop for every comparison in this viewport, clear of buttons and captions.
  view.clip=await p.locator('.vx-preview').evaluate(el=>{
   const r=el.getBoundingClientRect()
   const avoid=[...document.querySelectorAll('#game-back,.vx-home button,.vx-home a,.vx-preview [aria-hidden=true],.vx-machine strong')]
    .map(n=>n.getBoundingClientRect()).filter(b=>b.width&&b.height)
   for(const scale of [.5,.46,.4,.34,.28,.22]){
    const x=Math.ceil(r.x+r.width*(1-scale)/2),y=Math.ceil(r.y+r.height*(1-scale)/2)
    const width=Math.floor(r.width*scale),height=Math.floor(r.height*scale)
    if(width<48||height<48||x<0||y<0||x+width>innerWidth||y+height>innerHeight)continue
    if(!avoid.some(b=>x+width>b.left-6&&x<b.right+6&&y+height>b.top-6&&y<b.bottom+6))return {x,y,width,height}
   }
  })
  if(!view.clip)throw Error('No clear central preview crop')
  const initialBuffer=await p.locator('.vx-world').evaluate(e=>[e.width,e.height])
  const still=await crop()
  await p.waitForTimeout(300)
  const next=await crop()
  test('still when reduced motion requested',still===next,{still,next,initialBuffer,buffer:await p.locator('.vx-world').evaluate(e=>[e.width,e.height])})
  for(const [i,name] of models.entries()){
   if(i)await use('nextbike')
   const bike={name,heading:await machine(i,'next'),angles:[],banks:[]}
   view.bikes.push(bike)
   const file=type+'-'+(i+1)+'-'+name+'.png'
   if(touch){
    const initial=await selected('angle')
    test(name+' compact defaults to rear',initial.join()==='angle2',initial)
    report.files[file]=sha(await p.screenshot({path:path.join(out,file)}))
   }
   for(const k of touch?[0,1,2]:[2,1,0]){
    await camera(k)
    bike.angles[k]=await crop()
   }
   test(name+' three camera renders',new Set(bike.angles).size===3,bike.angles)
   await drawer(true)
   const banks=i===0?2:1
   for(let b=0;b<banks;b++){
    if(b)await use('palette')
    const options=await paints()
    const labels=options.map(o=>o.label)
    const bank={labels,hashes:[]}
    bike.banks.push(bank)
    test(name+' six distinct named noncircular finishes',options.length===6&&new Set(labels).size===6&&options.every((o,n)=>o.id==='paint'+n&&o.label&&!o.round),options)
    for(let n=0;n<6;n++){
     await drawer(true)
     const id='paint'+n
     await use(id)
     const pressed=await selected('paint')
     test(name+' '+labels[n]+' pressed',pressed.join()===id&&(!touch||await inDrawer()),pressed)
     await drawer(false)
     bank.hashes.push(await crop())
    }
    test(name+' six different paint renders',new Set(bank.hashes).size===6,bank.hashes)
    await drawer(true)
   }
   if(i===0){
    test('Lance retains both collections',legacy.every(s=>bike.banks.some(b=>b.labels.join(' ')===s)),bike.banks.map(b=>b.labels))
    await use('palette')
   }
   const n=i+1
   bike.chosen={n,label:bike.banks[0].labels[n],hash:bike.banks[0].hashes[n]}
   await use('paint'+n)
   await drawer(false)
   test(name+' repeated paint frame',await crop()===bike.chosen.hash)
   if(!touch)report.files[file]=sha(await p.screenshot({path:path.join(out,file)}))
   console.log(file)
   save()
  }
  test('five distinct model names',new Set(view.bikes.map(b=>b.heading)).size===5)
  for(let k=0;k<3;k++)test('five distinct bike renders, angle'+k,new Set(view.bikes.map(b=>b.angles[k])).size===5)
  test('bike-specific color collections',new Set(view.bikes.map(b=>b.banks[0].labels.join('|'))).size===5)
  await p.waitForTimeout(350)
  await ready(await p.reload({waitUntil:'domcontentloaded'}))
  for(const [action,indices] of [['reload',[4]],['prevbike',[3,2,1,0]],['nextbike',[1,2,3,4,0]],['prevbike',[4]]]){
   for(const i of indices){
    if(action!=='reload')await use(action)
    await machine(i,action)
    await drawer(true)
    const saved=view.bikes[i].chosen,options=await paints(),pressed=await selected('paint')
    test(action+' '+models[i]+' retained '+saved.label,pressed.join()==='paint'+saved.n&&options[saved.n]?.label===saved.label,{pressed,options})
    await camera(touch?2:0)
    const hash=await crop()
    test(action+' '+models[i]+' restored same render',hash===saved.hash,{expected:saved.hash,hash})
   }
  }
 }finally{await p.close();save()}
}
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 report.chrome=browser.version()
 try{
  for(const touch of [true,false]){
   try{await exercise(browser,touch)}
   catch(e){report.errors.push(String(e));console.error(e)}
  }
  check('No runtime errors',!report.errors.length,report.errors)
 }finally{await browser.close();save()}
 const failed=report.checks.filter(c=>!c.pass).length
 console.log(report.index,report.checks.length,'checks',failed,'failed')
 if(failed)process.exitCode=1
}
run().catch(e=>{report.errors.push(e.message);save();console.error(e);process.exitCode=1})
