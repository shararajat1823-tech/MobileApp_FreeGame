// Sample the real skinned surface against the two triangles of each road strip.
// All distances are metres. This is a probe, not a replacement collision model.
const {run,write}=require('./browser.cjs')
const assert=require('node:assert/strict')

function inspect(){
  const a=window.audit, r=a.me, V=THREE.Vector3
  const hairpin=Array.from(a.limits,(_,i)=>i*a.length/a.limits.length)
    .sort((x,y)=>Math.abs(a.bend(y))-Math.abs(a.bend(x)))[0]
  const handling=[]
  for(const [name,s,v] of [['straight',12,0],['slalom',12,28],['hairpin',hairpin-7,56],['braking',12,56]]){
    a.keys.clear();a.resetGrid()
    Object.assign(r,{s,x:0,v})
    let lean=0,assist=0,lane=0
    for(let i=0;i<270;i++){
      a.keys.clear()
      a.keys.add(name==='braking'?'brake':'gas')
      if(name==='slalom'||name==='hairpin')a.keys.add(Math.floor(i/45)%2?'right':'left')
      a.drive(r,1/120)
      lean=Math.max(lean,Math.abs(r.roll))
      assist=Math.max(assist,r.assistance)
      lane=Math.max(lane,Math.abs(r.x))
    }
    handling.push({name,s,v,finalSpeed:r.v,travel:r.travel,lean,assist,lane,falls:r.falls})
  }
  a.keys.clear()
  const geometry=a.asphalt.geometry, index=geometry.index, pos=geometry.attributes.position
  const points=Array.from({length:pos.count},(_,i)=>new V().fromBufferAttribute(pos,i))
  const faces=[]
  for(let i=0;i<index.count;i+=3){
    const [p,q,b]=[0,1,2].map(j=>points[index.getX(i+j)])
    const u=q.clone().sub(p),v=b.clone().sub(p)
    const det=u.x*v.z-u.z*v.x
    faces.push({p,u,v,det})
  }
  const mesh=r.rider.getObjectByProperty('isSkinnedMesh',true)
  const {skinIndex,skinWeight}=mesh.geometry.attributes
  const p=new V()
  function lowest(){
    const center=Math.floor(r.fall.s/a.length*(faces.length/2))
    let min=Infinity, vertex=-1, missing=0
    // These fixtures stay on the opening sector, away from the lap seam.
    const nearby=faces.slice((center-5)*2,(center+6)*2)
    for(let i=0;i<skinIndex.count;i++){
      mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld)
      let found=false
      for(const {p:b,u,v,det} of nearby){
        const x=p.x-b.x,z=p.z-b.z
        const j=(x*v.z-z*v.x)/det,k=(u.x*z-u.z*x)/det
        if(j<0||k<0||j+k>1)continue
        found=true
        const dy=p.y-(b.y+j*u.y+k*v.y)
        if(dy<min){min=dy;vertex=i}
        break
      }
      if(!found)missing++
    }
    if(vertex<0)throw Error('No surface below the rider')
    const weights=new THREE.Vector4().fromBufferAttribute(skinWeight,vertex).toArray()
    const ids=new THREE.Vector4().fromBufferAttribute(skinIndex,vertex).toArray()
    const bone=mesh.skeleton.bones[ids[weights.indexOf(Math.max(...weights))]].name
    // Cross-check the worst signed offset independently against the complete
    // asphalt mesh. No assumptions about winding or the nearest strip here.
    mesh.getVertexPosition(vertex,p).applyMatrix4(mesh.matrixWorld)
    const ray=new THREE.Raycaster(p.clone().add(new V(0,5,0)),new V(0,-1,0))
    const ground=ray.intersectObject(a.asphalt,false)[0]
    if(!ground || Math.abs(p.y-ground.point.y-min)>1e-5)throw Error('Road probe mismatch')
    return {sim:a.sim,phase:r.fall.phase,stage:r.fall.stage,min,vertex,bone,missing}
  }
  const logs={}
  for(const name of ['impact-left','wall-right','wall-left']){
    a.begin(false);a.step(520)
    if(name==='impact-left'){
      Object.assign(r,{s:54,x:0,v:43})
      Object.assign(a.racers[1],{s:55.9,x:.1,v:14})
    }else{
      const dir=name==='wall-right'?1:-1
      Object.assign(r,{s:37,x:7.349*dir,dx:3.6*dir,v:10})
    }
    a.draw(0)
    const frames=[]
    for(let i=0;i<600;i++){
      a.draw(1000/30)
      if(!r.fall)break
      frames.push(lowest())
    }
    logs[name]=frames
  }
  return {handling,vertices:skinIndex.count,logs}
}
run(async open=>{
  const {page,meta}=await open()
  const result=await page.evaluate(inspect)
  write('contacts.json',{...meta,...result})
  console.log(result.handling)
  assert(result.handling.every(t=>!t.falls))
  for(const [name,rows] of Object.entries(result.logs)){
    assert.equal(rows.at(-1).phase,4)
    for(let i=0;i<=4;i++){
      const phase=rows.filter(r=>r.phase===i), worst=phase.reduce((x,y)=>x.min<y.min?x:y)
      console.log(name,i,phase.length,'frames, lowest',worst.min.toFixed(4),worst.bone,'at',worst.sim.toFixed(3),
        's, off ribbon',Math.max(...phase.map(r=>r.missing)))
    }
  }
}).catch(e=>{console.error(e);process.exitCode=1})
