// Desktop file-layout probe only. Simulate Gradle's TEST copy and WebView bridge.
// node tools/bike-audit/vela/file.test.cjs OUT
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const {instrument,out,write}=require('../browser.cjs')
const root=path.resolve(__dirname,'../../..')
const dir=fs.mkdtempSync(path.join(out,'android-'))
async function main(){
 const files=Array.from(fs.readFileSync(path.join(root,'app/build.gradle.kts'),'utf8')
  .matchAll(/rootProject\.file\("web\/([^"]+)"\)/g),m=>m[1])
 for(const name of files){
  assert.equal(path.basename(name),name)
  fs.copyFileSync(path.join(root,'web',name),path.join(dir,name))
 }
 const pictures=files.filter(f=>/^vx-(forest|horizon|quay-.*)\.webp$/.test(f))
 const images=Object.fromEntries(pictures.map(n=>[n,'data:image/webp;base64,'+fs.readFileSync(path.join(dir,n)).toString('base64')]))
 assert(files.includes('vx-vela.js')&&pictures.length>2)
 fs.appendFileSync(path.join(dir,'vx-quay-light.js'),'\n;window.vxQuayData.velaTest=true;window.vxQuayData.images='+JSON.stringify(images)+';\n')
 const file=path.join(dir,'index.html')
 fs.writeFileSync(file,instrument(fs.readFileSync(file,'utf8'),true))
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL})
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(/Shader Error|CONTEXT_LOST_WEBGL/.test(m.text()))errors.push(m.text())})
  await page.addInitScript(()=>{
   window.calls={results:[],exits:0}
   window.MiniPlayApp={result:x=>calls.results.push(JSON.parse(x)),exit:()=>calls.exits++}
  })
  await page.goto(pathToFileURL(file).href+'#velocity-x')
  await page.waitForSelector('.vx-go',{timeout:45000})
  const result=await page.evaluate(()=>{
   const a=audit,r=a.me,b=r.rig,arm=r.bike.getObjectByName('Vela_Arm')
   const poses=[]
   for(const steer of [-.15,0,.15])for(const lean of [-.75,0,.75])for(let j=0;j<=4;j++)for(const brake of [0,1]){
    b.follow(steer)
    b.pose(lean,j/4,brake,0)
    poses.push([steer,lean,j/4,brake,...[1,-1].map(s=>1000*b.bones[s>0?'L_Hand':'R_Hand'].goal.distanceTo(b.grip(s)))])
   }
   const q=arm.rotation.x
   b.sprung.position.y-=.02;b.follow(.1)
   const change=arm.rotation.x-q
   b.sprung.position.y+=.02;b.follow(0)
   b.roll(3.02,3.29)
   return {vela:b.vela,grid:!!vxFleet.grid.userData.vela,poses,change,rotation:b.wheels.map(o=>o.rotation.x),
    axles:b.wheels.map(o=>o.position.y),bones:Object.keys(b.bones).length,lights:!!b.brakeLight,images:!!vxARM&&!!vxSurface}
  })
  write('file-rig.json',result)
  assert(result.vela&&!result.grid&&result.lights&&result.images)
  assert.equal(result.bones,54)
  assert.equal(result.poses.length,90)
  const peak=Math.max(...result.poses.flatMap(t=>t.slice(4)))
  console.log('90 pose peak wrist residual mm',peak)
  assert(peak<.001)
  assert(result.rotation.every(x=>Math.abs(x-10)<1e-6))
  assert.deepEqual(result.axles,[.302,.329])
  assert(Math.abs(result.change)>.0001)
  const end=await page.evaluate(()=>{
   audit.begin(false);audit.step(520);audit.keys.add('gas');audit.step(60000);audit.draw(0)
   const result={gates:audit.me.gates,state:audit.status}
   home()
   return {...result,...calls}
  })
  write('file-finish.json',end)
  assert.equal(end.gates,9)
  assert.equal(end.results.length,1)
  assert.equal(end.results[0].game,13) // WebGameScreen.kt maps index 13 to GameIds.VELOCITY.
  assert.equal(end.exits,1)
  assert.deepEqual(errors,[])
  console.log('Offline TEST file fixture, rig, 9 gates, one result and exit OK')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
