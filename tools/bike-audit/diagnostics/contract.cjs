// Simulate a disconnected browser with the Android asset allowlist. No native claim.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {instrument,write}=require('../browser.cjs')
const {createHash}=require('node:crypto')
const root=path.resolve(__dirname,'../../..')
const allow=fs.readFileSync(path.join(root,'app/build.gradle.kts'),'utf8')
  .split('val copyWebGames =')[1].split('androidComponents {')[0]
const names=Array.from(allow.matchAll(/rootProject\.file\("web\/([\w.-]+)"\)/g),m=>m[1])
const bundle=new Map(names.map(n=>[n,fs.readFileSync(path.join(root,'web',n))]))
const images={}
for (const [name,bytes] of bundle) {
  if (/^vx-(forest|horizon|quay-.*)\.webp$/.test(name)) images[name]='data:image/webp;base64,'+bytes.toString('base64')
}
bundle.set('vx-quay-light.js',bundle.get('vx-quay-light.js')+'\n;window.vxQuayData.images='+JSON.stringify(images)+';')
const html=bundle.get('index.html').toString()
assert(!html.includes('window.probe') && !html.includes('window.trial') && !html.includes('window.audit='))
bundle.set('index.html',instrument(html,true))
async function check() {
  const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL})
  try {
    const page=await browser.newPage({offline:true,serviceWorkers:'block',hasTouch:true,viewport:{width:844,height:390}})
    const base='http://game.test/',errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(()=>{
      window.received={results:[],exits:0}
      window.MiniPlayApp={result:s=>received.results.push(JSON.parse(s)),exit:()=>received.exits++}
    })
    await page.route('**/*',route=>{
      const url=new URL(route.request().url()), name=url.pathname.slice(1)
      if (!url.href.startsWith(base)||!bundle.has(name)) return route.abort()
      const type=({js:'application/javascript',html:'text/html',webp:'image/webp'})[name.split('.').at(-1)]
      return route.fulfill({contentType:type,body:bundle.get(name)})
    })
    await page.goto(base+'index.html#velocity-x',{waitUntil:'domcontentloaded'})
    await page.waitForSelector('.vx-go')
    const report={files:bundle.size,embedded:Object.keys(images).length,chrome:browser.version(),
      htmlSha256:createHash('sha256').update(html).digest('hex')}
    const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gameweplay.velocity.v1')))
    const tap=cmd=>page.locator('[data-vx="'+cmd+'"]').tap()
    report.initial=await page.evaluate(()=>[location.hash,navigator.onLine,!!window.probe,!!window.trial])
    assert.deepEqual(report.initial,['#velocity-x',false,false,false])
    await tap('paint2')
    report.paint=(await read()).mods[0].paint
    assert.equal(report.paint,0x065af5)
    await tap('go')
    await page.evaluate(()=>audit.step(620))
    await page.keyboard.down('ArrowLeft')
    await page.keyboard.down('Shift')
    report.input=await page.evaluate(()=>{
      audit.step(36)
      return {state:audit.status,roll:audit.me.roll,nitro:audit.me.nitro}
    })
    assert(report.input.state==='race' && report.input.roll>0 && report.input.nitro<1)
    await page.keyboard.up('Shift')
    await page.keyboard.up('ArrowLeft')
    await page.keyboard.down('Space')
    assert(await page.evaluate(()=>{const v=audit.me.v; audit.step(40); return v>audit.me.v}))
    await page.keyboard.up('Space')
    await page.keyboard.press('Escape')
    assert(await page.evaluate(()=>{const t=audit.sim; audit.step(240); return audit.status==='pause' && t===audit.sim}))
    await page.keyboard.press('Escape')
    report.final=await page.evaluate(()=>{
      const a=audit, r=a.me
      for(let i=0;i<2400&&a.status!=='finish';i++) {
        const turn=r.v*r.v*a.bend(r.s+6)*.16-r.dx*.8-r.x*2
        a.keys.clear()
        if (Math.abs(turn)>1) a.keys.add(turn>0?'right':'left')
        if (Math.abs(a.bend(r.s+14))<.005 && r.nitro>.2) a.keys.add('boost')
        a.step(20)
      }
      a.step(240)
      home()
      return {state:a.status,gates:r.gates,...received}
    })
    const {state,gates,results,exits}=report.final
    write('contract.json',report)
    assert(state==='finish' && gates===9 && results.length===1 && exits===1)
    assert(results[0].game===13 && results[0].ms>0)
    assert.equal((await read()).mods[0].paint,report.paint)
    assert.deepEqual(errors,[])
    console.log('Offline route, keyboard, touch, pause, save and result contract PASS',report)
  } finally {await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
