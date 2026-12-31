// Disposable browser-only compatibility audit of the real, unchanged file route.
// No physical WebView, OS signing, or simultaneous-writer claim.
const assert=require('node:assert/strict'),{chromium}=require('playwright')
const {pathToFileURL}=require('node:url'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch()
 const key='miniplay.2048.v1'
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},offline:true,reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
   window.calls=[]
   window.MiniPlayApp={result:s=>calls.push(JSON.parse(s)),exit:()=>calls.push('exit')}
  })
  await p.goto(pathToFileURL(path.join(__dirname,'../../web/index.html')).href+'#2048')
  await p.locator('#tiles .grid').waitFor()
  const read=()=>p.evaluate(k=>JSON.parse(localStorage[k]),key)
  const seed=async obj=>{
   await p.evaluate(({obj,key})=>{
    localStorage[key]=JSON.stringify(obj)
    localStorage.miniPlay=JSON.stringify({2:20000,7:499})
    localStorage['unrelated.record']='preserve'
    play(2)
   },{obj,key})
  }
  assert.equal((await read()).cells.filter(Boolean).length,2)
  assert.doesNotMatch(await p.locator('#tiles').innerText(),/miniplay/i)
  const legacy={cells:[1024,1024,...Array(14).fill(0)],score:18720,muted:true,prev:null}
  await seed(legacy)
  assert.deepEqual((await read()).cells,legacy.cells)
  assert.equal((await read()).reported,false)
  await p.locator('#tiles .hint').click()
  assert.equal((await read()).score,18720)
  await p.locator('#tiles').press('ArrowLeft')
  assert.deepEqual(await p.evaluate(()=>calls),[{game:2,score:20768,won:true}])
  const won=await read()
  assert.equal(won.cells[0],2048)
  assert.equal(won.reported,true)
  assert.deepEqual(won.prev.cells,legacy.cells)
  assert.equal(await p.locator('#tiles .current-goal strong').textContent(),'4,096')
  await p.reload()
  await p.locator('#tiles .grid').waitFor()
  assert.deepEqual(await read(),won)
  assert.equal(await p.locator('#tiles .crown').getAttribute('data-tier'),'Bronze')
  assert.equal(await p.locator('#tiles dialog[open]').count(),0)
  await p.locator('#tiles .current-goal').click()
  await p.keyboard.press('ArrowDown')
  await p.getByRole('button',{name:'Back to board'}).click()
  assert.deepEqual(await read(),won)
  await p.locator('#tiles .undo').click()
  assert.deepEqual((await read()).cells,legacy.cells)
  await p.locator('#tiles').press('ArrowLeft')
  assert.deepEqual(await p.evaluate(()=>calls),[])
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.miniPlay)),{2:20768,7:499})
  assert.equal(await p.evaluate(()=>localStorage['unrelated.record']),'preserve')
  await p.getByRole('button',{name:'Keep playing'}).click()
  await p.locator('#game-back').click()
  assert.deepEqual(await p.evaluate(()=>calls),['exit'])
  assert.deepEqual(errors,[])
  console.log('PASS · offline file route, legacy board, score, goal, hint, crown, reported, Undo, unrelated data, mock result and exit')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
