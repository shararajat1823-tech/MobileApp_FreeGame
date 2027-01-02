// 07-N local audit. Read-only race and skin observation, except fixture initial values and keys.
// Run node tools/bike-audit/vela/motion.cjs OUT [film|pilot|quick]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {open,write,out}=require('./session.cjs')
const load=n=>require('../diagnostics/'+n+'.cjs')
const fixtures=require('../../../docs/aaa-motorcycle/qa/phase-00/runs.json').impacts
const mode=process.argv[3],film=mode==='film'||mode==='pilot'
// Optional 07-P observations. Default retains the 07-N static baseline assertion.
const moving=process.argv.includes('--articulated')
const contact=moving||process.argv.includes('--contact')
function adapt(fn,edits){
 let code=fn.toString()
 for(const [a,b] of edits){assert.equal(code.split(a).length,2,a);code=code.replace(a,b)}
 return '('+code+')'
}
// Replace only the legacy contact references inside the disposable probe.
// No changes to the game, frozen probe, test inputs or its control arm.
const probe=adapt(load('probe'),[
 ['body(0,.96,-.255)','body(0,.941,-.255)'],
 ['body(side*.307,1.148,.26),body(side*.255,.48,-.327)','r.rig.grip(side).applyMatrix4(r.body.matrixWorld),body(side*.247,.48,-.327)']
])
const replay=adapt(load('replay'),[
 ["if (name==='sharp') {",`if (name==='shift') Object.assign(a.me,{v:28,x:0,dx:0})
    if(name.startsWith('boost-')){
      const mode=name.slice(6), r=a.me
      Object.assign(r,{v:mode==='slow'?3:mode==='cap'?81:16,x:0,dx:0,
        nitro:mode==='empty'?0:mode==='drain'?.012:1,cool:mode==='cool'?1:0,
        spent:mode==='empty',power:0,delivery:0,thrust:0})
    }
    if (name==='sharp') {`],
 ["if (name==='drive') {",`if(name==='shift'){
        a.keys.add(tick<=192?'gas':'brake')
        if(tick<=125)a.keys.add('boost')
      }
      if(name.startsWith('boost-')){
        a.keys.add(name==='boost-brake'?'brake':'gas')
        if(name!=='boost-off'&&tick<=80)a.keys.add('boost')
      }
      if (name==='drive') {`]
])

