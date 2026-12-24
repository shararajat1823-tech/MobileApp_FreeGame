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
}
async function captureArcade(browser,url){
 for(const [width,height] of [[390,844],[820,1060],[1440,960],[320,640],[844,390]]){
  const view=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'})
  await view.route('https://**/*',r=>r.abort())
  await view.goto(url)
  await view.evaluate(()=>document.fonts.ready)
  const jpg=await view.screenshot({type:'jpeg',quality:69})
  if((process.env.GITHUB_HEAD_REF==='feature/arcade-hub-redesign'||process.env.ARCADE_CAPTURE)&&[390,820,1440].includes(width))for(const chunk of jpg.toString('base64').match(/.{1,3000}/g))console.log('VIEW'+width+' '+chunk)
  console.log('Viewport',width,await view.evaluate(()=>document.documentElement.scrollWidth))
  assert.equal(await view.evaluate(()=>document.documentElement.scrollWidth),width)
  await view.getByRole('searchbox').fill('2048')
  assert.equal(await view.locator('.list .card:visible').count(),1)
  await view.getByRole('searchbox').fill('')
  await view.locator('.ax-filters button').filter({hasText:'Puzzle'}).click()
  assert.equal(await view.locator('.list .card:visible').count(),4)
  await view.getByRole('button',{name:'Use light theme'}).click()
  await view.locator('[data-view="cup"]').click()
  await view.getByRole('heading',{name:'Achievements'}).waitFor({timeout:3000})
  await view.getByRole('button',{name:'Close',exact:true}).click()
  await view.locator('[data-view="people"]').click()
  assert.equal(await view.locator('.ax-panel .ax-mini').count(),2)
  await view.getByRole('button',{name:'Close',exact:true}).click()
  await view.reload()
  await view.getByRole('button',{name:'Use dark theme'}).waitFor({timeout:3000})
  assert.equal(await view.evaluate(()=>document.documentElement.scrollWidth),width)
  await view.close()
 }
}
