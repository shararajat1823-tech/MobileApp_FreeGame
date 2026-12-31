// Run with the existing Playwright installation. Checks the review only.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url'),crypto=require('node:crypto')
const {chromium,webkit}=require('playwright')
const file=path.resolve(process.argv[2]||'GameWePlay-2048.html')
const engine=process.env.PLAYWRIGHT_CHANNEL==='webkit'?webkit:chromium
const sizes=[[320,568],[360,640],[375,667],[390,844],[393,852],[430,932],[768,1024],[844,390],[1024,768],[1280,800],[1440,900],[1920,1080]]
const logoHash='2fadaa6aa33526cf86ad390d5285e05535242af20fde0e67f4109fc4e5f61722'
const official=fs.readFileSync(path.join(__dirname,'../../web/icons/icon-192.png'))
assert.equal(crypto.createHash('sha256').update(official).digest('hex'),logoHash)
const html=fs.readFileSync(file,'utf8')
assert(html.includes(official.toString('base64')))
assert(!/localStorage|sessionStorage|MiniPlay|indexedDB|fetch\(|XMLHttpRequest/i.test(html))
;(async()=>{
 const browser=await engine.launch()
 const errors=[]
 try{
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',hasTouch:true})
  page.on('pageerror',e=>errors.push(e.message))
  const url=pathToFileURL(file).href+'?capture=E&screen=play'
  await page.goto(url)
  const fails=[]
  let total=0
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height})
   const cases=await page.evaluate(async()=>{
    const results=[],vp=document.querySelector('.viewport')
    for(const theme of Object.keys(variants)){
     for(const state of Object.keys(scenes)){
      vp.replaceChildren()
      mount(vp,theme,state)
      const root=vp.firstChild,bad=[],rect=n=>n.getBoundingClientRect()
      const visible=selector=>Array.from(root.querySelectorAll(selector)).filter(n=>!n.closest('[inert]')&&rect(n).height)
      const buttons=visible('button')
      for(const img of visible('.brand img'))await img.decode()
      if(!visible('.brand').some(n=>n.textContent==='GameWePlay')||/miniplay/i.test(root.innerText))bad.push('brand')
      for(const b of buttons){
       const r=rect(b)
       if(!b.innerText.trim()&&!b.getAttribute('aria-label'))bad.push('unnamed')
       if(r.width<43.98||r.height<43.98)bad.push('target '+b.dataset.act)
       if(r.x<0||r.right>innerWidth+.1||r.y<0||r.bottom>innerHeight+.1)bad.push('bounds '+b.dataset.act)
       const center=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
       if(center?.closest('button')!==b)bad.push('covered '+b.dataset.act)
      }
      for(const n of visible('.cell,.stats strong,.goal b,button,.resultHero strong,.bar,.goals,.modal,.sheet,.play,.landing,.scroll,.lesson,.actions,.achievement,.message')){
       if(n.scrollWidth>n.clientWidth+1)bad.push('overflow '+n.className)
       if(n.matches('.cell,.stats strong,.goal b,.landing,.play,.sheet,.modal,.message')&&n.scrollHeight>n.clientHeight+1)bad.push('tall '+n.className)
      }
      if(['play','crown'].includes(state)){
       const cells=visible('.grid>.cell')
       if(cells.length!==16||rect(cells[3]).right>rect(root).right)bad.push('grid')
       if(visible('.crown').length!==(state==='play'?0:2))bad.push('award')
       if(visible('.goal')[0].getAttribute('aria-label').includes(state==='play'?'2,048':'4,096')===false)bad.push('goal')
       if(getComputedStyle(visible('.goal.next')[0]).backgroundImage.indexOf('rgb(247, 239, 255)')===-1)bad.push('lavender')
       const frame=rect(visible('.play .frame')[0])
       for(const q of ['.goals','.actions','.stats','.bar','.message']){
        const r=rect(visible(q)[0])
        if(r.right>frame.left+.1&&r.left<frame.right-.1&&r.bottom>frame.top+.1&&r.top<frame.bottom-.1)bad.push('play overlap '+q)
       }
      }
      if(state==='library'&&visible('.tier .crown').length!==7)bad.push('gallery')
      results.push({theme,state,bad:[...new Set(bad)]})
     }
    }
    return results
   })
   total+=cases.length
   for(const c of cases)if(c.bad.length)fails.push([width,height,c.theme,c.state,c.bad])
  }
  console.log(JSON.stringify({browser:browser.version(),total,passed:total-fails.length,failed:fails.length,fails}))
  assert.deepEqual(errors,[])
  assert.equal(fails.length,0,'Review layout failures')
  await page.setViewportSize({width:390,height:844})
  for(const theme of 'ABCDE'){
   await page.evaluate(t=>{choice.value=t;scene.value='opening';show()},theme)
   const button=id=>page.locator('.game [data-act="'+id+'"]:not(.under *)').first()
   const state=()=>page.locator('.game').getAttribute('data-state')
   const cells=()=>page.locator('.play .grid .number').allTextContents()
   assert.equal(await button('continue').count(),0)
   await button('help').click();await button('start').click()
   assert.equal((await cells()).length,2)
   await page.evaluate(()=>{scene.value='resume';show()})
   await button('continue').click()
   const old=await cells()
   await button('hint').click()
   assert.deepEqual(await cells(),old)
   await button('settings').click();await button('sound').click();await button('buzz').click()
   assert.deepEqual(await page.locator('[role=switch]').evaluateAll(xs=>xs.map(n=>n.getAttribute('aria-checked'))),['false','false'])
   await page.keyboard.press('Escape')
   await button('progress').click();await page.keyboard.press('ArrowDown');await button('back').click()
   assert.deepEqual(await cells(),old)
   await button('restart').click();await button('back').last().click()
   assert.deepEqual(await cells(),old)
   await page.locator('.game').press('ArrowLeft')
   assert.equal(await state(),'crown')
   assert.equal(await page.locator('.stats strong').first().textContent(),'20,768')
   await button('continue').click();await button('undo').click()
   assert.deepEqual(await cells(),old)
   await page.evaluate(()=>{scene.value='over';show()})
   await button('results').click();await button('progress').click();await button('back').click()
   assert.equal(await state(),'results')
   await button('new').click();assert.equal((await cells()).length,2)
   await button('exit').click();assert.equal(await state(),'exit')
   console.log(theme+' navigation, help, options, play, win, undo, results and exit passed')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
