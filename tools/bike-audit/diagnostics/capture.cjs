// Capture only genuine WebGL frames. Paint readouts on a separate 2D copy.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {run,out,write}=require('../browser.cjs')
const fixtures=require('../../../docs/aaa-motorcycle/qa/phase-00/runs.json').impacts
const install=require('./probe.cjs')
const replay=require('./replay.cjs')
const save=(file,data)=>fs.writeFileSync(path.join(out,file),Buffer.from(data.split(',')[1],'base64'))

function photograph({advance,overlay,studio}) {
  const a=window.audit, r=a.me, T=THREE, p=window.probe
  const entry=advance?trial.advance(advance).at(-1):null
  const source=a.renderer.domElement, {width:w,height:h}=source
  let camera=a.camera
  if (studio) {
    const detail=studio==='hand'
    const field=detail?.31:2.05
    const c=new T.OrthographicCamera(-field,field,field*h/w,-field*h/w,.01,20)
    const target=detail?p.anchors(1)[0]:new T.Vector3(0,.83,0).applyMatrix4(r.body.matrixWorld)
    c.position.copy(new T.Vector3(4,.87,1.48).applyMatrix4(r.body.matrixWorld))
    c.lookAt(target)
    camera=c
    // Terminal inspection only, after the race frames are saved.
    const scene=new T.Scene()
    scene.background=new T.Color(0x101926)
    scene.add(r.bike)
    const keep=new Set()
    r.rig.mount.traverse(o=>keep.add(o))
    scene.traverse(o=>{if ((o.isMesh || o.isSprite) && !keep.has(o)) o.visible=false})
    // Depth prepass prevents far-side edges obscuring the front surface.
    const solid=new T.MeshBasicMaterial({color:0x162635,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})
    const wire=new T.MeshBasicMaterial({wireframe:true,color:0x6992ab})
    const clear=a.renderer.autoClear
    scene.overrideMaterial=solid
    a.renderer.render(scene,c)
    scene.background=null
    scene.overrideMaterial=wire
    a.renderer.autoClear=false
    a.renderer.render(scene,c)
    a.renderer.autoClear=clear
    solid.dispose()
    wire.dispose()
  }
  const raw=source.toDataURL('image/jpeg',.94)
  const result={raw,row:entry?.row,camera:camera.position.toArray(),widthPx:w,heightPx:h}
  if (!overlay) return result
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d')
  ctx.drawImage(source,0,0)
  function screen(v) {
    const pt=v.clone().project(camera)
    return [(1+pt.x)*w/2,(1-pt.y)*h/2]
  }
  function dot(v,color,radius=3) {
    ctx.beginPath()
    ctx.arc(...screen(v),radius,0,Math.PI*2)
    ctx.fillStyle=color
    ctx.fill()
    ctx.lineWidth=1
    ctx.strokeStyle='#061422'
    ctx.stroke()
  }
  function line(v,u,color) {
    ctx.beginPath()
    ctx.moveTo(...screen(v))
    ctx.lineTo(...screen(u))
    ctx.strokeStyle='#03101c'
    ctx.lineWidth=3.4
    ctx.stroke()
    ctx.strokeStyle=color
    ctx.lineWidth=1.75
    ctx.stroke()
  }
  const skin=r.rider.getObjectByProperty('isSkinnedMesh',true)
  for (const b of skin.skeleton.bones) {
    if (b.parent.isBone && b.parent.name!=='_rootJoint') {
      line(p.world(b),p.world(b.parent),b.name.includes('Finger')?'#ffd05d':'#4efaff')
    }
  }
  const bar='#ffae40', surface='#8fff76', wheel='#dcafff'
  for (const [sign,key] of [[1,'L'],[-1,'R']]) {
    const pair=p.anchors(sign)
    for (const [i,suffix] of ['PalmId','BootId'].entries()) {
      const q=p.points[(entry?.row??window.lastReading)[key+suffix]]
      line(pair[i],q,bar)
      dot(pair[i],bar,4)
      dot(q,surface)
    }
  }
  dot(p.seat(),bar)
  for (const hub of r.wheels) {
    const v=p.world(hub)
    line(v,new T.Vector3(0,.24,0).applyMatrix4(hub.matrixWorld),wheel)
    dot(v,wheel,4)
  }
  const row=entry?.row??window.lastReading
  window.lastReading=row
  if (row.vertex!==null) {
    const v=p.points[row.vertex]
    line(v,v.clone().add(new T.Vector3(0,-row.minMm/1000,0)),'#ff4165')
    dot(v,'#ff4165',4)
  }
  ctx.fillStyle='rgba(5,14,26,.92)'
  ctx.fillRect(10,10,306,58)
  ctx.font='bold 15px sans-serif'
  ctx.fillStyle='#ffffff'
  ctx.fillText((studio?'Wireframe':row.stage)+'   /   tick '+row.tick+'   /   '+row.simS.toFixed(3)+' s',20,32)
  ctx.font='13px monospace'
  ctx.fillStyle='#ff8c9e'
  ctx.fillText('Road '+(row.minMm?.toFixed(1)??'—')+' mm   '+(row.region??'').replace('Bip001_',''),20,54)
  ctx.fillStyle='#071525'
  ctx.fillRect(10,h-33,385,23)
  ctx.font='bold 12px sans-serif'
  for (const [label,x,color] of [['Skeleton',19,'#4efaff'],['IK target',90,bar],['Skin',164,surface],['Axle',216,wheel],['Lowest vertex',270,'#ff8c9e']]) {
    ctx.fillStyle=color
    ctx.fillText(label,x,h-17)
  }
  result.overlay=canvas.toDataURL('image/jpeg',.95)
  return result
}

run(async open=>{
  const {page,meta}=await open({width:768,height:432,touch:true})
  const fps=10, geometryOnly=process.argv.includes('--geometry-only')
  const renderEvery=geometryOnly?480:120/fps
  const rows=[]
  for (const folder of ['raw','overlay']) fs.mkdirSync(path.join(out,folder),{recursive:true})
  await page.evaluate(install)
  await page.evaluate(replay,{fixtures,observe:true,renderEvery})
  const clips={'impact-left':118,'wall-right':76,sharp:26,drive:40}
  if (geometryOnly) {
    await page.evaluate(()=>trial.seed('drive'))
    const {row}=await page.evaluate(photograph,{advance:480,overlay:true})
    write('inspection.json',{meta,row})
  } else for (const [name,length] of Object.entries(clips)) {
    await page.evaluate(id=>trial.seed(id),name)
    for (let i=0;i<length;i++) {
      const {raw,overlay,...data}=await page.evaluate(photograph,{advance:renderEvery,overlay:true})
      const file=String(rows.length).padStart(4,'0')+'.jpg'
      save('raw/'+file,raw)
      save('overlay/'+file,overlay)
      if (i%20===0 || data.row.stage!==rows.at(-1)?.row.stage) console.log(name,i,file,data.row.stage)
      rows.push({name,file,...data})
    }
  }
  const wire=await page.evaluate(photograph,{studio:true,overlay:true})
  save('wire.jpg',wire.raw)
  save('geometry.jpg',wire.overlay)
  const close=await page.evaluate(photograph,{studio:'hand',overlay:true})
  save('hand-wire.jpg',close.raw)
  save('hand.jpg',close.overlay)
  if (geometryOnly) return
  assert(rows.some(x=>x.row.stage==='Walking') && rows.some(x=>x.row.stage==='Mounting'))
  assert(rows.some(x=>x.row.boost>.5))
  write('frames.json',{meta,fps,clips,rows})
}).catch(e=>{console.error(e);process.exitCode=1})
