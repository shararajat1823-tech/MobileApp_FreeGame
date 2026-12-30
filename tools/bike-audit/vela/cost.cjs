// Separate CPU attribution run. Never use these samples as render times.
// node tools/bike-audit/vela/cost.cjs OUT from either arm.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {instrument,write}=require('../browser.cjs')
const fixtures=require('../../../docs/aaa-motorcycle/qa/phase-00/runs.json').impacts
const replay=require('../diagnostics/replay.cjs')
const web=path.resolve(__dirname,'../../../web')
const html=fs.readFileSync(path.join(web,'index.html'),'utf8')
const anchor='const route=new Path2D()'
assert.equal(html.split(anchor).length,2)
const source=instrument(html,true).replace('<head>','<head><script>window.GAMEWEPLAY_ENV="test"</script>')
 .replace(anchor,`
  window.cost={}
  function observeCost(id,fn){
   return function(...args){
    const start=performance.now()
    const result=fn.apply(this,args)
    const ms=performance.now()-start
    const counter=window.cost[id]??={n:0,ms:0}
    counter.n++;counter.ms+=ms
    return result
   }
  }
  contactPair=observeCost('contactPair',contactPair)
  bodyStep=observeCost('bodyStep',bodyStep)
  tick=observeCost('tick',tick)
  for(const [j,r] of racers.entries()){
   for(const k of ['pose','recover','mountBike'])r.rig[k]=observeCost((j?'other.':'player.')+k,r.rig[k])
  }
  `+anchor)
async function run(){
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL})
 try{
  const page=await browser.newPage({viewport:{width:768,height:432},serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',route=>{
   const u=new URL(route.request().url()),file=path.resolve(web,u.pathname.slice(1))
   if(u.origin!=='http://game.test')return route.abort()
   if(u.pathname==='/')return route.fulfill({body:source,contentType:'text/html; charset=utf-8'})
   return file.startsWith(web+path.sep)&&fs.statSync(file,{throwIfNoEntry:false})?.isFile()?route.fulfill({path:file}):route.abort()
  })
  await page.goto('http://game.test/#velocity-x',{waitUntil:'domcontentloaded'})
  await page.waitForSelector('.vx-go',{timeout:45000})
  await page.evaluate(replay,{fixtures,observe:false})
  const groups={drive:480,sharp:312,'impact-left':1406,'impact-right':1406,'wall-right':901,'wall-left':901,rear:1405,lateral:975}
  const rows=[]
  for(let pass=0;pass<4;pass++)for(const [name,count] of Object.entries(groups)){
   const values=await page.evaluate(({name,count})=>{
    trial.seed(name)
    window.cost={}
    trial.advance(count)
    return window.cost
   },{name,count})
   if(pass)rows.push({pass,name,count,values})
  }
  const summary={}
  for(const r of rows)for(const [k,{n,ms}] of Object.entries(r.values)){
   const v=summary[k]??={n:0,ms:0}
   v.n+=n;v.ms+=ms
  }
  for(const v of Object.values(summary))v.meanMicroseconds=v.ms*1000/v.n
  write('cpu.json',{chrome:browser.version(),groups,summary,rows})
  console.log(summary)
  assert(summary.tick.n&&summary.contactPair.n&&summary.bodyStep.n&&summary['player.pose'].n&&summary['player.recover'].n)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
