// From the repository root, run with an external output directory. This is
// diagnostic geometry rebuilt from the game's own decoder in an isolated page.
const {run,write}=require(require('node:path').resolve('tools/bike-audit/browser.cjs'))
const assert=require('node:assert/strict')

function inspect(){
  const T=THREE,V=T.Vector3,gl=audit.renderer.getContext()
  const round=x=>Math.round(x*1e5)/1e5
  const vec=p=>p.toArray().map(round)
  const caps={}
  for(const k of ['MAX_TEXTURE_SIZE','MAX_RENDERBUFFER_SIZE','MAX_SAMPLES','MAX_VERTEX_UNIFORM_VECTORS','MAX_TEXTURE_IMAGE_UNITS']){
    caps[k]=gl.getParameter(gl[k])
  }
  const extensions=gl.getSupportedExtensions()
  const inventory={}
  for(const [key,source] of Object.entries({bike:vxFleet.bike,grid:vxFleet.grid,rider:vxFleet.rider})){
    const meshes=[]
    source.traverse(o=>{
      if(!o.isMesh)return
      const g=o.geometry,m=o.material
      meshes.push({name:o.name,material:m.name,type:m.type,vertices:g.attributes.position.count,
        triangles:(g.index?.count||g.attributes.position.count)/3,attributes:Object.keys(g.attributes),
        maps:Object.keys(m).filter(k=>m[k]?.isTexture),morphs:Object.keys(g.morphAttributes)})
    })
    const sum=rows=>({vertices:rows.reduce((s,m)=>s+m.vertices,0),triangles:rows.reduce((s,m)=>s+m.triangles,0)})
    inventory[key]={...sum(meshes),uv:sum(meshes.filter(m=>m.attributes.includes('uv'))),meshes}
  }
  const suit=vxClone(vxFleet.rider)
  const r=vxRider(T,suit,()=>new T.Texture(),1)
  const m=suit.getObjectByProperty('isSkinnedMesh',true),g=m.geometry
  const {position,skinIndex,skinWeight}=g.attributes
  const verts=position.count,bones=m.skeleton.bones
  const byBone=bones.map((b,i)=>({name:b.name,parent:bones.indexOf(b.parent),influenced:0,dominant:0}))
  const influences=[0,0,0,0,0],raw=new Map(),ids=[],dominant=[]
  let maxError=0,invalid=0,negative=0
  for(let i=0;i<verts;i++){
    const a=new T.Vector4().fromBufferAttribute(skinIndex,i).toArray()
    const w=new T.Vector4().fromBufferAttribute(skinWeight,i).toArray()
    maxError=Math.max(maxError,Math.abs(w.reduce((v,k)=>v+k,0)-1))
    influences[w.filter(v=>v>0).length]++
    for(let j=0;j<4;j++){
      if(w[j]<0)negative++
      if(w[j]>0){
        if(!byBone[a[j]])invalid++
        else byBone[a[j]].influenced++
      }
    }
    const top=a[w.indexOf(Math.max(...w))]
    dominant.push(top)
    byBone[top].dominant++
    const xyz=new V().fromBufferAttribute(position,i).toArray().join(',')
    if(!raw.has(xyz))raw.set(xyz,raw.size)
    ids[i]=raw.get(xyz)
  }
  const edges=new Map(),seams=new Map(),index=g.index.array
  function count(map,u,v){
    const key=Math.min(u,v)*verts+Math.max(u,v)
    map.set(key,(map.get(key)||0)+1)
  }
  for(let i=0;i<index.length;i+=3){
    for(let j=0;j<3;j++){
      const u=index[i+j],v=index[i+(j+1)%3]
      count(edges,u,v);count(seams,ids[u],ids[v])
    }
  }
  const topology=map=>({edges:map.size,one:[...map.values()].filter(n=>n===1).length,
    moreThanTwo:[...map.values()].filter(n=>n>2).length})
  const pairs=[...edges.keys()].map(k=>[Math.floor(k/verts),k%verts])
  function surface(){
    r.pivot.updateMatrixWorld(true)
    return Array.from({length:verts},(_,i)=>m.getVertexPosition(i,new V()).applyMatrix4(m.matrixWorld))
  }
  const bind=surface(),box=new T.Box3().setFromPoints(bind)
  const bonesM=Object.fromEntries(Object.entries(r.bones).map(([key,b])=>[key,vec(b.pos)]))
  const lengths=pairs.map(([i,j])=>bind[i].distanceTo(bind[j]))
  const fingerQ=bones.filter(b=>b.name.includes('Finger')).map(b=>[b,b.quaternion.clone()])
  const poses={}
  const delta=(u,v)=>round(r.bones[u].pos.distanceTo(r.bones[v].pos))
  const segments={shoulders:delta('L_UpperArm','R_UpperArm'),hips:delta('L_Thigh','R_Thigh'),upperArm:delta('L_UpperArm','L_Forearm'),forearm:delta('L_Forearm','L_Hand'),thigh:delta('L_Thigh','L_Calf'),shin:delta('L_Calf','L_Foot')}
  for(const [name,pose] of Object.entries({
    upright:()=>r.pose(0,0,0,0),tucked:()=>r.pose(0,1,0,0),
    left:()=>r.pose(.85,.6,0,0),right:()=>r.pose(-.85,.6,0,0),
    braking:()=>r.pose(0,.15,1,0),mountL:()=>r.mountBike(-1,.5),mountR:()=>r.mountBike(1,.5)
  })){
    pose()
    const points=surface(),ratios=[],hotspots={}
    for(let k=0;k<pairs.length;k++){
      if(lengths[k]<.002)continue
      const [i,j]=pairs[k],ratio=points[i].distanceTo(points[j])/lengths[k]
      ratios.push(ratio)
      if(ratio<.7||ratio>1.3){
        const bone=byBone[dominant[i]].name
        hotspots[bone]=(hotspots[bone]||0)+1
      }
    }
    ratios.sort((a,b)=>a-b)
    const at=p=>round(ratios[Math.floor(p*ratios.length)])
    const changed=fingerQ.filter(([b,q])=>q.clone().normalize().angleTo(b.quaternion.clone().normalize())>1e-4).length
    const contacts={},kneeCentresM=[]
    if(!name.startsWith('mount')){
      for(const [s,side] of [[1,'L_'],[-1,'R_']]){
        const bank=name==='left'?.85:name==='right'?-.85:0
        // Diagnostic only: level road with nominal static sag and prescribed bank.
        const knee=r.bones[side+'Calf'].joint.getWorldPosition(new V())
        knee.y-=vxSeat.sag
        knee.applyAxisAngle(new V(0,0,1),bank)
        kneeCentresM.push(round(knee.y+.04*Math.abs(bank)))
        for(const [joint,target] of [['Hand',new V(s*.307,1.148,.26)],['Foot',new V(s*.255,.48,-.327)]]){
          const b=r.bones[side+joint].joint
          contacts[side+joint]=round(b.getWorldPosition(new V()).distanceTo(target))
        }
      }
    }
    poses[name]={sampled:ratios.length,p01:at(.01),p99:at(.99),outside30:ratios.filter(v=>v<.7||v>1.3).length,
      hotspots:Object.entries(hotspots).sort((a,b)=>b[1]-a[1]).slice(0,4),changedFingerLocals:changed,targetErrorM:contacts,kneeCentresM}
  }
  return {caps,extensions,inventory,rider:{segments,bindDimensionsM:vec(box.getSize(new V())),bonesM,byBone,influences,
    invalid,negative,maxError,uniquePositions:raw.size,indexed:topology(edges),weldedExact:topology(seams),poses}}
}

run(async open=>{
  const {page,meta}=await open()
  const result=await page.evaluate(inspect)
  assert.equal(result.rider.invalid,0)
  assert.equal(result.rider.influences.reduce((a,b)=>a+b),result.inventory.rider.vertices)
  write('mesh.json',{commit:meta.commit,chrome:meta.chrome,...result})
  console.log('Decoded rider and both motorcycles, sampled seven poses.')
}).catch(err=>{console.error(err);process.exitCode=1})
