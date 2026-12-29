// Browser contract test only. Does not invoke a device, native SDK or real bridge.
// Run from the root. Pass an unused directory outside the checkout.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const dir=path.resolve(process.argv[2]), rel=path.relative(process.cwd(),dir)
assert(path.isAbsolute(rel)||rel.startsWith('..'+path.sep))
const gradle=fs.readFileSync('app/build.gradle.kts','utf8').split('val copyWebGames =')[1].split('androidComponents {')[0]
const names=Array.from(gradle.matchAll(/rootProject\.file\("web\/([\w.-]+)"\)/g),m=>m[1])
assert(names.includes('index.html')&&names.includes('vx-quay-light.js'))
fs.mkdirSync(dir)
const images={}
for(const name of names) {
  const file='web/'+name
  fs.copyFileSync(file,path.join(dir,name))
  if(/^vx-(forest|horizon|quay-.*)\.webp$/.test(name))
    images[name]='data:image/webp;base64,'+fs.readFileSync(file).toString('base64')
}
// Reproduce the Gradle texture embedding in disposable test output.
fs.appendFileSync(path.join(dir,'vx-quay-light.js'),'\n;window.vxQuayData.images='+JSON.stringify(images)+';\n')
const file=path.join(dir,'index.html'), source=fs.readFileSync(file,'utf8')
const anchor='const route=new Path2D()'
assert.equal(source.split(anchor).length,2)
fs.writeFileSync(path.join(dir,'fixture.html'),source.replace(anchor,
  'window.fixture={me,keys,bend,step(){tick(1/120)},state:()=>state};'+anchor))
;(async()=>{
  const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL})
  try {
    const page=await browser.newPage({offline:true,hasTouch:true,viewport:{width:844,height:390}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(()=>{
      window.samples={results:[],exits:0,contexts:[]}
      window.MiniPlayApp={result:s=>samples.results.push(JSON.parse(s)),exit:()=>samples.exits++}
      const Base=window.AudioContext
      window.AudioContext=class extends Base {
        constructor(...args) {super(...args); samples.contexts.push(this)}
      }
    })
    for(const fileName of ['index.html','fixture.html']){
      await page.goto(pathToFileURL(path.join(dir,fileName)).href+'#velocity-x')
      await page.locator('.vx-go').waitFor({timeout:45000})
      await page.locator('[data-vx=go]').tap()
      if(fileName==='index.html'){
        await page.waitForFunction(()=>Number(document.querySelector('.vx-meter span').textContent)>30)
        console.log('Offline original launch',await page.evaluate(()=>[navigator.onLine,document.querySelector('.vx-meter span').textContent,samples.contexts.map(c=>[c.state,c.sampleRate,c.currentTime])]))
        continue
      }
      const result=await page.evaluate(()=>{
        const {me:r,keys,bend,step,state}=fixture
        for(let i=0;i<2400&&state()!=='finish';i++){
          const turn=r.v*r.v*bend(r.s+6)*.16-r.dx*.8-r.x*2
          keys.clear()
          if(Math.abs(turn)>1) keys.add(turn>0?'right':'left')
          if(Math.abs(bend(r.s+14))<.005&&r.nitro>.2) keys.add('boost')
          for(let t=0;t<20;t++)step()
        }
        home()
        return {offline:!navigator.onLine,results:samples.results,exits:samples.exits,gates:r.gates,state:state()}
      })
      console.log(JSON.stringify(result))
      assert(result.offline && result.gates===9 && result.state==='finish')
      assert(result.results.length===1 && result.results[0].ms>0 && result.exits===1)
    }
    assert.deepEqual(errors,[])
    console.log('Offline and bridge stub PASS',names.length,'files',Object.keys(images).length,'embedded images')
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