function instruments(){
 const a=audit,r=a.me,T=THREE,p=window.probe
 const V=(...args)=>new T.Vector3(...args),rad=180/Math.PI
 const local=name=>p.world(r.rig.bones[name].joint).applyMatrix4(r.body.matrixWorld.clone().invert())
 const angle=(k,l,m)=>local(k).sub(local(l)).angleTo(local(m).sub(local(l)))*rad
 const euler=q=>new T.Euler().setFromQuaternion(q,'YXZ').toArray().slice(0,3).map(x=>x*rad)
 const mm=v=>v.toArray().map(x=>x*1000)
 const view=o=>o.matrixWorld.clone().premultiply(r.body.matrixWorld.clone().invert())
 const steer=r.bike.getObjectByName('Vela_Steer'),jet=r.jets[0].jet
 const meshes=[]
 r.rig.mount.traverse(o=>{if(o.isMesh&&/^(Body|Steer|Arm|Slide|Front|Rear)_/.test(o.name))meshes.push(o)})
 const skin=r.rider.getObjectByProperty('isSkinnedMesh',true)
 const faces=g=>Array.from(g.index.array)
 const compact=v=>v.toArray().map(x=>+x.toFixed(7))
 window.topology=()=>({
  groups:p.regions,skin:faces(skin.geometry),
  parts:meshes.map(o=>({name:o.name,indices:faces(o.geometry),
    vertices:Array.from({length:o.geometry.attributes.position.count},(_,i)=>compact(V().fromBufferAttribute(o.geometry.attributes.position,i))) }))
 })
 window.snap=()=>{const inverse=r.body.matrixWorld.clone().invert()
  return {skin:p.points.map(v=>compact(v.clone().applyMatrix4(inverse))),parts:meshes.map(o=>view(o).toArray()),
   bars:[1,-1].map(side=>V(0,0,0).set(side*.302,.873,.3325).sub(steer.position).applyQuaternion(steer.quaternion).add(steer.position).toArray())}}
 window.read=()=>{
  const exhaust=view(jet.parent),origin=V().setFromMatrixPosition(exhaust)
  const row={tuck:r.tuck,load:r.load,shift:r.shift,stop:r.stop,throttle:r.throttle,brake:r.brake,acc:r.accel,
   gear:r.gear,cut:r.cut,rpm:r.rpm,forkMm:r.dive*1000,shockMm:r.squat*1000,steerDeg:r.wheels[0].rotation.y*rad,
   armDeg:r.bike.getObjectByName('Vela_Arm').rotation.x*rad,frontRad:r.wheels[0].rotation.x,rearRad:r.wheels[1].rotation.x,
   frontErrMm:1000*(r.wheels[0].rotation.x*.302-r.frontTravel),rearErrMm:1000*(r.wheels[1].rotation.x*.329-r.rearTravel),
   lock:r.locked,slip:r.rearSlip,delivery:r.delivery,power:r.power,nitro:r.nitro,boostState:r.boostState,flame:jet.visible,
   flameLengthMm:jet.visible?1000*jet.scale.z:0,socketMm:mm(origin),axis:V(0,0,1).transformDirection(exhaust).toArray(),
   socketErrorMm:1000*origin.distanceTo(V(-.282,.503,-.6935)),ignition:!!r.fall?.ignition,returnS:r.rejoin}
  if(!p)return row
  row.spineBendDeg=180-angle('Pelvis','Spine1','Neck')
  row.pelvisMm=mm(local('Pelvis'))
  row.headMm=mm(local('Head'))
  row.headDeg=euler(r.rig.bones.Head.delta)
  row.separationM=p.world(r.rider).distanceTo(p.world(r.bike))
  for(const s of ['L','R']){
   const k=s+'_'
   row[s+'ShoulderMm']=mm(local(k+'UpperArm'))
   row[s+'KneePosMm']=mm(local(k+'Calf'))
   row[s+'ElbowDeg']=angle(k+'UpperArm',k+'Forearm',k+'Hand')
   row[s+'KneeDeg']=angle(k+'Thigh',k+'Calf',k+'Foot')
   row[s+'WristDeg']=euler(r.rig.bones[k+'Hand'].delta)
   row[s+'AnkleDeg']=euler(r.rig.bones[k+'Foot'].delta)
   row[s+'TargetMm']=1000*r.rig.bones[k+'Hand'].goal.distanceTo(r.rig.grip(s==='L'?1:-1))
  }
  return row
 }
}

const names={drive:480,sharp:312,shift:360,...Object.fromEntries(fixtures.map(([n])=>[n,2400])),
 ...Object.fromEntries(['on','off','slow','brake','cool','empty','drain','cap'].map(n=>['boost-'+n,n==='on'||n==='off'?140:24]))}
