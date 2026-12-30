// node launch.cjs NEW_OUTPUT STAGED_TEST_DIR (or --public instead)
// Real menu controls, no app hooks or changes to localStorage outside the UI.
'use strict'
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright')
const assert=require('node:assert/strict'),sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const [,,dest,site]=process.argv
if(!dest||!site)throw Error('Supply an output directory and staged TEST folder or --public')
fs.mkdirSync(dest)
const live=site==='--public',root=path.resolve(site)
const origin=live?'https://gameweplay.com':'http://127.0.0.1:18144'
const names=['Lance','Strada','Vortex','Marina','Phantom']
const report={screens:[],errors:[],started:new Date().toISOString()}
const save=()=>fs.writeFileSync(path.join(dest,'audit.json'),JSON.stringify(report,null,1)+'\n')
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 report.chrome=browser.version()
 try{
  const p=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:2,reducedMotion:'reduce',serviceWorkers:'block'})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(/shader error|WebGL.*INVALID|TypeError:|ReferenceError:/i.test(m.text()))report.errors.push(m.text())})
  await p.route('**/*',r=>{
   const u=new URL(r.request().url())
   if(u.origin!==origin||!u.pathname.startsWith('/test/')||r.request().method()!=='GET')return r.abort()
   if(live)return r.continue()
   const f=path.resolve(root,u.pathname.slice(6)||'index.html')
   return f.startsWith(root+path.sep)&&fs.statSync(f,{throwIfNoEntry:false})?.isFile()?r.fulfill({path:f}):r.abort()
  })
  const response=await p.goto(origin+'/test/#velocity-x',{waitUntil:'domcontentloaded'})
  report.index=sha(await response.body())
  const ready=async()=>{
   await p.locator('.vx-pit .vx-machine').waitFor()
   await p.locator('.vx-boot').waitFor({state:'hidden'})
   assert.equal(await p.evaluate(()=>window.GAMEWEPLAY_ENV),'test')
  }
  const button=id=>p.locator('[data-vx="'+id+'"]')
  const tap=async id=>{await button(id).click();await p.mouse.move(1,1)}
  const frame=async(name,angle)=>{
   await p.waitForTimeout(450)
   const buffer=await p.locator('.vx-world').evaluate(e=>{
    const gl=e.getContext('webgl2')||e.getContext('webgl')
    return [gl.drawingBufferWidth,gl.drawingBufferHeight]
   })
   const file=name+'-'+angle+'.png'
   const png=await p.screenshot({path:path.join(dest,file)})
   const pixels=[png.readUInt32BE(16),png.readUInt32BE(20)]
   report.screens.push({name,file,buffer,pixels,sha256:sha(png)})
   save()
   if(angle!=='race'){
    assert.deepEqual(buffer,[3840,2160])
    assert.deepEqual(pixels,buffer)
   }
   console.log(file,buffer)
  }
  await ready()
  await tap('settings')
  for(let i=0;i<5&&await button('render').locator('b').textContent()!=='Ultra';i++)await tap('render')
  assert.equal(await button('render').locator('b').textContent(),'Ultra')

  await tap('back')
  await ready()
  for(const [i,name] of names.entries()){
   if(i)await tap('nextbike')
   assert.equal(await p.locator('.vx-machine strong').textContent(),name)
   for(const [id,view] of [['angle0','front'],['angle2','rear']]){
    await tap(id)
    await frame(name,view)
   }
  }
  // Every edition must enter a moving race and remain selected after a reload.
  await p.setViewportSize({width:844,height:390})
  for(const [i,name] of names.entries()){
   await tap('nextbike')
   assert.equal(await p.locator('.vx-machine strong').textContent(),name)
   await tap('go')
   await p.waitForFunction(()=>Number(document.querySelector('.vx-meter span')?.textContent)>12)
   await frame(name,'race')
   await p.reload({waitUntil:'domcontentloaded'})
   await ready()
   assert.equal(await p.locator('.vx-machine strong').textContent(),names[i])
  }
  assert.deepEqual(report.errors,[])
  console.log('PASS 10 Ultra views, 5 race starts and reloads')
 }finally{save();await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
