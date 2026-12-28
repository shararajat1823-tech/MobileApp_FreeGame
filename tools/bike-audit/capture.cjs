// Before/after captures. Use --test to repeat the same inputs against TEST.
// Only the isolated tab receives the measurement hook. Never send scores or telemetry.
const {run,write,out}=require('./browser.cjs')
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const remote=process.argv.includes('--test')
const motion=process.argv.includes('--motion')
const fps=30

function survey() {
  const a=window.audit, textures=new Map(), counts={}
  a.scene.traverse(o=>{
    counts[o.type]=(counts[o.type]||0)+1
    if(!o.material)return
    for(const mat of [o.material].flat())for(const tex of Object.values(mat)){
      if(tex?.isTexture && tex.image?.width)textures.set(tex.source,tex)
    }
  })
  for(const tex of [a.scene.background,a.scene.environment])if(tex)textures.set(tex.source,tex)
  const sources=[...textures.values()].map(t=>({
    width:t.image.width,height:t.image.height,mips:t.generateMipmaps,
    halfFloat:t.type===THREE.HalfFloatType,space:t.colorSpace
  }))
  const estimatedBytes=sources.reduce((n,t)=>n+t.width*t.height*(t.halfFloat?8:4)*(t.mips?4/3:1),0)
  const bike=new THREE.Box3().setFromObject(vxFleet.bike,true)
  const hairpin=Array.from(a.limits,(_,i)=>i*a.length/a.limits.length)
    .sort((x,y)=>Math.abs(a.bend(y))-Math.abs(a.bend(x)))[0]
  return {counts,sources,estimatedBytes,bikeSize:bike.getSize(new THREE.Vector3()).toArray(),
    hairpin,curvature:a.bend(hairpin),bones:Object.keys(a.me.rig.bones)}
}

// Additional diagnostic cameras only. Keep identical geometry, pose solver,
// material and light setup. These images are separate from gameplay evidence.
function studioViews(){
  const {studio,renderer,me}=window.audit, aspect=renderer.domElement.width/renderer.domElement.height
  const softbox=studio.children.find(o=>o.castShadow&&o.shadow)
  const result={}
  function render(name,position,aim,extent){
    const c=new THREE.OrthographicCamera(-extent*aspect,extent*aspect,extent,-extent,.01,30)
    c.position.set(...position);c.lookAt(...aim)
    softbox.shadow.needsUpdate=true
    renderer.render(studio,c)
    result[name]=renderer.domElement.toDataURL('image/png').split(',')[1]
  }
  studio.add(me.bike)
  renderer.shadowMap.enabled=true
  render('bike-side',[4,.64,0],[0,.64,0],.77)
  render('bike-three-quarter',[-3,1.55,-3.5],[0,.64,0],.83)
  render('front-detail',[-2.6,1.6,-2.8],[0,.87,-.55],.46)
  me.rider.visible=true
  me.rig.pose(0,.25,0,0)
  render('rider-side',[4,.8,0],[0,.8,0],.93)
  render('rider-detail',[2.3,1.85,-2.7],[0,1.23,-.24],.45)
  me.rider.visible=false
  renderer.shadowMap.enabled=false
  window.audit.scene.add(me.bike)
  return result
}

function installControls(fps){
  window.readFrame=()=>{
    const a=window.audit
    return {sim:a.sim,state:a.status,scale:a.quality,camera:a.camera.position.toArray(),fov:a.camera.fov,
      riders:a.racers.map(r=>({id:r.id,v:r.v,s:r.s,x:r.x,roll:r.roll,delivery:r.delivery,
        gates:r.gates,falls:r.falls,side:r.fall?.side,kind:r.fall?.kind,phase:r.fall?.phase,
        stage:r.fall?.stage,visible:r.bike.visible,runner:r.runner.visible}))}
  }
  window.control=()=>{
    const a=window.audit, r=a.me
    const demand=r.v*r.v*a.bend(r.s+6)*.16-r.dx*.8-r.x*2
    a.keys.clear()
    if(Math.abs(demand)>1)a.keys.add(demand>0?'right':'left')
    if(Math.abs(a.bend(r.s+14))<.005&&r.nitro>.2)a.keys.add('boost')
  }
  window.nextFrame=driving=>{
    if(driving)control()
    audit.draw(1000/fps)
    return readFrame()
  }
}

