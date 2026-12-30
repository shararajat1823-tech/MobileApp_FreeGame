const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright')
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const out=process.argv[3],frames=[]
const fps=30
const shots=[
 [120,{mode:0,angle:0,paint:0},.569,1.079,.17,.221,.98,.93],
 [60,{mode:0,angle:3,paint:0},.69,1.46,.009,.144,.86,.968],
 [60,{mode:0,angle:4,paint:2},1.563,2.18,.182,.088,.911,.844],
 [120,{mode:1,angle:0,paint:0},.392,.77,.085,.004,.95,.924],
 [90,{mode:1,angle:2,paint:0},2.935,2.74,.033,.117,.955,.89],
 [120,{mode:1,angle:5,paint:4},0,0,0,0,1,1],
 [120,{mode:2,angle:0,paint:2},.84,.31,.044,.088,.91,.967]
]
;(async()=>{
 fs.mkdirSync(out,{recursive:true})
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||'chrome'})
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1920,height:1080}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(pathToFileURL(path.resolve(process.argv[2],'Studio.html')).href+'#capture')
  await page.waitForFunction(()=>!!window.review)
  let running=0
  for(const [count,view,...poses] of shots){
   for(let i=0;i<count;i++){
    const u=i/(count-1),interpolate=k=>poses[k]+(poses[k+1]-poses[k])*(.45*u+.55*u*u*(3-2*u))
    const config={...view,time:running/fps,yaw:interpolate(0),pitch:interpolate(2),zoom:interpolate(4)}
    const [metrics,data]=await page.evaluate(params=>{
     const metrics=window.review.set(params)
     return [metrics,document.getElementById('screen').toDataURL('image/jpeg',.965).split(',')[1]]
    },config)
    assert.deepEqual(errors,[])
    assert.deepEqual(metrics.dimensions,[1920,1080])
    assert(data.length>12000)
    fs.writeFileSync(path.join(out,String(frames.length).padStart(4,'0')+'.jpg'),Buffer.from(data,'base64'))
    if(view.mode)running++
    frames.push({config,metrics})
    if(!(frames.length%30))console.log(frames.length)
   }
  }
  fs.writeFileSync(path.join(out,'frames.json'),JSON.stringify({browser:browser.version(),fps,frames})+'\n')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
