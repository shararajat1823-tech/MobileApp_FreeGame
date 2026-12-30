// Exercise the real race loop with a controlled clock, without adding test hooks to the app.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
// MOTO_RACE_DIR points at the optional staged TEST build, never a network origin.
const staged=!!process.env.MOTO_RACE_DIR
const root=staged?path.resolve(process.env.MOTO_RACE_DIR):path.resolve(__dirname,'../../web')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{if(msg.text().includes('THREE.WebGLProgram: Shader Error'))errors.push(msg.text())})
  await page.route('**/*',route=>{
   const url=new URL(route.request().url()),file=path.join(root,url.pathname==='/'?'index.html':url.pathname)
   if(url.host!=='game.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort()
   if(file!==path.join(root,'index.html'))return route.fulfill({path:file})
   const body=fs.readFileSync(file,'utf8')
    .replaceAll('raf=requestAnimationFrame(frame)','window.drawRace=()=>frame(last+16)')
    .replace("if(!ctx||!enabled())return","if(!ctx||!enabled())return;(window.cues??=[]).push([type,from,to]);if(from===3400)window.cranked=true")
    .replace('const route=new Path2D()',`window.cues=[];window.race={begin,pace,drive,limits,get replay(){return replay},get winner(){return victor},get shots(){return tape.length},get camera(){return camera},boostDrive,settings,fall,scene,at,nodes,get reveal(){return reveal},get motor(){return audio.ctx?.state},get quality(){return quality},get ghost(){return ghost?.bike.visible},get cockpit(){return cockpit.visible},get podium(){return ceremony?.visible},get model(){return model},get stats(){return stats},bend,keys,track,length,get me(){return me},racers,step(n){while(n-->0)tick(1/120)},get status(){return state},get lap(){return lap},get view(){return view},get disposed(){return disposed}};const route=new Path2D()`)
   return route.fulfill({body,contentType:'text/html'})
  })
  await page.goto('http://game.test/#velocity-x')
  // Purchases, bike tuning and race rewards survive a fresh session.
  const tap=cmd=>page.locator('[data-vx="'+cmd+'"]').tap({timeout:6000})
  const profile=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gameweplay.velocity.v1')))
  // Check the real compressed model, intro, finish orbit and both skip actions.
  await page.waitForSelector('.vx-go')
  assert.ok(await page.locator('.vx-home [aria-label="Moto Apex"]').isVisible())
  assert.ok(await page.locator('[data-vx="rev"]').isVisible())
  assert.equal(await page.locator('.vx-boot').count(),0)
  assert.equal(await page.evaluate(()=>vxDensity(3840,2160,4,false)),1)
  const exit=page.locator('#game-back')
  assert.ok(await exit.isVisible())
  assert.ok(await page.evaluate(()=>vxForest?.naturalWidth>0&&vxSkyline?.naturalWidth>0))
  assert.equal(await page.locator('.vq-link').count(),0)
  assert.equal(await page.locator('.vx-finishes button').count(),6)
  assert.ok(await page.evaluate(()=>{
   drawRace()
   const {me,racers}=race
   const rider=r=>r.rider.getObjectByProperty('isSkinnedMesh',true)
   const paint=r=>r.bike.getObjectByName('Body_Paint')
   window.stockFrame=paint(me).geometry
   return !me.rider.visible&&vxSurface.naturalWidth&&vxARM.naturalWidth&&me.color===0xed0814&&
    paint(me).geometry===vxFleet.bike.getObjectByName('Body_Paint').geometry&&
    paint(racers[1]).geometry.index.count<paint(me).geometry.index.count&&
    racers.every(r=>rider(r).skeleton.bones.length>20)&&
    new Set(racers.map(r=>rider(r).skeleton.bones[0])).size===4
  }))
  if(staged){
   assert(await page.locator('.vx-test-flag').isVisible())
   const fleet=await page.evaluate(()=>{
    const {me,racers}=race
    const geometry=r=>r.bike.getObjectByName('Body_Paint').geometry
    const chain=me.bike.getObjectByName('LanceLink')
    window.chainAtRest=chain.instanceMatrix.array.slice()
    const triangles=r=>{
     let count=0
     r.bike.traverse(o=>{
      if(o.geometry&&/^(Body|Front|Rear|Arm|Slide|Steer)_/.test(o.name))count+=o.geometry.index.count/3
     })
     return count
    }
    return {links:chain.count,triangles:racers.map(triangles),stand:me.rig.details.stand.visible,
     lance:racers.every(r=>r.rig.vela&&r.bike.getObjectByName('Vela_Steer')),
     shared:geometry(racers[1])===geometry(racers[2])}
   })
   assert.equal(fleet.links,228)
   assert(fleet.stand&&fleet.lance&&fleet.shared)
   console.log('Lance geometry groups in race order',fleet.triangles)
   await tap('palette')
   for(const [i,hex] of [0xacfa08,0x00daba,0xff7505,0xfa281e,0x174fff,0xbfe7fa].entries()){
    await tap('paint'+i)
    assert.ok(await page.evaluate(value=>{
     drawRace()
     const get=n=>race.me.bike.getObjectByName(n).material.color.getHex()
     return ['Body_Paint','Front_Lip','Rear_Lip'].every(n=>get(n)===value)
    },hex))
    assert.equal((await profile()).mods[0].paint,hex)
   }
   await tap('palette')
  }
  for(const [i,hex] of [0xed0814,0xffb600,0x065af5,0x00a576,0xe9e7de,0x2b3039].entries()){
   await tap('paint'+i)
   assert.equal(await page.evaluate(()=>{
    const mesh=race.me.bike.getObjectByName('Body_Paint')
    return mesh.geometry===stockFrame&&mesh.material.color.getHex()
   }),hex)
  }
  await tap('paint2')
  await tap('sound')
  await tap('go')
  await page.evaluate(()=>{race.step(545);drawRace()})
  assert.equal(await page.evaluate(()=>cues.length),0)
  await page.locator('#vx [aria-label="Pause"]').tap()
  await tap('home')
  await tap('sound')
  // Stable 30 Hz and an isolated stall should not lower resolution. Sustained
  // overload should reduce it within bounds, then recover after a stable run.
  const pace=(n,dt)=>page.evaluate(([n,dt])=>{
   while(n-->0)race.pace(dt)
   return race.quality
  },[n,dt])
  assert.equal(await pace(1,.1),1)
  assert.equal(await pace(180,1/30),1)
  assert.equal(await pace(160,.04),.77)
  assert.equal(await pace(1800,1/60),1)
  // This replay fixture accelerates for three laps without steering.
  // Select automatic turning explicitly and leave throttle independent.
  assert.equal(await page.evaluate(()=>race.settings.autoTurn),false)
  await tap('settings')
  await tap('autoTurn')
  assert.equal((await profile()).settings.autoTurn,true)
  await tap('back')
  await tap('auto')
  assert.equal(await page.locator('.vx-auto').textContent(),'Manual')
  await tap('go')
  assert.ok(await exit.isHidden())
  await page.evaluate(()=>drawRace())
  assert.ok(await page.evaluate(()=>race.me.rider.visible&&race.me.bike.getObjectByName('Body_Paint').material.color.getHex()===0x065af5))
  await page.locator('.vx-skip').tap()
  await page.evaluate(()=>drawRace())
  assert.ok(await page.locator('.vx-skip').isHidden())
  assert.equal(await page.evaluate(()=>race.status),'count')
  await page.evaluate(()=>{race.step(520);drawRace()})
  assert.equal(await page.evaluate(()=>race.me.v),0)
  assert.ok(await page.evaluate(()=>cues.some(c=>c[0]==='sawtooth')&&cues.filter(c=>c[1]===540).length===3&&cues.some(c=>c[0]==='sine'&&c[1]===1080)))
  assert.equal(await page.locator('[data-key=gas].vx-hold').count(),1)
  await page.keyboard.down('w')
  await page.evaluate(()=>{race.step(60);drawRace()})
  assert.ok(await page.evaluate(()=>race.me.v>1))
  assert.equal(await page.locator('.vx-hold').count(),0)
  if(staged){
   assert(await page.evaluate(()=>{
    const links=race.me.bike.getObjectByName('LanceLink').instanceMatrix.array
    return !race.me.rig.details.stand.visible&&links.every(Number.isFinite)&&
     links.some((v,i)=>Math.abs(v-chainAtRest[i])>.00001)
   }))
  }
  await page.evaluate(()=>{race.step(60000);drawRace()})
  await page.keyboard.up('w')
  assert.equal(await page.evaluate(()=>race.podium),false)
  await page.locator('.vx-skip').tap()
  await page.evaluate(()=>drawRace())
  assert.equal(await page.evaluate(()=>race.podium),true)
  const beforeReplay=await profile()
  assert.ok(await page.evaluate(()=>race.me.gates===9&&race.me.splits.every(t=>t>0)&&race.shots>1200))
  await tap('review')
  const transport=page.locator('.vx-replay button')
  await transport.nth(0).tap()
  await transport.nth(1).tap()
  for(let i=0;i<4;i++){
   await page.getByLabel('Race timeline').evaluate((slider,part)=>{
    slider.value=slider.max*part;slider.dispatchEvent(new Event('input'))
   },(i+1)/6)
   assert.ok(await page.evaluate(i=>{
    drawRace()
    const s=race.me.s
    race.step(100);drawRace()
    return race.status==='replay'&&race.replay.cam===i&&!race.replay.playing&&race.replay.speed===.5&&s===race.me.s&&s>0&&
     race.camera.position.toArray().every(Number.isFinite)&&race.cockpit===(i===2)
   },i))
   if(staged)assert(await page.evaluate(i=>{
    const get=n=>race.me.bike.getObjectByName(n)
    const mirrors=['mirrorLeft','mirrorRight'].map(name=>get(name).material)
    const links=get('LanceLink').instanceMatrix.array.slice()
    drawRace()
    return links.every((v,j)=>v===get('LanceLink').instanceMatrix.array[j])&&
     race.me.rig.details.cockpit.value===Number(i===2)&&
     (i!==2||mirrors.every(m=>m.uniforms.feed.value.isRenderTargetTexture)&&
       mirrors[0].uniforms.feed.value!==mirrors[1].uniforms.feed.value)
   },i))
   await transport.nth(2).tap()
  }
  await transport.nth(3).tap()
  assert.deepEqual(await profile(),beforeReplay)
  assert.ok(await page.evaluate(()=>race.status==='finish'&&!race.replay&&race.me.gates===9))
  assert.ok(await exit.isHidden())
  await page.evaluate(()=>localStorage.setItem('gameweplay.velocity.v1',JSON.stringify({
   model:0,cash:2350,stage:4,owned:[0,2],points:[0,0,0,0],best:{},cup:1,
   mods:{0:{paint:0xff590e,rim:0xff590e,trim:0xffffff,suit:0xff590e,levels:[1,0,0,0],pipe:0}}
  })))
  await page.evaluate(()=>localStorage.setItem('miniplay.vx.quay.finish','Jade'))
  await page.reload()
  await page.waitForSelector('.vx-go')
  assert.equal(await page.evaluate(()=>race.me.color),0x00a576)
  await tap('paint1')
  const converted=await profile()
  assert.equal(await page.evaluate(()=>race.settings.autoTurn),false,'old saves start in manual')
  assert.deepEqual([converted.cash,converted.stage,converted.owned,converted.mods[0].levels],[2350,4,[0,2],[1,0,0,0]])
  await page.evaluate(()=>{
   localStorage.removeItem('gameweplay.velocity.v1')
   localStorage.removeItem('miniplay.vx.quay.finish')
  })
  await page.reload()
  await tap('settings')
  assert.ok(await exit.isHidden())
  await tap('autoTurn')
  await tap('units')
  await tap('calm')
  await tap('render')
  for(const render of [3,2,4,0,1]){
   await tap('render')
   assert.equal((await profile()).settings.render,render)
  }
  await tap('cinema')
  assert.equal((await profile()).settings.cinema,false)
  await tap('cinema')
  await tap('camera')
  await tap('camera')
  await tap('back')
  await page.reload()
  await page.waitForSelector('.vx-go')
  assert.equal((await profile()).settings.autoTurn,true)
  assert.equal((await profile()).settings.units,1)
  assert.equal((await profile()).settings.calm,true)
  assert.equal((await profile()).settings.render,1)
  assert.equal(await page.evaluate(()=>race.view),2)
  await tap('garage')
  assert.ok(await exit.isHidden())
  assert.equal(await page.locator('[data-vx^=model]').count(),12)
  // The 12 upgrade slots share the same rig. Editing the finish must not
  // recreate the GLB, renderer, animation loop or skeleton.
  await page.evaluate(()=>{window.showroom=race;window.chassis=race.me.bike})
  const models=new Set()
  for(let i=0;i<12;i++){
   await tap('model'+i)
   const data=await page.evaluate(()=>{
    drawRace()
    const mesh=race.me.bike.getObjectByName('Body_Paint')
    return [race===showroom&&race.me.bike===chassis&&!race.me.rider.visible,race.me.style,mesh.material.color.getHex()]
   })
   assert.equal(data[0],true)
   assert.equal(data[1],i)
   models.add(data[2])
  }
  assert.equal(models.size,12)
  await tap('model0')
  await tap('startEngine')
  await page.evaluate(()=>drawRace())
  assert.ok(await page.evaluate(()=>race.me.lamp.visible))
  await tap('model11')
  assert.ok(await page.locator('[data-vx=equip]').isDisabled())
  await tap('model1')
  await tap('equip')
  assert.equal((await profile()).cash,300)
  await tap('garage')
  await tap('Upgrades')
  await tap('upgrade0')
  assert.equal((await profile()).cash,0)
  await tap('Wheels')
  await tap('wheel2')
  await tap('Rider')
  await tap('athlete2')
  assert.equal(await page.evaluate(()=>race.me.athlete.number),36)
  await tap('kit3')
  await tap('Exhaust')
  await tap('pipe1')
  await tap('Paint')
  await tap('color'+0x00ccff)
  await tap('equip')
  await page.reload()
  await page.waitForSelector('.vx-go')
  assert.deepEqual(await page.evaluate(()=>[race.model,race.me.color,race.stats[0]]),[1,0x00ccff,87])
  assert.deepEqual(await page.evaluate(()=>[race.me.wheelType,race.me.kit,race.me.exhaust,race.me.jets.length]),[2,3,1,1])
  assert.equal(await page.evaluate(()=>race.me.athlete.number),36)
  await tap('mode1')
  assert.ok(await exit.isHidden())
  assert.ok(await page.locator('[data-vx=map1]').isDisabled())
  await tap('go')
  await page.evaluate(()=>{
   for(let i=0;i<12000&&race.status!=='finish';i++){
    const {me,keys,bend}=race
    keys.clear()
    if(Math.abs(bend(me.s+14))<.005&&me.nitro>.2)keys.add('boost')
    const steer=me.v*me.v*bend(me.s+6)*.16-me.dx*.8-me.x*2
    if(Math.abs(steer)>1)keys.add(steer>0?'right':'left')
    race.step(4)
   }
  })
  await page.evaluate(()=>drawRace())
  assert.equal(await page.evaluate(()=>race.podium),true)
  assert.equal((await profile()).stage,1)
  assert.ok(await page.evaluate(()=>cues.some(c=>c[0]==='air'&&c[1]===640)))
  assert.ok((await profile()).rider.badges.includes('First flag'))
  assert.ok((await profile()).rider.xp>0)
  await tap('next')
  assert.equal(await page.evaluate(()=>race.track),1)
  await tap('home')
  await tap('mode2')
  await tap('map4')
  assert.equal(await page.evaluate(()=>race.racers.length),1)
  await tap('go')
  await page.evaluate(()=>race.step(50000))
  assert.equal(await page.evaluate(()=>race.lap),1)
  assert.ok((await profile()).best['4-2']>0)
  assert.ok((await profile()).traces[4].length>300)
  await tap('go')
  await page.evaluate(()=>{race.step(920);drawRace()})
  assert.equal(await page.evaluate(()=>race.ghost&&race.cockpit&&!race.podium),true)
  assert.match(await page.locator('.vx-split').innerText(),/Ghost/)
  assert.equal(await page.locator('.vx-meter small').textContent(),'MPH')
  await page.evaluate(()=>race.step(50000))
  await tap('home')
  await tap('records')
  await page.getByLabel('Circuit',{exact:true}).selectOption('4')
  await page.getByLabel('Race type').selectOption('2')
  assert.equal(await page.locator('.vx-rank strong').count(),2)
  await tap('back')
  await tap('settings')
  await tap('camera')
  assert.equal(await page.evaluate(()=>race.view),3)
  await tap('camera')
  assert.equal(await page.evaluate(()=>race.view),0)
  await tap('back')
  await tap('progress')
  await tap('daily')
  assert.equal(await page.evaluate(()=>race.track),Math.floor(Date.now()/86400000)%10)
  const daily=async()=>{
   await tap('go')
   await page.evaluate(()=>{
    race.step(60000)
    drawRace()
   })
  }
  await daily()
  assert.match(await page.locator('.vx-earned').innerText(),/Daily/)
  await daily()
  assert.doesNotMatch(await page.locator('.vx-earned').innerText(),/Daily/)
  console.log('Settings, cockpit, podium, leaderboard, daily bonus and personal ghost passed')
  await tap('home')
  await tap('mode3')
  const paths=new Set()
  for(let i=0;i<10;i++){
   assert.equal(await page.evaluate(()=>race.track),i)
   // Check both outside edges for folds. The old Skyline GP hairpin
   // reversed direction on the inside edge and a neighbouring grove
   // intersected the road even though it was clear of its own segment.
   const clearance=await page.evaluate(()=>{
    const {nodes,length,at,scene,track}=race
    const forest=[1,6,8].includes(track),half=forest?12.42:8.3
    const step=length/nodes.length
    for(let i=0;i<nodes.length;i++){
     const along=nodes[(i+1)%nodes.length].clone().sub(nodes[i])
     for(const x of [-half,half]){
      if(at((i+1)*step,x).sub(at(i*step,x)).dot(along)<=0)return 'Reversed edge at '+i
     }
    }
    if(!forest)return 'clear'
    let trees=0
    const matrix=new THREE.Matrix4(),p=new THREE.Vector3()
    for(const group of scene.children){
     if(!group.isInstancedMesh||group.material.map?.image!==vxForest)continue
     for(let j=0;j<group.count;j++){
      group.getMatrixAt(j,matrix)
      p.setFromMatrixPosition(matrix)
      const limit=half+matrix.elements[5]*group.geometry.parameters.width/2
      if(nodes.some(n=>(p.x-n.x)**2+(p.z-n.z)**2<limit**2))return 'Crown intersects track'
      trees++
     }
    }
    return trees?'clear':'Missing forest'
   })
   assert.equal(clearance,'clear','Track '+i+' '+clearance)
   paths.add(await page.evaluate(()=>Math.round(race.length)))
   await tap('go')
   await page.evaluate(()=>{race.step(50000);drawRace()})
   assert.equal(await page.evaluate(()=>race.status),'finish')
   assert.equal((await profile()).cup,(i+1)%10)
   if(i<9)await tap('next')
  }
  assert.equal(paths.size,10)
  assert.match(await page.locator('.vx-panel h1').innerText(),/CUP/)
  await tap('home')
  console.log('Garage, tuning, saved progress, career, time trial and championship passed')
  await page.locator('.vx-sound').tap()
  await page.locator('.vx-go').tap()
  await page.evaluate(()=>{race.step(620);drawRace()})
  assert.equal(await page.evaluate(()=>race.status),'race')
  assert.ok(await page.evaluate(()=>race.racers.every(r=>r.v>0)))
  await page.keyboard.down('ArrowLeft')
  await page.keyboard.down('Shift')
  await page.evaluate(()=>race.step(36))
  assert.ok(await page.evaluate(()=>race.me.roll>0&&race.me.nitro<1))
  await page.keyboard.up('ArrowLeft')
  await page.keyboard.up('Shift')
  await page.keyboard.down('Space')
  assert.ok(await page.evaluate(()=>{const v=race.me.v;race.step(40);return race.me.v<v}))
  await page.keyboard.up('Space')
  await page.locator('[aria-label="Switch camera"]').tap()
  assert.equal(await page.evaluate(()=>race.view),1)
  await page.locator('#vx [aria-label="Pause"]').tap()
  assert.ok(await page.evaluate(()=>{const s=race.me.s;race.step(240);return race.status==='pause'&&s===race.me.s}))
  await page.locator('.vx-go').tap()
  await page.evaluate(()=>{race.step(60000);drawRace()})
  assert.equal(await page.evaluate(()=>race.status),'finish')
  assert.equal(await page.evaluate(()=>race.lap),3)
  assert.match(await page.locator('.vx-panel').innerText(),/Best lap/)
  await page.locator('.vx-go').tap()
  assert.ok(await page.evaluate(()=>race.lap===1&&race.me.s===0&&race.me.nitro===1))
  await page.locator('#vx [aria-label="Pause"]').tap()
  assert.ok(await exit.isHidden())
  await tap('home')
  assert.ok(await exit.isVisible())
  await exit.tap()
  await page.waitForFunction(()=>race.disposed)
  await page.evaluate(()=>{localStorage.removeItem('gameweplay.velocity.v1');window.cranked=false})
  await page.locator('[data-game="13"]').first().tap()
  assert.ok(await page.locator('.vx-boot .vx-dial').isVisible())
  await page.waitForSelector('.vx-home')
  assert.deepEqual(await page.evaluate(()=>{
   const angle=race.reveal
   drawRace()
   return [window.cranked,race.motor,angle<race.reveal]
  }),[true,'running',true])
  // Force contact through the actual collision solver. Both racers must
  // separate, then finish each recovery phase before either can drive again.
  await tap('go')
  await page.evaluate(()=>{
   const {me,racers}=race
   race.step(520)
   Object.assign(me,{s:54,x:0,v:43})
   Object.assign(racers[1],{s:55.9,x:0,v:14})
   race.step(2);drawRace()
  })
  assert.equal(await page.locator('.vx-hud .vx-order div').count(),4)
  assert.ok(await page.evaluate(()=>race.me.fall?.kind==='front'&&race.racers[1].fall?.kind==='rear'))
  assert.ok(await page.evaluate(()=>race.racers.slice(0,2).every(r=>r.runner.visible&&r.rider.parent===r.runner)))
  await page.keyboard.press('Escape')
  assert.ok(await page.evaluate(()=>{
   const t=race.me.fall.t
   race.step(120)
   return race.status==='pause'&&race.me.fall.t===t
  }))
  await page.keyboard.press('Escape')
  const recovery=await page.evaluate(()=>{
   const pair=race.racers.slice(0,2),steps=[new Set(),new Set()]
   let gap=0,remount=0
   for(let n=0;n<155&&pair.some(r=>r.fall);n++){
    const before=race.me.s
    race.step(9)
    if(n%4===0)drawRace()
    pair.forEach((r,i)=>{
     if(r.fall)steps[i].add(r.fall.phase)
    })
    const f=race.me.fall
    if(f)gap=Math.max(gap,f.s-race.me.s)
    else remount=race.me.s-before
   }
   drawRace()
   return [steps.map(s=>Array.from(s)),gap,remount,pair.every(r=>!r.fall&&r.rider.parent===r.body&&r.falls===1)]
  })
  assert.deepEqual(recovery[0],[[0,1,2,3,4],[0,1,2,3,4]])
  assert.ok(recovery[1]>3&&recovery[2]<.5&&recovery[3])
  assert.ok(await page.evaluate(()=>{
   const {me,racers}=race
   race.begin(false);race.step(520)
   Object.assign(me,{s:48,x:0,v:8})
   Object.assign(racers[1],{s:35,x:0,v:28})
   let pass=false
   let clear=false
   for(let i=0;i<360;i++){
    race.step(1)
    if(racers[1].pass)pass=true
    if(racers[1].s>me.s&&Math.abs(racers[1].x-me.x)>1){clear=true;break}
   }
   drawRace()
   return pass&&clear&&!racers[1].falls
  }),'AI chooses a clear side and passes')
  // Recheck the original lane assist, friction and ABS behaviour with
  // automatic steering explicitly selected after the clean profile reset.
  await page.locator('#vx [aria-label="Pause"]').tap()
  await tap('autoTurn')
  assert.equal((await profile()).settings.autoTurn,true)
  await tap('go')
  // Steer twice into a bend, then steer against it. A correction should
  // unload the tyres, and letting go should stop lateral travel promptly.
  const handling=await page.evaluate(()=>{
   const {me,keys,limits,length,bend,drive}=race
   const speed=31
   const i=limits.findIndex((_,i)=>Math.abs(bend(i*length/limits.length))*speed**2>12)
   const start=i*length/limits.length
   return [true,false].map(inside=>{
    race.begin(false);race.step(520)
    Object.assign(me,{x:0,dx:0,v:speed,s:start,gear:3,grace:5})
    const key=inside===(bend(start)<0)?'left':'right'
    keys.add('gas');keys.add(key)
    let peak=0
    for(let tick=0;tick<144;tick++){
     if(tick===36||tick===96)keys.delete(key)
     if(tick===60)keys.add(key)
     drive(me,1/120)
     peak=Math.max(peak,me.slip)
    }
    keys.clear()
    return {peak,drift:Math.abs(me.dx),travel:Math.abs(me.x)}
   })
  })
  assert.ok(handling[0].peak<.32&&handling[1].peak<handling[0].peak,JSON.stringify(handling))
  assert.ok(handling.every(h=>h.drift<.6&&h.travel>.8),JSON.stringify(handling))
  // Sample both mirrored swings in motorcycle coordinates. The crossing
  // ankle has to clear the pillion, then both boots must meet the pegs.
  const clearance=await page.evaluate(()=>{
   const {rig}=race.me
   const foot=s=>rig.bones[s>0?'L_Foot':'R_Foot'].goal
   return [-1,1].map(side=>{
    let height=Infinity,crossed=false
    for(let i=0;i<=120;i++){
     rig.mountBike(side,i/120)
     const boot=foot(side)
     if(Math.abs(boot.x)<.2){
      crossed=true
      height=Math.min(height,boot.y)
     }
    }
    const feet=[foot(1).clone(),foot(-1).clone()]
    rig.pose(0,0,0,0)
    const seated=feet.every((p,i)=>Math.abs(p.x)>.24&&Math.abs(p.y-.48)<.002&&p.distanceTo(foot(i?-1:1))<.002)
    return crossed&&height>1.13&&seated
   })
  })
  assert.deepEqual(clearance,[true,true])
  const turn=await page.evaluate(()=>{
   const {me,keys}=race
   race.begin(false);race.step(515)
   Object.assign(me,{s:37,x:7.349,dx:3.6,v:10})
   keys.add('right');race.step(1);keys.clear();drawRace()
   const side=me.fall?.side
   let last,steps=0,planted=true
   // Allow time for both the lift and the leg swing, with a hard timeout.
   for(let i=0;i<280&&me.fall;i++){
    race.step(4)
    if(me.fall?.phase!==2)continue
    drawRace()
    if(me.fall?.phase!==2)continue
    const feet=['L_Foot','R_Foot'].map(key=>me.rig.bones[key].joint.getWorldPosition(new THREE.Vector3()))
    if(last){
     steps++
     const travel=feet.map((point,j)=>point.distanceTo(last[j]))
     const ground=feet.map(point=>me.runner.worldToLocal(point.clone()).y)
     if(Math.min(...travel)>.018||Math.abs(Math.min(...ground)-.108)>.006)planted=false
    }
    last=feet
   }
   race.step(15);drawRace()
   return [side,me.falls,me.fall===null,me.v>0,steps>6&&planted]
  })
  assert.deepEqual(turn,[-1,1,true,true,true])
  // Standard browser gamepad mapping. Test analogue pressure and edge events.
  assert.ok(await page.evaluate(()=>{
   const buttons=Array.from({length:17},()=>({value:0}))
   const pad={buttons,mapping:'standard',axes:[-.72],connected:true}
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]})
   const {me}=race
   race.begin(false);race.step(520)
   Object.assign(me,{s:55,x:1,v:21})
   const view=race.view
   buttons[7].value=.68;buttons[3].value=1;drawRace();drawRace()
   const steering=me.steer<-.4&&me.throttle===.68&&race.view===(view+1)%4
   buttons[3].value=buttons[7].value=0;buttons[6].value=1
   drawRace();race.step(43);drawRace()
   const weight=me.load>.5&&me.dive<me.squat&&me.roll>0
   const stable=me.frontTravel===me.travel&&me.slip<.01
   // The mild bend now holds traction. Brake into a tighter left at speed
   // to exercise front wheel lock and ABS on the same controller.
   const {limits,length,bend}=race
   const tight=limits.findIndex((_,i)=>bend(i*length/limits.length)<-.013)
   Object.assign(me,{s:tight*length/limits.length,x:1,v:28})
   race.step(36)
   const lock=tight>=0&&me.frontTravel<me.travel&&me.slip>0
   buttons[9].value=1;drawRace()
   const paused=race.status==='pause'
   delete navigator.getGamepads
   return steering&&weight&&stable&&lock&&paused
  }))
  await tap('restart')
  await page.evaluate(()=>{race.step(520);drawRace()})
  assert.equal(await page.locator('.vx-recovery').isVisible(),false)
  assert.match(await page.locator('.vx-times').innerText(),/BEST/)
  assert.ok(await page.evaluate(()=>race.racers.every(r=>r.falls===0&&!r.runner.visible)))
  // A missed checkpoint, a boost lockout and a brake input cannot
  // fabricate a result or leave an exhaust effect switched on.
  assert.ok(await page.evaluate(()=>{
   const {me:r,boostDrive:boost}=race
   race.begin(false);race.step(520)
   r.s=race.length*3;race.step(1)
   if(race.status!=='race'||r.gates!==0)return false
   r.v=25;r.request=true;r.brake=false
   const tick=()=>boost(r,1/120,1,1)
   tick()
   if(r.delivery<=0||r.delivery>=1||r.boostState!=='Ignition')return false
   for(let i=0;i<42;i++)tick()
   if(r.delivery!==1||r.nitro>=1||r.boostState!=='Boost')return false
   r.brake=true;tick()
   if(r.boost||r.delivery!==0)return false
   r.brake=false
   for(let i=0;i<450&&!r.cool;i++)tick()
   if(!r.cool||r.nitro||r.delivery)return false
   for(let i=0;i<160;i++){r.request=!r.request;tick();if(r.delivery!==0)return false}
   r.request=false
   for(let i=0;i<310;i++)tick()
   if(r.nitro<.16||r.boostState!=='Charge')return false
   race.begin(false)
   return r.gates===0&&race.shots===0&&!r.fall&&!r.delivery&&r.nitro===1
  }))
  console.log('Moto Apex sector validation, replay cameras, boost and lockout passed')
  console.log('Moto Apex contact, AI pass, independent slides, lift, remount, suspension and gamepad passed')
  await page.keyboard.press('Escape')
  await tap('home')

  await exit.tap()
  await page.waitForFunction(()=>race.disposed)
  assert.deepEqual(errors,[])
  console.log('Moto Apex startup, track clearance, controls, pause, three laps, finish, retry and cleanup passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
