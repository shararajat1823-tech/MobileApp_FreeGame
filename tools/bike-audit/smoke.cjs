const {run,write,out}=require('./browser.cjs')
const assert=require('node:assert/strict')
const path=require('node:path')
const remote=process.argv.includes('--test')
run(async open=>{
  // Unmodified, live-clock game. Assert the visible input, HUD and drawing buffer.
  const {page,click,meta}=await open({mode:'smoke',remote})
  const states=[]
  async function capture(name){
    const state=await page.evaluate(()=>{
      const canvas=document.querySelector('.vx-world'), gl=canvas.getContext('webgl2')
      const speed=document.querySelector('.vx-meter span').textContent
      return {ms:performance.now(),buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
        viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,speed,
        boost:document.querySelector('.vx-boost').dataset.live}
    })
    states.push({name,...state})
    await page.screenshot({path:path.join(out,name+'.png')})
    return state
  }
  if(remote){
    const text=await page.evaluate(()=>fetch('./sw.js',{cache:'no-store'}).then(r=>r.text()))
    meta.release=text.match(/const RELEASE = '([^']+)'/)[1]
  }
  await page.waitForTimeout(2500)
  await capture('home')
  await click('go')
  await page.waitForFunction(()=>Number(document.querySelector('.vx-meter span').textContent)>45)
  await page.keyboard.down('Shift')
  await page.waitForSelector('.vx-boost[data-live="true"]')
  await page.waitForTimeout(500)
  assert.equal((await capture('keyboard-boost')).boost,'true')
  await page.keyboard.up('Shift')
  await page.keyboard.press('Escape')
  await page.locator('.vx-restart').waitFor()
  await click('home')
  await click('settings')
  for(let i=0;i<4;i++)await click('render')
  assert.equal(await page.locator('[data-vx="render"] b').innerText().then(t=>t.toLowerCase()),'ultra')
  await page.setViewportSize({width:3840,height:2160})
  await click('back')
  await page.waitForSelector('.vx-go')
  await page.waitForTimeout(2500)
  await capture('ultra-home')
  await click('go')
  await page.waitForFunction(()=>Number(document.querySelector('.vx-meter span').textContent)>65)
  await capture('ultra-race')
  write('smoke.json',{...meta,states})
  console.log(meta.release||meta.commit,states)
}).catch(e=>{console.error(e);process.exitCode=1})
