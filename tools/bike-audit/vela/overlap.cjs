// Companion to surfaces.py for machines without Blender. Recheck both arms.
// Test both directions of segment/triangle intersections on post-skinning
// surfaces. Coplanar faces excluded. Counts are triangle pairs, not depths.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const T=require('../../../web/three-160.min.js')
const dir=path.resolve(process.argv[2]),read=n=>JSON.parse(fs.readFileSync(path.join(dir,n+'.json')))
const {groups,parts,skin}=read('mesh'),V=()=>new T.Vector3(),vec=p=>V().fromArray(p)
const tags=[]
for(const [g,ids] of Object.entries(groups))for(const i of ids)tags[i]=g
const xyz=['x','y','z'],box=new T.Box3(),ray=new T.Ray(),hit=V()
function edges(a,b,c,d,e,f){
 for(let i=0;i<3;i++){
  ray.origin.copy(a)
  ray.direction.subVectors(b,a)
  if(ray.direction.lengthSq()>1e-18&&ray.intersectTriangle(d,e,f,false,hit)&&hit.distanceToSquared(a)<=ray.direction.lengthSq())return true
  const t=a;a=b;b=c;c=t
 }
 return false
}
function index(tris){
 const bounds=new T.Box3()
 for(const t of tris)bounds.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c)
 if(tris.length<=12)return {bounds,tris}
 const size=bounds.getSize(V()),axis=xyz[size.x>=size.y&&size.x>=size.z?0:size.y>=size.z?1:2]
 tris.sort((a,b)=>a.center[axis]-b.center[axis])
 const m=tris.length>>1
 return {bounds,left:index(tris.slice(0,m)),right:index(tris.slice(m))}
}
function crosses(node,a,b,c){
 if(!box.intersectsBox(node.bounds))return 0
 if(!node.tris)return crosses(node.left,a,b,c)+crosses(node.right,a,b,c)
 let count=0
 for(const t of node.tris)if(box.intersectsBox(t.box)&&(edges(a,b,c,t.a,t.b,t.c)||edges(t.a,t.b,t.c,a,b,c)))count++
 return count
}
function distance(node,p,dist){
 if(node.bounds.distanceToPoint(p)>dist)return dist
 if(!node.tris)return distance(node.right,p,distance(node.left,p,dist))
 for(const t of node.tris)dist=Math.min(dist,t.closestPointToPoint(p,hit).distanceTo(p))
 return dist
}
assert.equal(parts.length,30)
const trees=parts.map(({indices,vertices})=>{
 const points=vertices.map(vec),tris=[]
 for(let i=0;i<indices.length;i+=3){
  const t=new T.Triangle(...indices.slice(i,i+3).map(id=>points[id]))
  t.center=t.getMidpoint(V());t.box=new T.Box3().setFromPoints([t.a,t.b,t.c])
  tris.push(t)
 }
 return index(tris)
})
const ids=['L','R'].map(k=>({k,palm:groups[k+'_Hand'],boot:groups[k+'_Foot'].concat(groups[k+'_Toe0']),
 digits:Object.entries(groups).filter(([g])=>g.startsWith(k+'_Finger')).flatMap(([,v])=>v)}))
function evaluate(pose){
 const world=pose.skin.map(vec),local=world.map(V),overlap={},row={tick:pose.tick,pairs:0,overlap}
 const matrices=pose.parts.map(m=>new T.Matrix4().fromArray(m))
 for(const [j,part] of parts.entries()){
  const tree=trees[j],inv=matrices[j].clone().invert()
  box.makeEmpty()
  for(const [i,v] of world.entries())box.expandByPoint(local[i].copy(v).applyMatrix4(inv))
  const near=region=>1000*region.reduce((min,i)=>distance(tree,local[i],min),Infinity)
  if(part.name==='Body_Paint'||part.name==='Body_Metal'||part.name==='Body_Trim')for(const {k,palm,digits} of ids)row[k+'Tank']=Math.min(row[k+'Tank']??Infinity,near([...palm,...digits]))
  if(part.name==='Body_Seat')row.seatMm=near(groups.Pelvis)
  if(part.name==='Steer_Trim')for(const {k,palm,digits} of ids)row[k+'GloveTrimMm']=near([...palm,...digits])
  if(!box.intersectsBox(tree.bounds))continue
  for(let i=0;i<skin.length;i+=3){
   const u=skin[i],v=skin[i+1],w=skin[i+2],a=local[u],b=local[v],c=local[w]
   box.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c)
   const count=crosses(tree,a,b,c)
   if(count){
    const key=(tags[v]===tags[w]?tags[v]:tags[u])+'/'+part.name
    overlap[key]=(overlap[key]||0)+count;row.pairs+=count
   }
  }
 }
 const rot=matrices[parts.findIndex(p=>p.name==='Steer_Trim')]
 for(const [j,{k,palm,digits,boot}] of ids.entries()){
  const s=j?-1:1,bar=vec(pose.bars[j]),axis=vec([s*.907,0,-.42]).transformDirection(rot)
  for(const [label,region,center,dir,radius,half] of [
   ['Palm',palm,bar,axis,.016,.061],['Digits',digits,bar,axis,.016,.061],['Boot',boot,vec([s*.219,.375,-.2665]),vec([s,0,0]),.011,.044]]){
   const values=[]
   for(const i of region){
    const v=world[i].clone().sub(center),x=v.dot(dir)
    if(Math.abs(x)<=half)values.push(1000*(v.addScaledVector(dir,-x).length()-radius))
   }
   row[k+label+'RadialMm']=values.length?Math.min(...values):null
   row[k+label+'Inside']=values.filter(v=>v<0).length
  }
 }
 return row
}
const output={}
for(const name of ['drive','sharp','shift','impact-left']){
 const rows=read(name+'-poses').map(evaluate)
 output[name]=rows
 console.log(name,rows.length,Math.min(...rows.map(x=>x.pairs)),Math.max(...rows.map(x=>x.pairs)))
}
fs.writeFileSync(path.join(dir,'overlap.json'),JSON.stringify(output,null,1)+'\n')
