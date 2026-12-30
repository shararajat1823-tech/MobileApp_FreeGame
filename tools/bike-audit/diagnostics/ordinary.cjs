// Uninstrumented, local-only smoke test. Never reseed storage on navigation.
const assert=require('node:assert/strict')
const {run,write}=require('../browser.cjs')
assert.notEqual(process.env.MOTO_LOW,'1','Disable the per-navigation save initializer')
run(async open=>{
  const {page,meta}=await open({mode:'smoke',width:844,height:390,touch:true})
  const key='gameweplay.velocity.v1'
  const checkOff=async()=>assert.deepEqual(await page.evaluate(()=>
    ['probe','trial','audit','mechanical'].filter(k=>k in window)),[])
  await checkOff()
  await page.evaluate(()=>{
    localStorage.miniPlay=JSON.stringify({1:123})
  })
  await page.locator('[data-vx=paint2]').tap()
  const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const save=await read()
  assert.equal(save.mods[0].paint,0x065af5)
  await page.locator('[data-vx=go]').tap()
  await page.waitForFunction(()=>Number(document.querySelector('#vx .vx-meter span')?.textContent)>5)
  await checkOff()
  const routes={snake:'#snake','2048':'#tiles','tic-tac-toe':'#ttt','velocity-x':'.vx-go'}
  for (const [slug,selector] of Object.entries(routes)) {
    await page.goto('http://game.test/index.html?check='+slug+'#'+slug,{waitUntil:'domcontentloaded'})
    await page.locator(selector).first().waitFor({state:'attached',timeout:240000})
    assert.equal(await page.evaluate(()=>location.hash),'#'+slug)
    await checkOff()
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.miniPlay)[1]),123)
    assert.equal((await read()).mods[0].paint,save.mods[0].paint)
    console.log(slug,'mounted, progress retained, diagnostics absent')
  }
  write('ordinary.json',{meta,routes,paint:save.mods[0].paint})
}).catch(e=>{console.error(e);process.exitCode=1})
