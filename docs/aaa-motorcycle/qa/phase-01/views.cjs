// Phase 01 evidence only. Run at the repository root with an external output folder.
// Uses the existing tab-only clock, network allowlist and asset checks.
const fs = require('node:fs')
const path = require('node:path')
const {run, write, out} = require(path.resolve('tools/bike-audit/browser.cjs'))
const remote = process.argv.includes('--test')
const writeImage = (file, buf) => fs.writeFileSync(path.join(out, file), Buffer.from(buf,'base64'))

function studioViews() {
  const a = window.audit, T = THREE, images = {}, bounds = {}
  const {renderer, studio, me} = a
  const {mount, pivot} = me.rig
  const aspect = renderer.domElement.width / renderer.domElement.height
  studio.add(me.bike)
  me.rider.visible = true
  me.rig.pose(0,.25,0,0)
  const previous = new Map()
  mount.traverse(o => { if (o.isMesh) previous.set(o, o.visible) })
  const rider = new Set()
  pivot.traverse(o => rider.add(o))
  // Do not change the rig or mesh transforms. Hide only the other subject.
  for (const subject of ['bike','rider']) {
    const box = new T.Box3()
    studio.updateMatrixWorld(true)
    for (const [mesh,visible] of previous) {
      mesh.visible = visible && rider.has(mesh) === (subject === 'rider')
      if (!mesh.visible) continue
      const v = new T.Vector3()
      for (let i=0; i<mesh.geometry.attributes.position.count; i++)
        box.expandByPoint(mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld))
    }
    if (box.isEmpty()) throw Error('Empty subject')
    const centre = box.getCenter(new T.Vector3()), size = box.getSize(new T.Vector3())
    bounds[subject] = {size:size.toArray(),centre:centre.toArray()}
    const extent = .57*Math.max(size.y,size.z/aspect,size.x/aspect)
    for (const [view,x,y,z] of [['front',0,0,-4],['side',4,0,0],['rear',0,0,4],['wire',3,.7,-3],['detail',3,1,-2]]) {
      const field = view === 'detail' ? .35 : extent
      const target = view === 'detail' ? new T.Vector3(0,subject==='bike'?.62:1.25,-.32) : centre
      const c = new T.OrthographicCamera(-field*aspect,field*aspect,field,-field,.01,30)
      c.position.copy(target).add(new T.Vector3(x,y,z))
      c.lookAt(target)
      const scene = view === 'wire' ? new T.Scene() : studio
      if (scene !== studio) {
        scene.background = new T.Color(0x0a1522)
        scene.overrideMaterial = new T.MeshBasicMaterial({wireframe:true,color:0x64d7f5})
        scene.add(me.bike)
      }
      renderer.render(scene,c)
      images[subject+'-'+view] = renderer.domElement.toDataURL('image/png').split(',')[1]
      if (scene !== studio) {
        scene.overrideMaterial.dispose()
        studio.add(me.bike)
      }
    }
  }
  for (const [mesh,visible] of previous) mesh.visible = visible
  me.rider.visible = false
  a.scene.add(me.bike)
  return {bounds, images}
}

function seed(name) {
  const a = window.audit
  a.keys.clear()
  a.begin(false)
  a.step(520)
  const bend = Array.from(a.limits,(_,i)=>i*a.length/a.limits.length)
    .sort((x,y)=>Math.abs(a.bend(y))-Math.abs(a.bend(x)))[0]
  const setup = {
    front:[[54,0,43,0],[55.9,.1,14,0]],
    wall:[[37,7.349,10,3.6]],
    sharp:[[bend-7,0,56,0]]
  }
  setup[name].forEach(([s,x,v,dx],i)=>Object.assign(a.racers[i],{s,x,v,dx}))
  a.draw(0)
}

function record({name,i}) {
  const a=window.audit
  a.keys.clear()
  if(name==='start' && a.status==='race'){
    if(a.sim<3.4) a.keys.add('boost')
    if(a.sim>1 && a.sim<1.85) a.keys.add('left')
    if(a.sim>=1.85 && a.sim<3.1) a.keys.add('right')
  }
  if(name==='sharp') a.keys.add((Math.floor(i/4)%2)?'right':'left')
  // One image per 12 simulation ticks. No synthetic or interpolated images.
  a.draw(100)
  const image=a.renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1]
  return {image, row:{i,sim:a.sim,state:a.status,keys:[...a.keys],cam:a.camera.position.toArray(),
    actors:a.racers.slice(0,2).map(p=>[p.s,p.x,p.v,p.roll,p.delivery,p.assistance,p.dive,p.squat,
      p.rig.wheels[0].rotation.x,p.rig.wheels[0].rotation.y,p.falls,p.fall?.stage,p.fall?.phase])}}
}

run(async open=>{
  if(!remote && !process.argv.includes('--motion-only')){
    const {page,meta} = await open({width:1280,height:720})
    await page.evaluate(()=>audit.draw(100))
    const {images,bounds} = await page.evaluate(studioViews)
    for(const [name,data] of Object.entries(images)) writeImage(name+'.png',data)
    write('studio.json',{meta,bounds})
    await page.close()
  }
  if(process.argv.includes('--studio-only')) return
  const {page,meta,click}=await open({remote,width:768,height:432,touch:true})
  await click('go')
  write('source.json',meta)
  const fields='s x v roll boost assistance dive squat frontSpin steering falls stage phase'.split(' ')
  for(const [name,count] of Object.entries({start:92,sharp:26,front:118,wall:75})){
    if(name!=='start') await page.evaluate(seed,name)
    const rows=[]
    for(let i=0;i<count;i++){
      const {image,row}=await page.evaluate(record,{name,i})
      writeImage(name+'-'+i+'.jpg',image)
      rows.push(row)
    }
    write(name+'.json',{fps:10,fields,rows})
    console.log(name,rows.length,[...new Set(rows.map(r=>r.actors[0][11]))])
  }
}).catch(e=>{console.error(e);process.exitCode=1})
