// Isolated Playwright fixtures. No hook, endpoint or debug flag ships in web/.
const {chromium} = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const {createHash} = require('node:crypto')
const root = path.resolve(__dirname, '../../web')
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
const commit = execFileSync('git',['rev-parse','HEAD'], {cwd:root,encoding:'utf8'}).trim()
const out = process.argv[2]
assert(out, 'Supply an output directory outside the checkout')
fs.mkdirSync(out, {recursive:true})
const write = (name, data) => fs.writeFileSync(path.join(out,name), JSON.stringify(data,null,2)+'\n')

function instrument(html, manual) {
  // As in velocity-browser.test.cjs, only change the document in the test tab.
  const anchor = 'const route=new Path2D()'
  assert.equal(html.split(anchor).length, 2, 'Moto Apex instrumentation anchor changed')
  if (manual) {
    const start=html.indexOf('function vxRace('), end=html.indexOf('async function vxQuay()')
    assert(start>=0 && end>start)
    html=html.slice(0,start)+html.slice(start,end).replaceAll('raf=requestAnimationFrame(frame)', 'void 0')+html.slice(end)
  } else {
    html=html.replace('frame(last)}','frame(last);window.firstDrawMs=performance.now()}')
      .replace('while(acc>=1/120){tick(1/120);acc-=1/120}', match =>
        'const tickStart=performance.now();'+match+';window.tickCost=performance.now()-tickStart')
  }
  return html.replace(anchor, `
   window.audit={
    renderer,scene,camera,me,racers,keys,begin,track,title,bend,length,limits,settings,tier,filtering,
    asphalt:reflectors[0],drive,resetGrid,
    get status(){return state},get sim(){return elapsed},get quality(){return quality},
    get film(){return useFilm},get studio(){return studio},
    // Rebase the test clock to avoid losing a tick to rounding when adding
    // 1000/30 to different navigation timestamps on local and TEST.
    draw(ms){last=0;frame(ms)},step(n){while(n-->0)tick(1/120)}
   }
   `+anchor)
}

function device() {
  const a=window.audit, gl=a.renderer.getContext()
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  return {
    version:THREE.REVISION, api:gl.getParameter(gl.VERSION),
    gpu:ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
    viewport:[innerWidth,innerHeight], dpr:devicePixelRatio,
    css:[a.renderer.domElement.clientWidth,a.renderer.domElement.clientHeight],
    buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight], quality:a.quality, film:a.film,
    track:a.title, lengthM:a.length, preset:a.settings.render, tier:a.tier, anisotropy:a.filtering,
    maxAnisotropy:a.renderer.capabilities.getMaxAnisotropy(), racers:a.racers.length,
    seeds:a.racers.map(r=>r.seed), context:gl.getContextAttributes()
  }
}

async function run(fn) {
  const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL,
    args:['--enable-precise-memory-info']})
  const errors=[]
  async function open({mode='manual',remote=false,width=1280,height=720,touch=false}={}) {
    const page=await browser.newPage({viewport:{width,height},hasTouch:touch,serviceWorkers:'block'})
    const base=remote?'https://gameweplay.com/test/':'http://game.test/'
    const local=fs.readFileSync(path.join(root,'index.html'),'utf8')
    const meta={commit, url:base+'#velocity-x',mode,chrome:browser.version(),assets:{}}
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(/Shader Error|CONTEXT_LOST_WEBGL/.test(m.text()))errors.push(m.text())})
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url())
      if(!url.href.startsWith(base))return route.abort()
      if(remote && mode==='smoke')return route.continue()
      const name=url.pathname.slice(new URL(base).pathname.length)||'index.html'
      const file=path.resolve(root,name)
      if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return route.abort()
      const response=remote?await route.fetch():null
      const bytes=response?await response.body():fs.readFileSync(file)
      if(name==='index.html') {
        const html=bytes.toString()
        const source=s=>s.slice(s.indexOf('// Moto Apex — load'),s.indexOf('async function vxQuay()'))
        meta.raceSHA256=sha256(source(html))
        assert.equal(meta.raceSHA256,sha256(source(local)),'TEST game differs from local')
        const body=mode==='smoke'?html:instrument(html,mode==='manual')
        return route.fulfill({body,contentType:'text/html; charset=utf-8'})
      }
      if(/^(vx-|velocity-glb|three-)/.test(name)){
        meta.assets[name]={bytes:bytes.length,sha256:sha256(bytes)}
        if(remote)assert.equal(sha256(bytes),sha256(fs.readFileSync(file)),name)
      }
      return response?route.fulfill({response,body:bytes}):route.fulfill({path:file})
    })
    await page.goto(meta.url,{waitUntil:'domcontentloaded'})
    await page.waitForSelector('.vx-go',{timeout:45000})
    if(mode!=='smoke')meta.device=await page.evaluate(device)
    if(remote)assert.equal(await page.locator('#gwp-test-badge').textContent(),'TEST')
    return {page,meta,click:cmd=>page.locator('[data-vx="'+cmd+'"]').click()}
  }
  try {
    await fn(open)
    assert.deepEqual(errors,[])
  } finally {await browser.close()}
}
module.exports={run,write,out,device,instrument}
