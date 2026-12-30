// Sent only to a disposable Playwright page. Reads the committed pose after frame().
// No bone, camera, collision, input or material writes to the observed actors.
module.exports = function install() {
  const a = window.audit, r = a.me, T = THREE
  const V = (...args) => new T.Vector3(...args)
  const world = o => V().setFromMatrixPosition(o.matrixWorld)
  const skin = r.rider.getObjectByProperty('isSkinnedMesh', true)
  const bones = skin.skeleton.bones, g = skin.geometry
  const {position, skinIndex, skinWeight} = g.attributes
  const points = Array.from({length:position.count}, () => V())
  const regions = {}, dominant = [], weights = {invalid:0, maxSumError:0, influences:[0,0,0,0,0]}
  const vector = (attr,i) => new T.Vector4().fromBufferAttribute(attr,i).toArray()
  for (let i=0; i<points.length; i++) {
    const w = vector(skinWeight,i), ids = vector(skinIndex,i)
    weights.influences[w.filter(n => n>0).length]++
    weights.maxSumError = Math.max(weights.maxSumError, Math.abs(w.reduce((s,n)=>s+n,0)-1))
    if (w.some((n,j)=>!Number.isFinite(n) || n<0 || (n>0 && !bones[ids[j]]))) weights.invalid++
    const id = ids[w.indexOf(Math.max(...w))]
    dominant.push(id)
    const key = bones[id].name.replace(/^Bip001_/,'').replace(/_0\d+$/,'')
    ;(regions[key] ??= []).push(i)
  }
  const hierarchy = bones.map(b=>({name:b.name,parent:bones.indexOf(b.parent)}))
  const digits = bones.flatMap((b,i)=>b.name.includes('Finger')?[i]:[])
  // Clone once to obtain actual bind-space lengths in metres, independent of riding pose.
  const clone = vxClone(vxFleet.rider)
  const bindRig = vxRider(T,clone,()=>new T.Texture(),1)
  bindRig.pivot.updateMatrixWorld(true)
  const mesh = clone.getObjectByProperty('isSkinnedMesh',true)
  const bind = points.map((_,i)=>mesh.getVertexPosition(i,V()).applyMatrix4(mesh.matrixWorld))
  function localRotation(b) {
    const q=b.quaternion
    if (!(Math.abs(q.lengthSq()-1)<1e-5)) throw Error('Invalid local rotation '+b.name)
    return q.clone().normalize()
  }
  const rest = mesh.skeleton.bones.map(localRotation)
  if (bones.some((b,i)=>b.name!==mesh.skeleton.bones[i].name)) throw Error('Bind order changed')
  const joints = {}
  for (const side of ['L','R']) {
    for (const [label,key] of Object.entries({Knee:'Calf',Elbow:'Forearm',Wrist:'Hand',Ankle:'Foot'})) {
      const joint = bindRig.bones[side+'_'+key].joint
      joints[side+label] = {center:world(joint), edges:[]}
    }
  }
  const seen = new Set(), edges = []
  for (let n=0;n<g.index.count;n++) {
    const u = g.index.getX(n), v = g.index.getX(n%3===2?n-2:n+1)
    const key = Math.min(u,v)*points.length+Math.max(u,v)
    if (seen.has(key)) continue
    seen.add(key)
    const length = bind[u].distanceTo(bind[v])
    if (length<.002) continue // inherited Phase 00 strain population
    const index = edges.push({u,v,length})-1
    for (const joint of Object.values(joints)) {
      if (joint.center.distanceTo(bind[u])<=.08 || joint.center.distanceTo(bind[v])<=.08)
        joint.edges.push(index)
    }
  }
  const inventory = {}
  for (const name of ['rider','bike','grid']) {
    const part = inventory[name] = {vertices:0,triangles:0,meshes:[]}
    vxFleet[name].traverse(o=>{
      if (!o.isMesh) return
      const geo = o.geometry, vertices = geo.attributes.position.count
      const triangles = (geo.index?.count??vertices)/3
      const textures = Object.entries(o.material).filter(([,v])=>v?.isTexture)
        .map(([slot,t])=>({slot,widthPx:t.image?.width,heightPx:t.image?.height}))
      part.vertices+=vertices
      part.triangles+=triangles
      part.meshes.push({name:o.name,vertices,triangles,textures,morphs:Object.keys(geo.morphAttributes)})
    })
  }
  // The indexed road ribbon has two triangles per station. Test in world x,z,
  // including the lap seam. Never turn a point outside the ribbon into zero depth.
  const road = a.asphalt.geometry, faces = []
  const roadPoint = n=>V().fromBufferAttribute(road.attributes.position,road.index.getX(n))
    .applyMatrix4(a.asphalt.matrixWorld)
  for (let i=0;i<road.index.count;i+=3) {
    const b=roadPoint(i), u=roadPoint(i+1).sub(b), v=roadPoint(i+2).sub(b)
    faces.push({b,u,v,det:u.x*v.z-u.z*v.x})
  }
  function roadAt(s) {
    const center = 2*Math.floor(s/a.length*(faces.length/2))
    const local = []
    for (let j=0;j<=8;j++) for (const offset of j?[j,-j]:[0]) {
      const i = ((center+2*offset)%faces.length+faces.length)%faces.length
      local.push(faces[i],faces[i+1])
    }
    return point=>{
      for (const {b,u,v,det} of local) {
        if (!det) continue
        const x=point.x-b.x, z=point.z-b.z
        const p=(x*v.z-z*v.x)/det, q=(u.x*z-u.z*x)/det
        if (p>=0 && q>=0 && p+q<=1) return 1000*(point.y-b.y-p*u.y-q*v.y)
      }
      return null
    }
  }
  const gap = new Array(points.length), ratios = new Float64Array(edges.length)
  const near = (indices,target) => {
    let id=null, min=Infinity
    for (const i of indices) {
      const d=points[i].distanceToSquared(target)
      if (d<min) {id=i; min=d}
    }
    if (id===null) throw Error('Missing surface')
    return {id,mm:1000*Math.sqrt(min)}
  }
  const lowest = ids=>{
    let id=null
    for (const i of ids) if (gap[i]!=null && (id===null || gap[i]<gap[id])) id=i
    return {id,mm:id===null?null:gap[id]}
  }
  const all = points.map((_,i)=>i)
  const boot = side=>regions[side+'_Foot'].concat(regions[side+'_Toe0'])
  const joint = key=>world(r.rig.bones[key].joint)
  const body = (...xyz)=>V(...xyz).applyMatrix4(r.body.matrixWorld)
  const seat = ()=>body(0,.96,-.255)
  const anchors = side=>[body(side*.307,1.148,.26),body(side*.255,.48,-.327)]
  let previous, support
  function reset() { previous=null; support={} }
  function sample(tick) {
    const f=r.fall, row={tick,simS:a.sim,stage:f?.stage??'Riding',phase:f?.phase??null}
    const below=roadAt(f?.s??r.s)
    let missing=0
    for (let i=0;i<points.length;i++) {
      skin.getVertexPosition(i,points[i]).applyMatrix4(skin.matrixWorld)
      gap[i]=below(points[i])
      if (gap[i]===null) missing++
    }
    const low=lowest(all)
    row.missing=missing
    row.minMm=low.mm
    row.vertex=low.id
    row.region=low.id===null?null:bones[dominant[low.id]].name
    if (low.id!==null) {
      const p=points[low.id]
      const hit=new T.Raycaster(p.clone().add(V(0,5,0)),V(0,-1,0)).intersectObject(a.asphalt,false)[0]
      if (!hit || Math.abs((p.y-hit.point.y)*1000-low.mm)>.01) throw Error('Asphalt ray mismatch')
    }
    let strained=0
    for (let i=0;i<edges.length;i++) {
      const {u,v,length}=edges[i]
      ratios[i]=points[u].distanceTo(points[v])/length
      if (Math.abs(ratios[i]-1)>.3) strained++
    }
    row.strained=strained
    for (const [name,group] of Object.entries(joints)) {
      let max=0, count=0
      for (const i of group.edges) {
        const strain=Math.abs(ratios[i]-1)
        if (strain>.3) count++
        max=Math.max(max,strain)
      }
      row[name+'Over30']=group.edges.length?count:null
      row[name+'MaxStrain']=group.edges.length?max:null
    }
    const hip=joint('Pelvis')
    row.hipSeatMm=hip.distanceTo(seat())*1000
    row.seatSkinMm=near(regions.Pelvis,seat()).mm
    row.hipStepMm=previous?hip.distanceTo(previous.hip)*1000:null
    for (const [side,sign] of [['L',1],['R',-1]]) {
      const [bar,peg]=anchors(sign)
      const palm=near(regions[side+'_Hand'],bar), foot=near(boot(side),peg)
      const calf=lowest(regions[side+'_Calf']), toe=lowest(regions[side+'_Toe0'])
      const sole=lowest(boot(side))
      Object.assign(row,{
        [side+'PalmMm']:palm.mm,[side+'PalmId']:palm.id,[side+'BootMm']:foot.mm,[side+'BootId']:foot.id,
        [side+'WristMm']:joint(side+'_Hand').distanceTo(bar)*1000,
        [side+'AnkleMm']:joint(side+'_Foot').distanceTo(peg)*1000,
        [side+'CalfMm']:calf.mm,[side+'CalfId']:calf.id,[side+'ToeMm']:toe.mm,[side+'ToeId']:toe.id,
        [side+'SoleMm']:sole.mm
      })
      // Follow the SAME material point throughout a possible support interval.
      if (f?.phase===2 && sole.mm!==null && Math.abs(sole.mm)<=20) {
        support[side] ??= {tick,id:sole.id,p:points[sole.id].clone()}
      } else delete support[side]
      const s=support[side]
      row[side+'PlantTick']=s?.tick??null
      row[side+'PlantId']=s?.id??null
      row[side+'DriftMm']=s?1000*Math.hypot(points[s.id].x-s.p.x,points[s.id].z-s.p.z):null
    }
    const q=bones.map(localRotation)
    const steps=previous?q.map((rot,i)=>rot.angleTo(previous.q[i])):null
    row.maxJointStepRad=steps?Math.max(...steps):null
    row.stepBone=steps?bones[steps.indexOf(row.maxJointStepRad)].name:null
    row.transition=!!previous && previous.stage!==row.stage
    row.digitMaxRad=Math.max(...digits.map(i=>q[i].angleTo(rest[i])))
    const pose=bones.map((b,i)=>[...world(b).toArray(),...q[i].toArray(),q[i].angleTo(rest[i])])
    previous={hip,q,stage:row.stage}
    return {row,pose}
  }
  const jointEdges=Object.fromEntries(Object.entries(joints).map(([k,v])=>[k,v.edges.length]))
  window.probe={sample,reset,points,regions,anchors,seat,world,roadAt}
  return {inventory,hierarchy,weights,digits,jointEdges,edges:edges.length,
    bindLocal:rest.map(q=>q.toArray()),
    poseFields:['worldXM','worldYM','worldZM','localQx','localQy','localQz','localQw','bindDeltaRad']}
}
