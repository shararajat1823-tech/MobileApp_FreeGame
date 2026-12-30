// Quay is opt-in. Exercise the real GLBs and fixed-step race in an isolated browser.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
// Set MOTO_QUAY_DIR to the test/ directory produced by tools/build-site.mjs.
const staged=!!process.env.MOTO_QUAY_DIR
const root=staged?path.resolve(process.env.MOTO_QUAY_DIR):path.resolve(__dirname,'../../web')
const base=staged?'/test/':'/'
const launch='http://game.test'+base+'?quay=1'
const lance='vx-vela.js',stock='vx-quay-frame.js',drive='vx-quay-drive.js'
;(async()=>{
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:430,height:932},hasTouch:true,serviceWorkers:'block'})
  const errors=[],loaded=new Set()
  const unavailable=new Set()
  let blockSnow=true
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.text().includes('Shader Error'))errors.push(m.text())})
  await page.route('**/*',r=>{
   const url=new URL(r.request().url()),name=url.pathname===base?'index.html':path.basename(url.pathname)
   if(url.host!=='game.test'||!fs.existsSync(path.join(root,name)))return r.abort()
   loaded.add(name)
   if(unavailable.has(name))return r.abort()
   if(blockSnow&&name==='vx-quay-snow.js')return r.abort()
   if(name!=='index.html')return r.fulfill({path:path.join(root,name)})
   const body=fs.readFileSync(path.join(root,name),'utf8')
    .replace("state('grid');frame(last)","window.quay={autoTurn,heading,mount,scene,bones,renderer,step,wheels,cam,pivot,particles,reflection,get stage(){return stage},get speed(){return speed},get lane(){return lane},get progress(){return progress}};state('grid');frame(last)")
    .replaceAll('raf=requestAnimationFrame(frame)','window.advance=()=>frame(last+1000/60)')
   return r.fulfill({body,contentType:'text/html'})
  })
  const tap=cmd=>page.locator('[data-q='+cmd+']').tap()
  const run=n=>page.evaluate(n=>{while(n-->0)advance()},n)
  const expectBike=async isLance=>{
   assert.equal(await page.evaluate(()=>window.GAMEWEPLAY_ENV==='test'),staged)
   assert.equal(await page.evaluate(()=>!!quay.scene.getObjectByName('Vela_Steer')),isLance)
   assert(await page.evaluate(()=>quay.scene.getObjectByName('Front_Grip')?.isMesh&&quay.scene.getObjectByName('Rear_Grip')?.isMesh))
   assert(loaded.has(isLance?lance:stock))
  }
  await page.goto(launch+'#velocity-x')
  await page.waitForSelector('[data-q=ride]')
  await expectBike(staged)
  assert(!loaded.has(staged?stock:lance))
  assert(!loaded.has('velocity-glb.js'))
  assert(await page.locator('#game-back').isHidden())
  assert(await page.evaluate(()=>quay.scene.getObjectByProperty('isSkinnedMesh',true).skeleton.bones.length>40&&quay.scene.getObjectByName('Front_Grip')&&quay.scene.environment.isDataTexture))
  assert(!loaded.has('vx-quay-desert.js'))
  const colour=()=>page.evaluate(()=>quay.scene.getObjectByName('Body_Paint').material.color.getHexString())
  const colours=new Set()
  for(let i=0;i<6;i++){
   await page.locator('[data-paint="'+i+'"]').tap()
   await run(1)
   colours.add(await colour())
   assert.equal(await page.locator('[data-paint][aria-pressed=true]').count(),1)
  }
  assert.equal(colours.size,6)
  if(staged){
   await tap('palette')
   for(let i=6;i<12;i++){
    const swatch=page.locator('[data-paint="'+i+'"]')
    const rect=await swatch.boundingBox()
    assert(rect&&rect.x>=0&&rect.x+rect.width<=page.viewportSize().width)
    await swatch.tap()
    await run(1)
    colours.add(await colour())
    assert.equal(await page.locator('[data-paint][aria-pressed=true]').count(),1)
   }
   assert.equal(colours.size,12)
   await tap('palette')
   await page.locator('[data-paint="5"]').tap()
   await run(1)
  }
  const finish=await colour()
  assert(!await page.evaluate(()=>quay.pivot.visible))
  await tap('rider');await run(1)
  assert(await page.evaluate(()=>quay.pivot.visible))
  const before=await page.evaluate(()=>quay.cam.position.x)
  await page.mouse.move(180,360);await page.mouse.down()
  await page.mouse.move(380,350,{steps:8});await page.mouse.up()
  await run(1)
  assert(await page.evaluate(x=>Math.abs(quay.cam.position.x-x)>1,before))
  await page.locator('[data-season=snow]').tap()
  await page.getByText(/Theme unavailable/).waitFor()
  assert(await page.locator('[data-season=day][aria-pressed=true]').isVisible())
  blockSnow=false
  const environments=new Set()
  for(const key of ['snow','desert','night','rain','day']){
   await page.locator('[data-season='+key+']').tap()
   await page.waitForSelector('[data-season='+key+'][aria-pressed=true]')
   await run(2)
   environments.add(await page.evaluate(()=>quay.scene.environment.uuid))
   assert.equal(await page.evaluate(()=>quay.particles.visible),['snow','rain'].includes(key))
   assert.equal(await page.evaluate(()=>quay.reflection.width>1),key==='rain')
   assert.equal(await colour(),finish)
  }
  assert.equal(environments.size,5)
  // With no saved setting, the same world bearing must persist while
  // the roadway changes direction. Test both steering directions before
  // opting into the original hands-free lap below.
  assert.equal(await page.evaluate(()=>quay.autoTurn),false)
  await tap('ride')
  const straight=await page.evaluate(()=>{
   const q=quay
   for(let i=0;i<500&&q.speed<12;i++)q.step(1/120)
   advance()
   const initial=q.mount.rotation.y
   for(let i=0;i<180;i++)q.step(1/120)
   advance()
   return [initial,q.mount.rotation.y,q.heading(q.progress),q.lane]
  })
  assert(Math.abs(straight[0]-straight[1])<1e-6)
  assert(Math.abs(straight[1]-straight[2])>.01&&Math.abs(straight[3])<6.89)
  for(const key of ['ArrowRight','ArrowLeft']){
   await tap('pause');await tap('again')
   await page.evaluate(()=>{for(let i=0;i<500&&quay.speed<12;i++)quay.step(1/120)})
   await page.keyboard.down(key)
   await page.evaluate(()=>{for(let i=0;i<30;i++)quay.step(1/120);advance()})
   await page.keyboard.up(key)
   const yaw=await page.evaluate(()=>quay.mount.rotation.y)
   assert(key==='ArrowRight'?yaw<straight[0]-.05:yaw>straight[0]+.05)
  }
  await page.evaluate(()=>{
   const session=vxSession()
   session.save.settings={...session.save.settings,autoTurn:true}
   session.persist()
  })
  await page.reload()
  await page.waitForSelector('[data-q=ride]')
  assert.equal(await page.evaluate(()=>quay.autoTurn),true)
  console.log('Quay manual heading, left, right and saved Auto Turn passed')
  await tap('ride');await run(2);await tap('pause');await tap('grid')
  assert.equal(await page.evaluate(()=>quay.stage),'grid')
  await tap('ride')
  await run(218)
  assert(await page.evaluate(()=>quay.speed>8))
  assert(await page.evaluate(()=>quay.wheels.every(w=>w.rotation.x>0)))
  await page.keyboard.down('ArrowRight')
  await run(15)
  await page.keyboard.up('ArrowRight')
  assert(await page.evaluate(()=>quay.lane>.1))
  await tap('pause')
  const distance=await page.evaluate(()=>quay.progress)
  await run(10)
  assert.equal(await page.evaluate(()=>quay.progress),distance)
  await tap('resume')
  await page.keyboard.down('ArrowDown')
  await run(30)
  await page.keyboard.up('ArrowDown')
  assert(await page.evaluate(()=>quay.speed<10))
  await page.evaluate(()=>{for(let i=0;i<12000&&quay.stage==='run';i++)quay.step(1/120)})
  assert.equal(await page.locator('.q-stop h2').innerText(),'FINISH')
  await tap('again')
  assert.equal(await page.evaluate(()=>quay.progress),0)
  await tap('pause');await page.locator('.q-stop [data-q=menu]').tap()
  await page.waitForSelector('.vx-go')
  assert(await page.locator('#game-back').isVisible())
  assert(!new URL(page.url()).searchParams.has('quay'))
  await page.locator('[data-vx=mode0]').tap()
  await page.locator('[data-vx=quay]').tap()
  await page.waitForSelector('[data-q=ride]')
  assert.equal(await colour(),finish)
  assert(await page.locator('#game-back').isHidden())
  assert.deepEqual(errors,[])
  // Each outage uses a fresh document so the previous decoded GLBs cannot mask it.
  async function outage(id,...files){
   loaded.clear()
   unavailable.clear()
   for(const file of files)unavailable.add(file)
   await page.goto(launch+'&case='+id+'#velocity-x')
  }
  if(staged){
   await outage('stock-offline',stock)
   await page.waitForSelector('[data-q=ride]')
   await expectBike(true)
   assert(!loaded.has(stock),'A valid Lance must not request the fallback')
   await outage('lance-offline',lance)
   await page.waitForSelector('[data-q=ride]')
   await expectBike(false)
   assert(loaded.has(lance)&&loaded.has(drive),'Missing Lance must load the two-part stock GLB')
   await tap('ride')
   await run(218)
   assert(await page.evaluate(()=>quay.speed>8&&quay.wheels.every(w=>w.rotation.x>0)))
   console.log('Quay TEST Lance without stock and stock fallback without Lance passed')
  }
  // Stock has one pack. TEST must exhaust both choices before offering Retry.
  await outage('pack-offline',...(staged?[lance,stock]:[stock]))
  await page.getByText('Retry',{exact:true}).first().waitFor({timeout:7000})
  for(const file of unavailable)assert(loaded.has(file),'Missing attempt to load '+file)
  assert.equal(await page.locator('.q-ride').count(),0)
  assert.equal(await page.locator('[data-q=ride]').count(),0)
  unavailable.clear()
  loaded.clear()
  await page.locator('.vq-load button').first().click()
  await page.waitForSelector('[data-q=ride]')
  await expectBike(staged)
  assert.deepEqual(errors,[])
  console.log('Strada finishes, orbit, themes, rig, input, lap, navigation and missing pack recovery passed')
 }finally{await browser.close()}
})()
