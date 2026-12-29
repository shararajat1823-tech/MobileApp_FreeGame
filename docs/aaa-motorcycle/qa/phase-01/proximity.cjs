// Diagnostic envelope only. Distance to any bike triangle cannot prove a grip.
const path = require('node:path')
const {run, write} = require(path.resolve('tools/bike-audit/browser.cjs'))
function proximity() {
  const T=THREE, v=()=>new T.Vector3()
  const {rig,rider,bike}=audit.me
  const skin=rider.getObjectByProperty('isSkinnedMesh',true)
  const {skinIndex,skinWeight}=skin.geometry.attributes
  const groups={}
  for (let i=0;i<skinIndex.count;i++) {
    const weights=new T.Vector4().fromBufferAttribute(skinWeight,i).toArray()
    const bone=skin.skeleton.bones[new T.Vector4().fromBufferAttribute(skinIndex,i).toArray()[weights.indexOf(Math.max(...weights))]]
    const match=/Bip001_([LR])_(Hand|Finger|Foot|Toe)/.exec(bone.name)
    if (!match) continue
    const key=match[1]+(/Hand|Finger/.test(match[2])?'Glove':'Boot')
    ;(groups[key]??=[]).push(i)
  }
  const data={}
  for(const [pose,parameters] of Object.entries({upright:[0,0,0],tucked:[0,1,0],left:[.85,.6,0],right:[-.85,.6,0],braking:[0,.15,1]})){
    rig.pose(...parameters,0)
    bike.updateMatrixWorld(true)
    skin.skeleton.update()
    const states=Object.entries(groups).map(([key,ids])=>{
      const points=ids.map(i=>skin.getVertexPosition(i,v()).applyMatrix4(skin.matrixWorld))
      return {key,points,bounds:new T.Box3().setFromPoints(points).expandByScalar(.10),d:points.map(()=>.10),mesh:points.map(()=>null)}
    })
    rig.mount.traverse(o=>{
      if(!o.isMesh || o.isSkinnedMesh || !/^(Body|Front|Rear|Suspension)_/.test(o.name)) return
      const g=o.geometry,p=g.attributes.position,index=g.index
      const vertex=i=>v().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
      const verts=Array.from({length:p.count},(_,i)=>vertex(i))
      const tri=new T.Triangle(),box=new T.Box3(),q=v()
      for(let i=0;i<(index?.count??p.count);i+=3) {
        const at=j=>verts[index?index.getX(j):j]
        tri.set(at(i),at(i+1),at(i+2))
        box.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c)
        for(const s of states){
          if(!box.intersectsBox(s.bounds)) continue
          for(let k=0;k<s.points.length;k++){
            const point=s.points[k]
            if(box.distanceToPoint(point)>=s.d[k]) continue
            const dist=tri.closestPointToPoint(point,q).distanceTo(point)
            if(dist<s.d[k]) {s.d[k]=dist;s.mesh[k]=o.name}
          }
        }
      }
    })
    data[pose]={}
    for(const {key,d,mesh} of states){
      const min=Math.min(...d),k=d.indexOf(min)
      data[pose][key]={vertices:d.length,minMm:1000*min,closestMesh:mesh[k],
        vertex:groups[key][k],within10mm:d.filter(x=>x<=.010).length,within2mm:d.filter(x=>x<=.002).length}
    }
  }
  return data
}
run(async open=>{
  const {page,meta}=await open()
  const poses=await page.evaluate(proximity)
  write('proximity.json',{commit:meta.commit,raceSHA256:meta.raceSHA256,poses})
  console.log(poses.upright)
}).catch(e=>{console.error(e);process.exitCode=1})
