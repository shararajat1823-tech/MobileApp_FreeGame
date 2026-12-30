// Phase 02 only. Local browser profiles, real page input and no production requests.
// From repo root: node tools/bike-audit/diagnostics/saves.cjs tabs|control|restart
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const os=require('node:os')
const root=path.resolve(__dirname,'../../../web')
const types={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',webmanifest:'application/manifest+json',woff2:'font/woff2',png:'image/png',webp:'image/webp',wav:'audio/wav'}
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost')
  const file=path.resolve(root,url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':''))
  if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
  fs.readFile(file,(err,buf)=>{
    if(err)return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':types[path.extname(file).slice(1)]||'application/octet-stream','Cache-Control':'no-cache'})
    res.end(buf)
  })
})
const action=process.argv[2]
const settings={viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true}
const options={channel:process.env.PLAYWRIGHT_CHANNEL}
const scores=page=>page.evaluate(()=>JSON.parse(localStorage.miniPlay||'{}'))
const board=page=>page.evaluate(()=>JSON.parse(localStorage['miniplay.2048.v1']))
const errors=[]
async function open(ctx,url){
  const page=await ctx.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://**/*',r=>r.abort())
  const response=await page.goto(url)
  return {page,response}
}
async function across(base) {
  const browser=await chromium.launch(options)
  try{
    const ctx=await browser.newContext({...settings,serviceWorkers:'block'})
    const {page:a}=await open(ctx,base+'/')
    await a.locator('main .card').first().waitFor()
    const {page:b}=await open(ctx,base+'/#reaction-test')
    await b.locator('#rx .go').click()
    await b.locator('#rx .panel.go').click({timeout:7000})
    await b.locator('#rx .panel.res .num').waitFor()
    const before=await scores(a)
    assert(before[7]>0)
    await a.bringToFront()
    if(action==='control')await a.reload()
    const cached=await a.evaluate(()=>({...records}))
    await a.goto(base+'/#2048')
    await a.locator('#tiles .grid').waitFor()
    const atOpen=await scores(a)
    await a.locator('#tiles').focus()
    await a.keyboard.press('ArrowLeft')
    await a.waitForFunction(()=>Object.hasOwn(JSON.parse(localStorage.miniPlay||'{}'),'2'))
    const after=await scores(a)
    console.log(JSON.stringify({action,before,cached,atOpen,after,errors}))
    assert.deepEqual(errors,[])
    assert.equal(atOpen[7],before[7],'Reaction best must survive 2048 opening save')
    assert.equal(after[7],before[7],'Reaction best must survive 2048 save')
  }finally{await browser.close()}
}
async function restart(base){
  const profile=fs.mkdtempSync(path.join(process.env.OUT||os.tmpdir(),'gwp-save-'))
  const launch=offline=>chromium.launchPersistentContext(profile,{...options,...settings,offline})
  const cells=[2,2,...Array(14).fill(0)]
  const first=await launch(false)
  let expected
  try{
    const {page}=await open(first,base+'/')
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
    await page.evaluate(cells=>{
      localStorage.miniPlay=JSON.stringify({5:42})
      localStorage['miniplay.2048.v1']=JSON.stringify({cells,score:0,prev:null,muted:true})
    },cells)
    await page.reload()
    await page.goto(base+'/#2048')
    await page.locator('#tiles .grid').waitFor()
    await page.locator('#tiles').focus()
    await page.keyboard.press('ArrowLeft')
    await page.waitForFunction(()=>JSON.parse(localStorage['miniplay.2048.v1']).score===4)
    expected=await board(page)
    assert(expected.prev)
    assert.equal((await scores(page))[5],42)
  }finally{await first.close()}
  const second=await launch(true)
  try{
    const {page,response}=await open(second,base+'/#2048')
    assert(response.fromServiceWorker())
    assert.equal(await page.evaluate(()=>navigator.onLine),false)
    await page.locator('#tiles .grid').waitFor()
    assert.deepEqual(await board(page),expected)
    const saved=await scores(page)
    assert.equal(saved[5],42)
    assert.equal(saved[2],4)
    await page.getByRole('button',{name:'Undo'}).click()
    assert.deepEqual((await board(page)).cells,cells)
    assert.deepEqual(errors,[])
    console.log(JSON.stringify({action,offline:true,serviceWorker:true,saved,undo:true}))
  }finally{await second.close()}
}
;(async()=>{
  assert(['tabs','control','restart'].includes(action))
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const base='http://127.0.0.1:'+server.address().port
  try{await (action==='restart'?restart:across)(base)}
  finally{server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