run(async open=>{
  const {page,click,meta}=await open({remote})
  const stills={}
  const still=async name=>{
    stills[name]=await page.evaluate(()=>readFrame())
    await page.screenshot({path:path.join(out,name+'.png')})
    console.log(name,stills[name].sim.toFixed(3),stills[name].riders[0].stage||stills[name].state)
  }
  async function sequence(name,frames,driving,check){
    const dir=path.join(out,name), rows=[], start=performance.now()
    if(motion)fs.mkdirSync(dir,{recursive:true})
    for(let i=0;i<frames;i++){
      const row=await page.evaluate(({driving,i})=>!driving&&!i?readFrame():nextFrame(driving),{driving,i})
      rows.push(row)
      if(motion)await page.screenshot({path:path.join(dir,String(i).padStart(4,'0')+'.jpg'),quality:94})
      if(await check(row,i))break
    }
    write(name+'.json',{fps,wallMs:performance.now()-start,rows})
    return rows
  }
  await page.evaluate(installControls,fps)
  await page.evaluate(()=>{for(let i=0;i<75;i++)audit.draw(1000/30)})
  await still('menu')
  const surveyData=await page.evaluate(survey)
  write('run.json',{...meta,survey:surveyData})
  const views=await page.evaluate(studioViews)
  for(const [name,data] of Object.entries(views))
    fs.writeFileSync(path.join(out,'diagnostic-'+name+'.png'),Buffer.from(data,'base64'))
  await click('garage')
  await click('Rider')
  await page.evaluate(()=>{for(let i=0;i<70;i++)audit.draw(1000/30)})
  await still('garage')
  await click('home')
  await page.evaluate(()=>audit.draw(0))
  await click('go')
  await sequence('launch',fps*15,true,async ({sim,riders},i)=>{
    const r=riders[0]
    if(i===29)await still('grid')
    if(!stills.boost&&r.delivery>.85&&sim>1.7)await still('boost')
    if(!stills.chase&&sim>=4)await still('chase')
    if(!stills.corner&&Math.abs(r.roll)>.63&&sim>4)await still('corner')
  })
  // Advance the intervening laps with the real tick and sector rules, no edits
  // to scores, station or lap counters. Resume continuous capture on approach.
  await page.evaluate(()=>{
    for(let i=0;i<2400&&audit.status==='race'&&audit.me.s<audit.length*3-95;i++){
      control();audit.step(20)
    }
  })
  const finish=await sequence('finish',fps*12,true,async ({state},i)=>{
    if(state!=='finish')return
    if(!stills.line){await still('line');stills.line.frame=i}
    const n=i-stills.line.frame
    if(n===42)await still('orbit')
    if(n===116){
      // CSS panel animations run on the browser clock, independent of race ticks.
      await page.locator('.vx-finish').evaluate(el=>Promise.all(el.getAnimations({subtree:true})
        .filter(a=>Number.isFinite(a.effect.getTiming().iterations)).map(a=>a.finished)))
      await still('podium');return true
    }
  })
  assert.equal(finish.at(-1).riders[0].gates,9)
  // Only seed incoming velocities and positions. Let contactPair / drive
  // trigger the falls. Keep recording until all participants have rejoined.
  const impacts=[
    ['impact-left',-1,'front',[54,0,43,0],[55.9,.1,14,0]],
    ['impact-right',1,'front',[54,0,43,0],[55.9,-.1,14,0]],
    ['wall-right',-1,'side',[37,7.349,10,3.6]],
    ['wall-left',1,'side',[37,-7.349,10,-3.6]],
    ['rear',1,'rear',[55.9,.1,14,0],[54,0,43,0]],
    ['lateral',-1,'side',[54,-.4,24,4],[54.6,.4,24,-4]]
  ]
  write('impacts.json',impacts)
  for(const [name,side,kind,...racers] of impacts){
    await page.evaluate(racers=>{
      const a=window.audit
      a.keys.clear();a.begin(false);a.step(520)
      racers.forEach(([s,x,v,dx],i)=>Object.assign(a.racers[i],{s,x,v,dx}))
      a.draw(0)
    },racers)
    let back=0
    const rows=await sequence(name,20*fps,false,async ({riders},i)=>{
      const r=riders[0]
      if(name==='impact-left'){
        if(i===6)await still('separation')
        if(!stills.slide&&r.stage==='Sliding')await still('slide')
        if(!stills.rise&&r.stage==='Kneeling')await still('rise')
        if(!stills.run&&r.phase===2&&i%12===0)await still('run')
        if(!stills.lift&&r.stage==='Lifting'&&i%12===0)await still('lift')
        if(!stills.mount&&r.phase===4&&i%23===0)await still('mount')
      }
      if(name==='wall-right'&&!stills.walk&&r.stage==='Walking'&&i%8===0)await still('walk')
      if(riders.slice(0,racers.length).every(x=>x.falls&&!x.kind))back++
      return back>=fps
    })
    assert.equal(rows[1].riders[0].side,side,name)
    assert.equal(rows[1].riders[0].kind,kind,name)
    for(let j=0;j<racers.length;j++){
      const stages=rows.slice(1).map(x=>x.riders[j].phase)
      assert.deepEqual([...new Set(stages)],[0,1,2,3,4,undefined])
    }
    assert(back>=fps)
  }
  write('stills.json',stills)
  for(const key of ['boost','chase','corner','podium','slide','walk','lift','mount'])assert(stills[key],key)
}).catch(e=>{console.error(e);process.exitCode=1})
