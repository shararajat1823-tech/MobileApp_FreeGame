// Run after motion.cjs, using the same folder. Capture every fifth tick at 120 Hz.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {open,write,out,replay,fixtures,instruments,probe}=require('./motion.cjs')
const width=768,height=432
function lens(){
 const a=audit,r=a.me,T=THREE,V=(...n)=>new T.Vector3(...n)
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=1440;canvas.height=624
 const src=a.renderer.domElement,cam=new T.PerspectiveCamera(30,16/9,.01,500)
 const world=(...xyz)=>V(...xyz).applyMatrix4(r.body.matrixWorld)
 const bones=r.rider.getObjectByProperty('isSkinnedMesh',true).skeleton.bones
 const pos=b=>V().setFromMatrixPosition(b.matrixWorld)
 const joint=k=>pos(r.rig.bones[k].joint)
 const point=p=>{const v=p.clone().project(cam);return [1200+v.x*240,445-v.y*135]}
 const label=(text,x,y,colour='#d1e5fa')=>{c.fillStyle=colour;c.fillText(text,x,y)}
 function shoot(at,eye,field){
  cam.position.copy(eye);cam.lookAt(at);cam.fov=field;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  a.renderer.setRenderTarget(null);a.renderer.render(a.scene,cam)
 }
 function overlay(row,crash){
  c.drawImage(src,960,310,480,270)
  c.save();c.beginPath();c.rect(960,310,480,270);c.clip()
  c.strokeStyle='#74f2ed';c.lineWidth=1.15
  for(const b of bones){
   if(!b.parent?.isBone)continue
   c.beginPath();c.moveTo(...point(pos(b.parent)));c.lineTo(...point(pos(b)));c.stroke()
  }
  const dot=(p,col)=>{c.fillStyle=col;c.beginPath();c.arc(...point(p),3.3,0,Math.PI*2);c.fill()}
  const p=probe.points[row.vertex]
  if(crash){
   const q=p.clone();q.y-=row.minMm/1000
   dot(p,'#ff506d');dot(q,'#ffd75f')
   c.strokeStyle='#ffd75f';c.lineWidth=2;c.beginPath();c.moveTo(...point(p));c.lineTo(...point(q));c.stroke()
  }else{
   const steer=r.bike.getObjectByName('Vela_Steer')
   for(const s of [1,-1]){
    dot(probe.points[s===1?5597:7650],'#ff506d')
    dot(V(s*.302,.889,.3325).sub(steer.position).applyMatrix4(steer.matrixWorld),'#ffd75f')
   }
  }
  c.restore()
 }
 window.shutter=(name,step)=>{
  const {row}=trial.advance(step).at(-1),crash=['impact-left','impact-right','wall-right'].includes(name)
  Object.assign(row,read())
  const m=measureGloves(),shots={}
  const still=name==='drive'&&[15,180,240,420].includes(row.tick)||name==='sharp'&&row.tick===95
  c.fillStyle='#111b27';c.fillRect(0,0,1440,624);c.font='bold 19px Arial'
  c.drawImage(src,0,40,960,540)
  if(still)shots.play=src.toDataURL()
  const side=name==='impact-right'?-1:1
  const mid=joint('Neck').lerp(joint('Pelvis'),.66)
  const forward=a.camera.getWorldDirection(V());forward.y=0;forward.normalize()
  const across=forward.clone().cross(V(0,1,0))
  function zoom(s){shoot(world(.302*s,.89,.33),world(.78*s,1.03,.51),24)}
  if(crash)shoot(mid,mid.clone().addScaledVector(across,side*3.55).add(V(0,.64,0)),36)
  else zoom(name==='sharp'?1:-1)
  if(crash&&[120,240,300,465,720,1005,1160,1260].includes(row.tick))shots.contact=src.toDataURL()
  c.drawImage(src,960,40,480,270)
  if(!crash)shoot(world(0,.88,.1),world(-1.65,1.27,.93),35)
  overlay(row,crash)
  label('MOTO APEX     /     LANCE',19,27)
  label(name.toUpperCase()+'      TICK '+row.tick+'      '+(row.tick/120).toFixed(3)+' s',416,27,'#86dedc')
  label(crash?'SKIN  /  ROAD':'PALM  /  RUBBER',985,27,'#ffd75f')
  label(row.stage+'    '+row.input.toUpperCase(),20,608)
  label(Math.round(row.speedMps*3.6)+' km/h',473,608)
  label('GROUND   '+row.minMm.toFixed(2)+' mm',655,608,row.minMm< -10?'#ff506d':'#8de2e0')
  label(crash?row.region:'PALMS   '+m.left.anchor.toFixed(1)+'   /   '+m.right.anchor.toFixed(1)+' mm',979,608)
  if(still){
   for(const [k,v] of [['front',[.04,1.36,3.9]],['side',[3.78,1.28,.14]],['rear',[.05,1.43,-3.94]]]){
    shoot(world(0,.83,.015),world(...v),32);shots[k]=src.toDataURL()
   }
   zoom(1);shots.left=src.toDataURL()
   zoom(-1);shots.right=src.toDataURL()
  }
  return {row,shots,frame:canvas.toDataURL('image/jpeg',.945)}
 }
}
async function capture(){
 const folder=path.join(out,'film')
 fs.mkdirSync(folder,{recursive:true})
 const writeImage=(file,data)=>fs.writeFileSync(path.join(folder,file),Buffer.from(data.split(',')[1],'base64'))
 const frames=[]
 const {page,finish,meta}=await open({assisted:true,width,height})
 try{
  await page.evaluate(probe+'()')
  await page.evaluate(replay+'('+JSON.stringify({fixtures,observe:true,renderEvery:5})+')')
  await page.evaluate(instruments)
  await page.evaluate(require('./contact.cjs'))
  await page.evaluate(lens)
  for(const name of ['drive','sharp','shift','impact-left','impact-right','wall-right']){
   const ref=JSON.parse(fs.readFileSync(path.join(out,name+'.json')))
   await page.evaluate(n=>trial.seed(n),name)
   for(let tick=5;tick<=ref.length;tick+=5){
    const {row,shots,frame}=await page.evaluate(n=>shutter(n,5),name)
    for(const k of ['stage','tick','input','falls','vertex'])assert.equal(row[k],ref[tick-1][k],name+' '+tick+' '+k+' '+row[k]+' vs '+ref[tick-1][k])
    for(const k of ['minMm','leanRad','speedMps','delivery'])assert(Math.abs(row[k]-ref[tick-1][k])<1e-5,name+' '+tick+' '+k+' '+row[k]+' vs '+ref[tick-1][k])
    const file=String(frames.length).padStart(4,'0')+'.jpg'
    writeImage(file,frame)
    for(const [k,v] of Object.entries(shots))writeImage(name+'-'+tick+'-'+k+'.png',v)
    frames.push({name,tick,stage:row.stage,file})
   }
   // motion.cjs finishes its current 48-tick read even on recovery.
   const end=fixtures.some(f=>f[0]===name)?Math.ceil(ref.length/48)*48:ref.length
   await page.evaluate(n=>{trial.advance(n)},end-5*Math.floor(ref.length/5))
   console.log(name,frames.length)
  }
  write('film.json',{width,height,meta,frames})
 }finally{await finish()}
}
capture().catch(e=>{console.error(e);process.exitCode=1})
