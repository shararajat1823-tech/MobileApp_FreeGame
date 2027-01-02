// Local-only review harness. The original site and audit fixtures stay byte-identical.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {instrument,device,out,write}=require('../browser.cjs')
const root=path.resolve(__dirname,'../../../web')
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
const replace=(s,a,b)=>{ assert.equal(s.split(a).length,2,String(a));return s.replace(a,b) }
async function open({manual=true,vela=true,film=true,assisted=false,width=1280,height=720}={}){
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL,args:['--enable-precise-memory-info']})
 try{
  const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(/Shader Error|CONTEXT_LOST_WEBGL/.test(m.text()))errors.push(m.text())})
  let body=instrument(html,manual)
  if(vela)body=replace(body,'<head>','<head><script>window.GAMEWEPLAY_ENV="test"</script>')
  if(!manual){
   // Fix the initial native buffer in both arms. Never downscale for FPS.
   body=replace(body,'\n  pace(dt)\n','\n')
   if(!film)body=replace(body,'const postFX=tier>1','const postFX=false&&tier>1')
   body=replace(body,'r.pedal=action(\'brake\')?1:pad.brake',`$&
    if(r.pedal===1&&window.pressAt&&!window.appliedAt)window.appliedAt=performance.now()`)
  }
  await page.route('**/*',route=>{
   const u=new URL(route.request().url()),file=path.resolve(root,u.pathname.slice(1))
   if(u.origin!=='http://game.test')return route.abort()
   if(u.pathname==='/')return route.fulfill({body,contentType:'text/html; charset=utf-8'})
   return file.startsWith(root+path.sep)&&fs.statSync(file,{throwIfNoEntry:false})?.isFile()?route.fulfill({path:file}):route.abort()
  })
  await page.goto('http://game.test/#velocity-x',{waitUntil:'domcontentloaded'})
  await page.waitForSelector('.vx-go',{timeout:90000})
  if(assisted)await page.evaluate(()=>{
   if(audit.title!=='Skyline GP')throw Error('Phase 7 motion fixtures require Skyline GP')
   audit.settings.autoTurn=true
  })
  const meta=await page.evaluate(()=>{
   let tris=0,meshes=0
   vxFleet.bike.traverse(o=>{if(o.isMesh){tris+=(o.geometry.index||o.geometry.attributes.position).count/3;meshes++}})
   return {vela:!!vxFleet.bike.userData.vela,tris,meshes,firstDrawMs:window.firstDrawMs,readyMs:performance.now(),
    assets:performance.getEntriesByType('resource').filter(x=>/vx-(vela|quay-frame|quay-drive)\.js/.test(x.name)).map(x=>[x.name,x.startTime,x.duration,x.decodedBodySize])}
  })
  assert.equal(meta.vela,vela)
  const dev=await page.evaluate(device)
  if(!manual)assert.equal(dev.film,film)
  return {page,meta:{...meta,dev,chrome:browser.version()},finish:async()=>{await browser.close();assert.deepEqual(errors,[])}}
 }catch(e){await browser.close();throw e}
}
module.exports={open,out,write}
