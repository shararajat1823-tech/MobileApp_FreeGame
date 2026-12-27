// Run in the same Node environment as the Playwright suite.
const fs=require('node:fs')
const path=require('node:path')
const os=require('node:os')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../..')
const run=(file,...args)=>execFileSync(file,args,{cwd:root,stdio:'inherit'})
module.exports=async function verifyArcade(browser,url){
 if(process.env.GITHUB_ACTIONS){
  run('npm','run','lint')
  run('npm','run','typecheck')
 }
 const out=fs.mkdtempSync(path.join(os.tmpdir(),'gwp-stage-'))
 try{
  run(process.execPath,'tools/build-site.mjs','web','fixture',path.join(out,'output'),'web','preview')
  const preview=fs.readFileSync(path.join(out,'output/test/index.html'),'utf8')
  assert(preview.includes('noindex,nofollow'))
  assert(preview.includes('arcade.js'))
  assert(fs.existsSync(path.join(out,'output/test/covers.webp')))
 }finally{fs.rmSync(out,{recursive:true,force:true})}
 await captureArcade(browser,url)
 await checkTerrace(browser,url)
}
async function checkTerrace(browser,url){
 const view=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'})
 await view.route('https://**/*',r=>r.abort())
 const errors=[]
 view.on('pageerror',e=>errors.push(e.message))
 view.setDefaultTimeout(4500)
 try{
  await view.goto(url+'/?beat=2-1200')
  const dialog=view.locator('.ax-panel[open]')
  assert.match(await dialog.innerText(),/Beat 1200 pts/)
  await dialog.locator('input').fill('Sam <b>7</b>')
  await dialog.getByText('Save on my leaderboard').click()
  assert.match(await dialog.innerText(),/Sam <b>7<\/b>/)
  assert(!view.url().includes('beat='))
  const close=()=>dialog.getByRole('button',{name:'Close',exact:true}).click()
  await close()
  await view.locator('.ax-daily').click()
  const first=await dialog.locator('.ax-mini').first().innerText()
  await dialog.getByText(/^Swap /).first().click()
  assert.notEqual(await dialog.locator('.ax-mini').first().innerText(),first)
  await close()
  const bonus=await view.evaluate(()=>{
   const {tasks}=playerProfile.read()
   for(const id of tasks){playerProfile.finish(id,{});playerProfile.finish(id,{})}
   return playerProfile.read().bonus
  })
  assert.equal(bonus,60)
  await view.reload()
  assert.match(await view.locator('.ax-daily').innerText(),/3 \/ 3/)
  await view.locator('[data-view="cup"]').click()
  await dialog.getByText('Customise your terrace').click()
  await dialog.getByText('Lavender dawn').click()
  await view.reload()
  assert.equal(await view.locator('main').getAttribute('data-terrace'),'1')
  await view.locator('[data-view="people"]').click()
  await dialog.getByText('Weekly Ludo cup').click()
  for(let i=0;i<4;i++)await dialog.locator('input').nth(i).fill('Guest '+i)
  await dialog.getByText('Create bracket').click()
  for(let i=0;i<3;i++)await dialog.locator('.ax-option:enabled').first().click()
  assert.equal(await dialog.getByText(/🏆/).count(),3)
  await dialog.getByText('Undo last result').click()
  assert.equal(await dialog.getByText(/🏆/).count(),2)
  await close()
  await view.goto(url+'/?beat=2-invalid')
  assert.equal(await dialog.count(),0)
  assert.deepEqual(errors,[])
 }finally{await view.close()}
}
async function captureArcade(browser,url){
 for(const [width,height] of [[390,844],[820,1060],[1440,960],[320,640],[844,390]]){
  const view=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'})
  await view.route('https://**/*',r=>r.abort())
  if(width===390)await view.addInitScript(()=>localStorage.setItem('gwp.test.arcade.theme','"dark"'))
  await view.goto(url)
  await view.evaluate(()=>document.fonts.ready)
  assert.equal(await view.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(255, 255, 255)')
  assert.equal(await view.locator('.ax-die').evaluate(el=>getComputedStyle(el).animationName),'none')
  const jpg=await view.screenshot({type:'jpeg',quality:69})
  if((process.env.GITHUB_HEAD_REF==='feature/arcade-hub-redesign'||process.env.ARCADE_CAPTURE)&&[390,820,1440].includes(width))for(const chunk of jpg.toString('base64').match(/.{1,3000}/g))console.log('VIEW'+width+' '+chunk)
  console.log('Viewport',width,await view.evaluate(()=>document.documentElement.scrollWidth))
  assert.equal(await view.evaluate(()=>document.documentElement.scrollWidth),width)
  await view.getByRole('searchbox').fill('2048')
  assert.equal(await view.locator('.list .card:visible').count(),1)
  for(const term of ['motorcycle','bike','Velocity X','Moto Apex']){
   await view.getByRole('searchbox').fill(term)
   assert.deepEqual(await view.locator('.list .card:visible .ax-title').allTextContents(),['Moto Apex'])
  }
  await view.getByRole('searchbox').fill('')
  await view.locator('.ax-filters button').filter({hasText:'Puzzle'}).click()
  assert.equal(await view.locator('.list .card:visible').count(),4)
  await view.getByRole('button',{name:'Use dark theme'}).click()
  await view.locator('[data-view="cup"]').click()
  await view.getByRole('heading',{name:'Achievements'}).waitFor({timeout:3000})
  await view.getByRole('button',{name:'Close',exact:true}).click()
  await view.locator('[data-view="people"]').click()
  const gallery=view.locator('.ax-gallery-grid')
  assert.deepEqual(await gallery.locator('strong').allTextContents(),['Ludo','Royal Chess','Arrow Escape','Snakes & Ladders','Moto Apex'])
  assert.deepEqual(await gallery.locator('small').allTextContents(),['2–4 players','2 players','2–4 players','2–4 players','2–4 players'])
  assert(await gallery.locator('button, strong').evaluateAll(items=>items.every(b=>b.scrollWidth<=b.clientWidth+1)))
  assert(await view.locator('.ax-gallery-voice').isVisible())
  for(const selector of ['.ax-panel','.ax-social']){
   const choices=await view.locator(selector+' .ax-mini').allTextContents()
   assert.equal(choices.length,5)
   assert(choices.some(s=>s.includes('Royal Chess'))&&choices.some(s=>s.includes('Arrow Escape')))
  }
  await view.getByRole('button',{name:'Close',exact:true}).click()
  await view.reload()
  await view.getByRole('button',{name:'Use light theme'}).waitFor({timeout:3000})
  assert.equal(await view.evaluate(()=>document.documentElement.scrollWidth),width)
  if(width===390){
   for(const join of [true,false]){
    await view.locator('.ax-social h2 button').click()
    const tabs=view.locator('.ax-modes button')
    await tabs.last().click()
    if(!join)await tabs.first().click()
    assert.equal(await tabs.nth(+join).getAttribute('aria-pressed'),'true')
    await gallery.locator(join?'[data-game="12"]':'[data-game="11"]').click()
    await view.locator('#friends form').waitFor()
    assert.equal(await view.locator('#friends .game').textContent(),join?'Royal Chess':'Arrow Escape')
    assert.equal(await view.locator('#friends .code-field').isVisible(),join)
    await view.locator('#game-back').click()
    await view.locator('.ax-social').waitFor()
   }
  }
  await view.close()
 }
}
