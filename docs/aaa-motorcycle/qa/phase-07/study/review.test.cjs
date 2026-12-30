// Offline Chrome exercise of the local study, never boot the site.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||'chrome'})
 try{
  console.log('Chrome',browser.version())
  for(const width of [1440,390]){
   const mobile=width<600
   const page=await browser.newPage({viewport:{width,height:mobile?844:900},deviceScaleFactor:mobile?3:1,hasTouch:mobile,isMobile:mobile,offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   await page.goto(pathToFileURL(path.resolve(process.argv[2],'Studio.html')).href)
   await page.waitForFunction(()=>!!window.review)
   async function press(id,n){
    const sel=page.locator('#'+id+(n===undefined?'':' button:nth-child('+(n+1)+')'))
    if(mobile)await sel.tap()
    else await sel.click()
   }
   const report=await page.evaluate(()=>{
    const {bikes,camera,world,renderer}=review
    return {visible:[...document.querySelectorAll('button')].filter(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}).length,
     buttons:document.querySelectorAll('button').length,bikes:bikes.length,bones:Object.keys(bikes[0].rig.bones).length,width:renderer.domElement.width,height:renderer.domElement.height}
   })
   console.log(width,report)
   assert.equal(report.visible,report.buttons)
   assert.equal(report.bikes,3)
   assert.equal(report.bones,54)
   if(process.argv[3])await page.screenshot({path:path.join(process.argv[3],'view-'+width+'.png')})
   await press('rider')
   assert(await page.evaluate(()=>review.bikes[0].rig.pivot.visible))
   await press('orbit')
   await page.waitForFunction(()=>review.state.orbit&&review.state.time>.1)
   await press('orbit')
   await press('motion')
   const frozen=await page.evaluate(()=>review.state.time)
   await page.waitForTimeout(120)
   assert.equal(frozen,await page.evaluate(()=>review.state.time))
   for(let i=0;i<5;i++){
    await press('paint',i)
    assert.equal(i,await page.evaluate(()=>review.state.paint))
   }
   for(const mode of [1,2,0]){
    await press('scene',mode)
    for(let i=0;i<6;i++){
     await press('angle',i)
     assert.deepEqual(await page.evaluate(()=>{
      const {state,bikes,world,camera}=review
      const m=bikes[0].rig.mount.getObjectByName('mirrorLeft')
      return [state.angle,state.mode,!!m.material.isShaderMaterial,world.children.filter(c=>c.name.startsWith('Port Meridian')).length,camera.projectionMatrix.elements.every(Number.isFinite)]
     }),[i,mode,i===5,mode?1:0,true])
    }
    if(mode===1){
     if(process.argv[3])await page.screenshot({path:path.join(process.argv[3],'view-pov-'+width+'.png')})
     await press('motion')
     await page.waitForFunction(()=>review.state.time>.35)
     await press('motion')
     const f=await page.evaluate(()=>{
      const {rig}=review.bikes[0]
      const measured=[]
      for(const t of [0,.5,1.5,3]){
       const {distance,velocity}=review.draw(t)
       const links=rig.lean.children.filter(m=>m.isInstancedMesh&&m.count===228)[0]
       measured.push({speed:velocity,front:rig.wheels[0].rotation.x*.302-distance,rear:rig.wheels[1].rotation.x*.329-distance,link:links.instanceMatrix.array[13],
        wrist:rig.bones.R_Hand.joint.quaternion.x,dive:rig.sprung.rotation.x})
      }
      return measured
     })
     assert(f.every(v=>Math.abs(v.front)<1e-6&&Math.abs(v.rear)<1e-6))
     for(const k of ['speed','dive','link','wrist'])assert(new Set(f.map(v=>v[k])).size>=2,k)
     console.log(width,'wheel travel, suspension, chain, wrist and speed OK')
    }
   }
   await press('angle',0)
   await page.mouse.move(width/2,410)
   await page.mouse.down()
   await page.mouse.move(width/2+74,416)
   await page.mouse.up()
   await page.mouse.wheel(0,-60)
   await page.waitForFunction(()=>review.state.zoom<1&&review.state.yaw<.8)
   await page.keyboard.press('h')
   assert(await page.evaluate(()=>document.body.classList.contains('clean')))
   await page.keyboard.press('Escape')
   assert.deepEqual(errors,[])
   await page.close()
   console.log(width,'18 views, five paints, orbit, rider, pause, drag, wheel, keyboard and offline checks OK')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