async function measure(){
 const {page,meta,finish}=await open({assisted:true,width:768,height:432})
 try{
  write('device.json',meta)
  const model=await page.evaluate(probe+'()')
  assert.equal(model.digits.length,30)
  write('model.json',model)
  await page.evaluate(replay+'('+JSON.stringify({fixtures,observe:true})+')')
  await page.evaluate(instruments)
  if(contact){
   await page.evaluate(ids=>{window.digitIds=ids},model.digits)
   await page.evaluate(require('./contact.cjs'))
  }
  const logs={}
  for(const [name,size] of Object.entries(names)){
   await page.evaluate(n=>trial.seed(n),name)
   const fixture=fixtures.find(x=>x[0]===name)
   const rows=[],snapshots=[]
   let back=0
   if(name==='drive'&&mode!=='quick'){
    const t=await page.evaluate(()=>JSON.stringify(topology()))
    fs.writeFileSync(path.join(out,'mesh.json'),t)
    assert.equal(JSON.parse(t).parts.length,meta.meshes)
   }
   while(rows.length<size && back<120){
    const values=await page.evaluate(({count,record})=>{
     const batch=[]
     while(count--){
      const {row,pose}=trial.advance(1)[0]
      if(window.measureGloves)Object.assign(row,measureGloves(),{angles:pose.filter((v,i)=>window.digitIds.includes(i)).map(v=>v[7])})
      Object.assign(row,read())
      const inspect=record&&(row.tick===1||row.tick%48===0||row.transition||row.tick===148)
      batch.push({row,frame:inspect?snap():null})
     }
     return JSON.stringify(batch)
    },{count:Math.min(48,size-rows.length),record:mode!=='quick'&&['drive','sharp','shift','impact-left'].includes(name)})
    for(const {row,frame} of JSON.parse(values)){
     if(frame)snapshots.push({tick:row.tick,...frame})
     rows.push(row)
     if(fixture&&row.falls&&row.phase===null&&(fixture.length!==5||row.ai_falls&&row.ai_phase===null))back++
     else back=0
     if(back===120)break
    }
   }
   fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(rows))
   if(snapshots.length)fs.writeFileSync(path.join(out,name+'-poses.json'),JSON.stringify(snapshots))
   if(fixture)load('recovery')(rows,fixture)
   if(moving)assert(rows.every(x=>x.angles.length===30&&x.angles.every(Number.isFinite)&&x.socketErrorMm<.001))
   else assert(rows.every(x=>x.digitMaxRad<1e-5&&x.socketErrorMm<.001))
   logs[name]=rows
   console.log(name,rows.length,'ticks',Math.max(...rows.map(x=>x.gear)),'max gear',rows.filter(x=>x.flame).length,'lit')
  }
  for(const key of ['off','brake','cool','empty'])assert(logs['boost-'+key].every(x=>!x.flame&&!x.delivery),key)
  // UI-TEST-03 added launch boost. Keep the original 3 m/s input and
  // require actual acceleration, delivered thrust and a visible flame.
  const launch=logs['boost-slow']
  assert(launch.some(r=>r.flame&&r.delivery>0)&&launch.at(-1).speedMps>launch[0].speedMps)
  assert.equal(logs['boost-cap'][0].delivery,0)
  assert(logs['boost-drain'].some(r=>r.boostState==='Empty')&&logs['boost-drain'].at(-1).delivery===0)
  const on=logs['boost-on']
  assert(on.some(x=>x.flame)&&!on.at(-1).flame&&on[79].speedMps>logs['boost-off'][79].speedMps)
  assert(logs.drive.some(r=>r.flame&&Math.abs(r.leanRad)>.1))
  assert(logs.shift.some(x=>x.gear>1)&&logs.shift.some(x=>x.brake))
  if(contact){
   const all=Object.values(logs).flat()
   assert.equal(all.length,8570)
   const ranges=model.digits.map((bone,i)=>{
    const values=all.map(r=>r.angles[i])
    return {name:model.hierarchy[bone].name,min:Math.min(...values),max:Math.max(...values)}
   })
   write('digits.json',ranges)
   if(moving)assert(ranges.every(v=>v.max-v.min>.001),'each local joint must articulate')
  }
  write('sizes.json',Object.fromEntries(Object.entries(logs).map(([k,r])=>[k,r.length])))
 }finally{await finish()}
}


