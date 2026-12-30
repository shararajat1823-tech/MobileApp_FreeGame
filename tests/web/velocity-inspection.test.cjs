// TEST-only Moto Apex model review. Pass --test to check the public TEST build.
const {chromium}=require('playwright')
const {strict:assert}=require('node:assert')
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../../web')
const remote=process.argv.includes('--test'),out=process.env.MOTO_INSPECTION_DIR
const staged=process.env.MOTO_STAGED_DIR
const base=remote?'https://gameweplay.com/test/':'http://game.test/'
if(out)fs.mkdirSync(out,{recursive:true})

;(async()=>{
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block',hasTouch:true})
  const errors=[]
  page.setDefaultTimeout(12000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,250))})
  page.on('console',m=>{if(/Shader Error|GL_INVALID|program not valid/i.test(m.text()))errors.push(m.text())})
  let enabled=false
  await page.route('**/*',route=>{
   const url=new URL(route.request().url())
   if(!url.href.startsWith(base))return route.abort()
   if(remote)return route.continue()
   const dir=enabled&&staged?path.resolve(staged):root
   const file=path.resolve(dir,url.pathname.slice(1)||'index.html')
   if(!file.startsWith(dir+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return route.abort()
   if(file===path.join(root,'index.html')&&enabled&&!staged){
    const body=fs.readFileSync(file,'utf8').replace('<head>',"<head><script>window.GAMEWEPLAY_ENV='test'</script>")
    return route.fulfill({body,contentType:'text/html'})
   }
   return route.fulfill({path:file})
  })
  const open=url=>page.goto(url,{waitUntil:'domcontentloaded'})
  const launch=base+'?inspect=1#velocity-x'
  if(!remote){
   await open(launch)
   await page.locator('.vx-go').waitFor()
   assert.equal(await page.locator('.vx-inspection').count(),0)
   await open('about:blank')
   enabled=true
  }
  const saved=JSON.stringify({cash:1875,owned:[0,1],model:1,stage:1,best:{},mods:{},cup:0,points:[1,0,0,0]})
  await page.addInitScript(value=>localStorage.setItem('gameweplay.velocity.v1',value),saved)
  const documentResponse=await open(launch)
  if(remote){
   const actual=await documentResponse.text(),source=fs.readFileSync(path.join(root,'index.html'),'utf8')
   for(const [start,end] of [['#vx .vx-inspection{','/* Moto Apex launch'],['function vxInspect(','// Shared between the garage']]){
    const i=source.indexOf(start),j=source.indexOf(end,i)
    assert(i>=0&&j>i&&actual.includes(source.slice(i,j)), 'TEST differs from the checkout at '+start)
   }
   const release=await page.evaluate(async()=>{
    const worker=await fetch('./sw.js',{cache:'no-store'}).then(r=>r.text())
    return worker.match(/const RELEASE = '([^']+)'/)?.[1]
   })
   console.log('TEST release',release)
   assert(release?.startsWith('test-'+(process.env.MOTO_EXPECT_SHA||'')))
  }
  const studio=page.locator('.vx-inspection')
  await page.locator('.vx-inspection,.vx-panel,.vx-go').first().waitFor({timeout:45000})
  assert(await studio.isVisible(),await page.locator('#vx').innerText())
  if(remote||staged)await page.locator('#gwp-test-badge').waitFor()
  const choose=name=>studio.locator('[data-check="'+name+'"]').tap()
  const capture=async name=>{
   if(out)await page.screenshot({path:path.join(out,name+'.png')})
  }
  const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
  const canvas=studio.locator('canvas')
  async function buffer(){
   await settle()
   const dims=await canvas.evaluate(c=>{
    const gl=c.getContext('webgl2')
    return [gl.drawingBufferWidth,gl.drawingBufferHeight,c.clientWidth,c.clientHeight]
   })
   assert(dims.every(n=>n>0))
   assert.equal(await studio.locator('[data-metric="buffer"]').textContent(),dims[0]+' × '+dims[1])
   assert(await studio.evaluate(el=>Array.from(el.querySelectorAll('aside,header,footer')).every(n=>n.scrollWidth<=n.clientWidth+1)))
   console.log('Buffer and CSS',dims)
  }
  const readSave=()=>page.evaluate(()=>localStorage.getItem('gameweplay.velocity.v1'))
  assert.equal(await readSave(),saved)
  await buffer()
  await capture('full')
  const faces=()=>studio.locator('[data-metric="triangles"]').textContent()
  const joints=()=>studio.locator('[data-metric="joints"]').textContent()
  assert(await page.evaluate(()=>vxFleet.bike.userData.vela===true),'TEST must render Lance without fallback')
  assert.equal(await studio.locator('.vi-heading h1').textContent(),'Vela Lance')
  assert.equal(await faces(),'115,269')
  assert.equal(await joints(),'54')
  await choose('grid')
  assert.equal(await faces(),'90,838')
  await choose('bike')
  assert.equal(await faces(),'69,799')
  assert.equal(await joints(),'0')
  assert(await studio.locator('[data-check="mount"]').isDisabled())
  await choose('hero')
  assert.equal(await faces(),'94,230')
  await choose('front')
  await settle();await capture('lance-bike')
  await choose('whole')
  await choose('rider')
  await choose('hands')
  await choose('bones')
  await settle();await capture('hands')
  const frame=()=>canvas.screenshot()
  const start=await frame()
  const box=await canvas.boundingBox()
  const x=box.x+box.width/2,y=box.y+box.height/2
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+135,y-40,{steps:6});await page.mouse.up()
  await settle()
  assert(!start.equals(await frame()),'Orbit should change the rendered geometry')
  await choose('bones');await choose('side')
  await settle();await capture('profile')
  await choose('wire')
  await settle();await capture('wire')
  await choose('wire')
  await choose('mount')
  const track=studio.locator('input[type=range]')
  await track.fill('50')
  await settle();await capture('mid-mount')
  const mid=await frame()
  await choose('rate');await choose('rate')
  assert.equal(await studio.locator('[data-check="rate"]').textContent(),'0.25×')
  await choose('play')
  await page.waitForFunction(()=>Number(document.querySelector('.vx-inspection input[type=range]').value)>55)
  await choose('play')
  const paused=await track.inputValue()
  await settle()
  assert.equal(await track.inputValue(),paused)
  assert(Number(paused)<100)
  await choose('play')
  await page.waitForFunction(()=>document.querySelector('.vx-inspection input[type=range]').value==='100')
  assert(!mid.equals(await frame()),'The final mounted pose should differ from mid-swing')
  await choose('right');await track.fill('50')
  await settle();await capture('right-mount')
  assert(!mid.equals(await frame()),'Mount sides should differ at the same time')
  await choose('lean');await track.fill('-50')
  await settle();await capture('lean')
  assert.equal(await studio.locator('output').textContent(),'-50°')
  await choose('tuck');await track.fill('100')
  assert.equal(await studio.locator('output').textContent(),'100%')
  await choose('front');await settle();await capture('front')
  await choose('reset')
  for(const [width,height] of [[844,390],[568,320],[390,844],[320,568]]){
   await page.setViewportSize({width,height})
   await buffer();await capture('size-'+width)
   await choose('peg');await choose('whole')
  }
  assert.equal(await readSave(),saved)
  await choose('exit')
  await page.locator('.vx-go').waitFor({timeout:30000})
  assert(!new URL(page.url()).searchParams.has('inspect'))
  assert.equal(await page.locator('.vx-inspection').count(),0)
  await page.locator('.vx-go').tap()
  await page.waitForFunction(()=>Number(document.querySelector('.vx-meter span')?.textContent)>10)
  assert.deepEqual(errors,[])
  console.log('Inspection, geometry counts, orbit, mount, saved build, exit and start passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
