// Headless Chrome, isolated Moto Apex entry only. No game hooks or state writes.
// node menu.cjs NEW_OUTPUT STAGED_TEST_DIR --pit (or --public instead of STAGED_TEST_DIR)
// Optional --layout or --nav limits an investigative run. Default checks both.
'use strict'
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto')
const {chromium}=require('playwright')
const [, ,dest,site]=process.argv
if(!dest||!site)throw Error('Expected fresh output directory and staged TEST folder or --public')
const out=path.resolve(dest),live=site==='--public',root=path.resolve(site)
const pit=process.argv.includes('--pit')
const origin=live?'https://gameweplay.com':'http://127.0.0.1:18144',entry=origin+'/test/#velocity-x'
const widths=[[320,568],[360,720],[375,667],[390,844],[430,932],[768,1024],[568,320],[640,360],[740,360],[800,600],[844,390],[915,412],[1024,768],[1180,820],[1280,720],[1440,900],[1536,864]]
fs.mkdirSync(out)
const sha=v=>crypto.createHash('sha256').update(v).digest('hex')
const report={entry,at:new Date().toISOString(),playwright:require('playwright/package.json').version,checks:[],views:[],files:{},errors:[]}
const save=()=>fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify(report,null,1)+'\n')
const check=(name,ok,detail)=>{report.checks.push({name,pass:Boolean(ok),detail});if(!ok)console.error('FAIL',name,detail);save()}
async function shot(p,name){
 const file=name+'.png',data=await p.screenshot({path:path.join(out,file)})
 report.files[file]=sha(data)
 return report.files[file]
}
async function open(browser,w,h,touch,calm=false){
 const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:calm?'reduce':'no-preference'})
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>report.errors.push(String(e)))
 p.on('console',m=>{if(/Shader Error|GL_INVALID|program not valid|TypeError:|ReferenceError:/i.test(m.text()))report.errors.push(m.text())})
 p.on('response',async r=>{
  if(r.ok()&&r.url().startsWith(origin+'/test/vx-vela.js'))report.lance=sha(await r.body())
 })
 await p.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(u.origin!==origin||!u.pathname.startsWith('/test/')||r.request().method()!=='GET')return r.abort()
  if(live)return r.continue()
  const f=path.resolve(root,u.pathname.slice(6)||'index.html')
  return f.startsWith(root+path.sep)&&fs.statSync(f,{throwIfNoEntry:false})?.isFile()?r.fulfill({path:f}):r.abort()
 })
 const response=await p.goto(entry,{waitUntil:'domcontentloaded'})
 const hash=sha(await response.body())
 if(report.index&&hash!==report.index)throw Error('The page changed between captures')
 report.index=hash
 if(!report.release){
  const source=live?await (await p.request.get(origin+'/test/sw.js',{maxRedirects:0})).text():fs.readFileSync(path.join(root,'sw.js'),'utf8')
  report.release=source.match(/const RELEASE = '([^']+)'/)?.[1]
 }
 await p.locator('.vx-home [data-vx=palette]').waitFor({state:pit&&h>w?'attached':'visible'})
 await p.locator('.vx-boot').waitFor({state:'hidden'})
 check('TEST '+w+'×'+h,await p.evaluate(()=>window.GAMEWEPLAY_ENV==='test'&&location.hash==='#velocity-x'))
 if(process.argv.includes('--pit'))check('TEST menu update '+w+'×'+h,await p.locator('.vx-home.vx-pit').isVisible())
 await p.waitForTimeout(calm?720:2850)
 return p
}
const inDrawer=p=>p.locator('.vx-home.vx-pit.vx-expanded').isVisible()
async function drawer(p,key,cmd,expanded){
 if(cmd==='Escape')await p.keyboard.press('Escape')
 else await p.locator('.vx-home [data-vx="'+cmd+'"]').tap()
 await p.waitForTimeout(390)
 const status=await inDrawer(p)
 const palette=await p.locator('.vx-home [data-vx=palette]').isVisible()
 const toggle=await p.locator('.vx-home [data-vx=tools]').getAttribute('aria-expanded')
 check(key+' '+cmd+(expanded?' opens':' closes'),status===expanded&&palette===expanded&&(toggle===null||toggle===String(expanded)),{status,palette,toggle})
}
async function inspect(p,key,format='standard'){
 const data=await p.evaluate(()=>{
  const list=[...document.querySelectorAll('#game-back,.vx-home button,.vx-home a,.vx-home [role=button]')]
  const round=v=>Math.round(v*100)/100
  const box=e=>{const {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height].map(round)}
  const controls=[],errors=[],title=document.querySelector('.vx-home h1'),hero=document.querySelector('.vx-preview'),world=document.querySelector('.vx-world')
  const overlap=([x,y,w,h],[a,b,c,d])=>Math.min(x+w,a+c)-Math.max(x,a)>.5&&Math.min(y+h,b+d)-Math.max(y,b)>.5
  for(const el of list){
   const id=el.dataset.vx||el.id||el.getAttribute('aria-label'),rect=box(el)
   const [x,y,w,h]=rect
   if(!w||!h||getComputedStyle(el).visibility==='hidden')continue
   const item={id,rect}
   if(x<-.1||y<-.1||x+w>innerWidth+.1||y+h>innerHeight+.1)errors.push(id+' out of bounds')
   if(!el.contains(document.elementFromPoint(x+w/2,y+h/2)))errors.push(id+' hidden at center')
   if(el.tabIndex<0&&!el.disabled)errors.push(id+' no tab stop')
   if(!(el.getAttribute('aria-label')||el.innerText.trim()||el.title))errors.push(id+' no name')
   for(const prev of controls)if(overlap(rect,prev.rect))errors.push(id+' overlaps '+prev.id)
   controls.push(item)
  }
  return {w:innerWidth,h:innerHeight,controls,errors,hero:box(hero),title:title?box(title):null,buffer:[world.width,world.height],dpr:devicePixelRatio}
 })
 report.views.push({key,...data})
 const full=['game-back','palette','go','garage','records','settings','mode0','auto','level','online','paint0','paint1','paint2','paint3','paint4','paint5']
 if(pit)full.push('angle0','angle1','angle2','prevbike','nextbike')
 const visible=id=>data.controls.some(c=>c.id===id)
 const audio=format==='compact'&&!visible('sound')?'rev':'sound'
 const compact=['game-back',audio,'tools','setup','mode0','go']
 if(format==='compact')compact.push('previous','forward','prevbike','nextbike')
 const required=format==='compact'?compact:format==='expanded'?[...new Set(full.concat(compact))]:full
 if(format!=='standard'){
  if(await inDrawer(p)!==(format==='expanded'))data.errors.push('wrong drawer state')
  if(format==='expanded'&&await p.locator('.vx-home [data-vx=rev]').count()&&!visible('rev'))data.errors.push('hidden sound unlock')
  if(format==='compact'){
   for(const c of data.controls)if(![...compact,'rev'].includes(c.id))data.errors.push('unexpected compact control '+c.id)
   if(!data.hero[2]||!data.hero[3])data.errors.push('missing bike preview')
   if(await p.locator('.vx-home [data-vx=palette]').isVisible())data.errors.push('compact palette exposed')
  }
  for(const id of compact.slice(1)){
   const button=p.locator('.vx-home [data-vx="'+id+'"]')
   if(await button.count()===1){
    if(await button.isDisabled())data.errors.push('disabled '+id)
    const name=await button.evaluate(el=>(el.getAttribute('aria-label')||el.innerText||el.title).trim())
    if(!name||name.length<2)data.errors.push('missing accessible action name '+id)
   }
  }
 }
 for(const id of required)if(!data.controls.some(c=>c.id===id))data.errors.push('missing '+id)
 check(key+' controls',!data.errors.length,data.errors)
 await shot(p,key)
 save()
}
async function layout(browser){
 for(const touch of [true,false]){
  const sizes=widths.filter(([w])=>(w<=915)===touch)
  const p=await open(browser,...sizes[0],touch)
  try{
   for(const [width,height] of sizes){
    await p.setViewportSize({width,height})
    await p.waitForTimeout(500)
    const key='menu-'+width+'x'+height
    if(pit&&height>width){
     await inspect(p,key,'compact')
     await drawer(p,key,'tools',true)
     await inspect(p,key+'-expanded','expanded')
     await drawer(p,key,'tools',false)
     await drawer(p,key,'setup',true)
     await drawer(p,key,'Escape',false)
    }else await inspect(p,key)
   }
  }finally{await p.close()}
 }
}
async function nav(browser){
 const paints=[['Rosso','Volt','Pacific','Jade','Pearl','Carbon'],['Citron','Lagoon','Ember','Scarlet','Cobalt','Ice']]
 for(const [w,h,touch] of [[390,844,true],[1440,900,false]]){
  const p=await open(browser,w,h,touch,true),type=touch?'touch':'keyboard'
  const portrait=pit&&h>w
  const btn=cmd=>p.locator('[data-vx="'+cmd+'"]')
  const current=()=>p.evaluate(()=>(document.activeElement.matches(".vx-preview")?"preview":null)||document.activeElement.dataset.vx||document.activeElement.id||document.activeElement.tagName)
  const tabTo=async id=>{
   for(let i=0;i<45;i++){
    if(await current()===id)return
    await p.keyboard.press('Tab')
   }
   throw Error('Keyboard could not reach '+id)
  }
  const use=async id=>{
   await btn(id).waitFor()
   if(touch)return btn(id).tap()
   await tabTo(id)
   await p.keyboard.press('Enter')
  }
  const ready=async()=>{
   await p.locator('.vx-home [data-vx=palette]').waitFor({state:portrait?'attached':'visible'})
   await p.locator('.vx-boot').waitFor({state:'hidden'})
  }
  const preview=p.locator('.vx-preview')
  const frameHash=()=>preview.screenshot({type:'png'}).then(sha)
  try{
   const initial=await frameHash()
   await p.waitForTimeout(750)
   check(type+' reduced motion',initial===await frameHash()&&await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches))
   await shot(p,type+'-still')
   const box=await preview.boundingBox(),x=box.x+box.width*.42,y=box.y+box.height*.52
   if(touch){
    const cd=await p.context().newCDPSession(p)
    const dispatch=(type,x)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
    await dispatch('touchStart',x)
    for(let i=1;i<=12;i++)await dispatch('touchMove',x-6*i)
    await dispatch('touchEnd')
   }else{
    await p.mouse.move(x,y)
    await p.mouse.down()
    await p.mouse.move(x-72,y,{steps:12})
    await p.mouse.up()
   }
   await p.waitForTimeout(350)
   check(type+' drag changed bike',initial!==await frameHash())
   await shot(p,type+'-rotated')
   if(!touch){
    const expected=await p.evaluate(()=>[...document.querySelectorAll('.vx-home button:not([disabled]),#game-back')].filter(el=>el.offsetWidth&&el.offsetHeight).map(el=>el.dataset.vx||el.id))
    const order=[],missedRing=[]
    for(let j=0;j<expected.length+7;j++){
     await p.keyboard.press('Tab')
     const id=await current()
     if(expected.includes(id)){
      if(!order.includes(id))order.push(id)
      if(!await p.evaluate(()=>{
       const e=document.activeElement,s=getComputedStyle(e)
       return e.matches(':focus-visible')&&((s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>0)||s.boxShadow!=='none')
      }))missedRing.push(id)
     }
    }
    check('Tab reaches all opening buttons',expected.every(id=>order.includes(id)),{order,missing:expected.filter(k=>!order.includes(k))})
    check('Tab shows focus',!missedRing.length,missedRing)
   }
   if(!touch&&await p.locator('.vx-pit').count()){
    await tabTo('preview')
    const focused=await frameHash()
    await p.keyboard.press('ArrowRight')
    await p.waitForTimeout(270)
    const right=await frameHash()
    await p.keyboard.press('ArrowLeft')
    await p.waitForTimeout(270)
    const left=await frameHash()
    check('Arrow key orbit and reverse',focused!==right&&left!==right&&focused===left&&await current()==='preview',{focused,right,left})
   }
   if(portrait){
    await inspect(p,type+'-compact','compact')
    for(const [key,wanted] of [['forward','Volt'],['previous','Rosso'],['previous','Carbon'],['forward','Rosso']]){
     await use(key)
     const selected=await p.locator('.vx-cycle span').textContent()
     check('Finish '+key+' to '+wanted,selected===wanted&&!await inDrawer(p),selected)
    }
    await tabTo('tools')
    await p.keyboard.press('Enter')
    await p.waitForTimeout(390)
    check(type+' portrait keyboard opens tools',await inDrawer(p))
    await drawer(p,type+' portrait keyboard','Escape',false)
    await drawer(p,type+' portrait','setup',true)
    await inspect(p,type+'-expanded','expanded')
   }
   if(process.argv.includes('--pit')){
    const presets=preview.locator('button[data-vx^=angle]')
    const angles=['front','side','rear']
    const names=[]
    for(const [i,name] of angles.entries()){
     const named=preview.getByRole('button',{name:new RegExp(name,'i')})
     names.push(await named.count()===1?await named.getAttribute('data-vx'):null)
    }
    const available=await presets.count()===3&&names.every((id,i)=>id==='angle'+i)
    check(type+' named camera buttons',available,names)
    // The crop only contains the WebGL preview. Neither focus rings nor a newly
    // highlighted camera button can substitute for a change to the bike image.
    // In portrait the expanded controls can cover the bike. Measure the
    // compact, unobscured crop and return to the expanded camera strip.
    if(portrait)await drawer(p,type+' crop','tools',false)
    const clip=await preview.evaluate(el=>{
     const r=el.getBoundingClientRect()
     const avoid=[...document.querySelectorAll('#game-back,.vx-home button,.vx-home a,.vx-preview [aria-hidden=true]')]
      .map(n=>n.getBoundingClientRect()).filter(b=>b.width&&b.height)
     for(const scale of [.46,.4,.34,.28,.22]){
      const x=Math.ceil(r.x+r.width*(1-scale)/2),y=Math.ceil(r.y+r.height*(1-scale)/2)
      const width=Math.floor(r.width*scale),height=Math.floor(r.height*scale)
      if(width<48||height<48||x<0||y<0||x+width>innerWidth||y+height>innerHeight)continue
      if(!avoid.some(b=>x+width>b.left-6&&x<b.right+6&&y+height>b.top-6&&y<b.bottom+6))return {x,y,width,height}
     }
     return null
    })
    if(portrait)await drawer(p,type+' crop','tools',true)
    check(type+' camera crop clear of controls',!!clip,clip)
    const samples=[]
    if(available&&clip){
     for(const i of [0,1,2,0,1,2]){
      const id='angle'+i,name=type+'-'+angles[i],repeat=samples.length>=3
      await use(id)
      await p.waitForTimeout(350)
      const focus=await current()
      const selected=await presets.evaluateAll(buttons=>buttons.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.vx))
      if(portrait){
       check(name+' camera stays expanded',await inDrawer(p))
       if(!repeat)await shot(p,name+'-expanded')
       await drawer(p,name,'tools',false)
      }
      const file=name+(repeat?'-repeat':'')+'-crop.png'
      const digest=sha(await p.screenshot({clip,path:path.join(out,file)}))
      report.files[file]=digest
      samples.push({id,focus,selected,digest})
      if(!repeat)await shot(p,name)
      if(portrait){
       await drawer(p,name,'tools',true)
       check(name+' camera retained after reopen',await btn(id).getAttribute('aria-pressed')==='true')
      }
     }
    }
    check(type+' exactly one selected camera',samples.length===6&&samples.every(s=>s.selected.length===1&&s.selected[0]===s.id),samples)
    check(type+' camera button retains focus',samples.length===6&&samples.every(s=>s.focus===s.id),samples.map(s=>s.focus))
    const hashes=samples.map(s=>s.digest)
    check(type+' distinct front, side and rear renders',new Set(hashes.slice(0,3)).size===3,hashes.slice(0,3))
    check(type+' repeated camera returns to identical frame',hashes.length===6&&hashes.slice(3).every((v,i)=>v===hashes[i]),hashes.slice(3))
   }
   const paintLog=[],drops=[]
   for(let j=0;j<2;j++){
    const wanted=paints[j]
    if(await btn('paint0').getAttribute('aria-label')!==wanted[0]){
     await use('palette')
     if(portrait)check(type+' palette stays expanded',await inDrawer(p))
     if(!touch&&await current()!=='palette')drops.push('palette')
    }
    await inspect(p,type+'-bank-'+j,portrait?'expanded':'standard')
    for(const [i,name] of wanted.entries()){
     const id='paint'+i
     await use(id)
     if(portrait)check(type+' '+name+' stays expanded',await inDrawer(p))
     const label=await btn(id).getAttribute('aria-label')
     const pressed=await p.locator('.vx-home [data-vx^=paint][aria-pressed=true]').evaluateAll(nodes=>nodes.map(n=>n.dataset.vx))
     const focused=await current()
     if(!touch&&focused!==id)drops.push(id)
     paintLog.push({name,label,pressed,focused,ok:label===name&&pressed.length===1&&pressed[0]===id})
    }
   }
   check(type+' twelve finishes',paintLog.every(e=>e.ok),paintLog)
   if(!touch)check('Focus maintained after repaint',!drops.length,drops)
   await use('paint0')
   await p.waitForTimeout(350)
   await shot(p,type+'-citron')
   if(!touch){
    await tabTo('garage')
    await shot(p,'garage-focus')
   }
   for(const [id,pane,back] of [['garage','.vx-shop','home'],['records','.vx-book .vx-rank','back'],['settings','.vx-book .vx-prefs','back']]){
    await use(id)
    await p.locator(pane).first().waitFor()
    await p.locator('.vx-boot').waitFor({state:'hidden'})
    await p.waitForTimeout(360)
    await shot(p,type+'-'+id)
    await use(back)
    await ready()
    if(portrait){
     check(type+' '+id+' returns collapsed',!await inDrawer(p)&&await btn('tools').isVisible()&&!await btn('palette').isVisible())
     await drawer(p,type+' '+id+' return','tools',true)
    }
    const chosen=await p.locator('.vx-home [data-vx^=paint][aria-pressed=true]').first().getAttribute('aria-label')
    check(type+' '+id+' return',chosen==='Citron'&&p.url()===entry,{chosen,focus:await current()})
   }
  }finally{await p.close()}
 }
}
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 report.chrome=browser.version()
 try{
  if(!process.argv.includes('--nav'))await layout(browser)
  if(!process.argv.includes('--layout'))await nav(browser)
  check('Clean assets and renderer',!!report.lance&&!report.errors.length,report.errors)
 }finally{
  await browser.close();save()
 }
 const failed=report.checks.filter(c=>!c.pass).length
 console.log(report.release,report.index,report.checks.length,'checks',failed,'failed')
 if(failed)process.exitCode=1
}
run().catch(e=>{report.errors.push(e.message);save();console.error(e);process.exitCode=1})