// Independent inspection lenses. The left view is the unmodified game render.
// The labels and close lenses live on a separate canvas outside the game.
function photos(){
 const a=audit,r=a.me,T=THREE,V=(...x)=>new T.Vector3(...x)
 const src=a.renderer.domElement,canvas=document.createElement('canvas')
 canvas.width=1440;canvas.height=656
 const c=canvas.getContext('2d'),render=a.renderer.render.bind(a.renderer)
 const camera=new T.PerspectiveCamera(36,16/9,.01,500)
 const world=x=>x.applyMatrix4(r.body.matrixWorld)
 const point=k=>V().setFromMatrixPosition(r.rig.bones[k].joint.matrixWorld)
 function label(x,y,s,size,col,w=600){
  c.fillStyle=col;c.font=w+' '+size+'px Arial';c.fillText(s,x,y)
 }
 function lens(target,eye,field){
  camera.fov=field;camera.updateProjectionMatrix()
  camera.position.copy(eye);camera.lookAt(target);camera.updateMatrixWorld()
  a.renderer.setRenderTarget(null)
  render(a.scene,camera)
 }
 window.photograph=(name,step,still)=>{
  const entry=trial.advance(step).at(-1).row
  const crash=name==='impact-left'||name==='wall-right',gear=name==='shift'
  const x=read()
  c.fillStyle='#0b1421';c.fillRect(0,0,1440,656)
  c.drawImage(src,0,54,960,540)
  label(22,35,'MOTO APEX     /     VELA 05',20,'#eaf1fb',700)
  label(382,35,crash?'IMPACT   +   REJOIN':gear?'UPSHIFT   +   BRAKING':'BOOST   +   REVERSAL',18,'#8edee1')
  label(786,35,(entry.tick/120).toFixed(3)+' s',19,'#eaf1fb')
  label(979,35,crash?'RIDER   /   BIKE':gear?'POSTURE   /   LEFT BOOT':'POSTURE   /   EXHAUST',18,'#eaf1fb')
  const rider=point('Pelvis'),bike=world(V(0,.63,0)),mid=point('Neck').lerp(rider,.53)
  const ahead=a.camera.getWorldDirection(V());ahead.y=0;ahead.normalize()
  const across=ahead.clone().cross(V(0,1,0))
  if(crash)lens(mid,mid.clone().addScaledVector(across,3.9).add(V(0,.77,0)),36)
  else lens(world(V(0,.85,.02)),world(V(-3.2,1.16,.4)),30)
  c.drawImage(src,962,54,478,269)
  if(crash)lens(bike,bike.clone().addScaledVector(across,-3.8).add(V(0,1.14,0)),35)
  else if(gear)lens(world(V(.225,.445,-.257)),world(V(1.18,.47,-.08)),28)
  else lens(world(V(-.28,.574,-.83)),world(V(-1.62,.79,-1.34)),28)
  c.drawImage(src,962,325,478,269)
  label(22,633,crash?entry.stage:entry.input.toUpperCase().replaceAll('+','   +   '),20,'#8edee1')
  label(452,633,Math.round(entry.speedMps*3.6)+' km/h',20,'#ffffff')
  label(643,633,'Gear   '+(r.fall?'N':r.gear),19,'#dde5f1')
  label(809,633,Math.round(x.rpm)+' rpm',19,'#dde5f1')
  label(1023,633,crash?'Phase   '+(entry.phase??'Ride'):'Boost   '+Math.round(x.delivery*100)+'%',19,'#dde5f1')
  label(1254,633,'Tick   '+entry.tick,19,'#9fb5ce')
  const shots={}
  const shot=(name,target,eye,angle)=>{lens(world(V(...target)),world(V(...eye)),angle);shots[name]=src.toDataURL()}
  if(still&&!crash){
   shot('seat',[0,.86,-.18],[-1.92,1.03,-.58],29)
   shot('right',[-.298,.9,.32],[-.89,1.18,.59],26)
   shot('left',[.298,.9,.32],[.89,1.18,.59],26)
   shot('boot',[.21,.41,-.25],[1.13,.46,-.18],28)
   shot('pipe',[-.28,.57,-.81],[-1.57,.85,-1.37],30)
  }
  return {entry,x,shots,frame:canvas.toDataURL('image/jpeg',.954)}
 }
}
async function movie(){
 const dir=path.join(out,'frames')
 fs.mkdirSync(dir,{recursive:true})
 const save=(name,v)=>fs.writeFileSync(path.join(dir,name),Buffer.from(v.split(',')[1],'base64'))
 const list=[]
 for(const name of mode==='walk'?['wall-right']:['drive','shift','impact-left']){
  const {page,meta,finish}=await open({assisted:true,width:800,height:450})
  try{
   const rows=JSON.parse(fs.readFileSync(path.join(out,name+'.json')))
   await page.evaluate(instruments)
   await page.evaluate(photos)
   await page.evaluate(replay+'('+JSON.stringify({fixtures,observe:false,renderEvery:5})+')')
   await page.evaluate(n=>trial.seed(n),name)
   const segment=[]
   for(let i=5;i<=rows.length;i+=5){
    const still=[5,180,260,415].includes(i)
    const {entry,x,shots,frame}=await page.evaluate(([n,i])=>photograph(n,5,i),[name,still])
    const ref=rows[i-1]
    for(const k of ['tick','stage','gear','speedMps','leanRad','flame','delivery','forkMm','shockMm','rpm','tuck']){
     const actual=k in entry?entry[k]:x[k]
     if(typeof actual==='number')assert(Math.abs(actual-ref[k])<1e-6,name+' tick '+i+' '+k+' '+actual+' '+ref[k])
     else assert.equal(actual,ref[k])
    }
    const file=name+'-'+String(i).padStart(4,'0')+'.jpg'
    save(file,frame)
    for(const [k,image] of Object.entries(shots))save(name+'-'+i+'-'+k+'.png',image)
    segment.push(file)
    if(mode==='pilot'&&i>=10)break
   }
   list.push({name,frames:segment,device:meta.dev})
   console.log(name,segment.length,'frames reproduced')
  }finally{await finish()}
 }
 write(mode==='walk'?'walk.json':'film.json',list)
}
if(require.main!==module)module.exports={open,write,out,replay,fixtures,instruments,probe}
else (film||mode==='walk'?movie():measure()).catch(e=>{console.error(e);process.exitCode=1})
