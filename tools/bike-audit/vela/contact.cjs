// Read-only. All distances in mm in the Vela steering frame. Negative = inside.
// The finite handle rubber and the control tube follow the dimensions in vela.py.
// This is a second contact diagnostic, independent of the wrist IK target.
module.exports=function contact(){
 const a=audit,r=a.me,p=window.probe,T=THREE,steer=r.bike.getObjectByName('Vela_Steer')
 const V=(...v)=>new T.Vector3(...v),inv=new T.Matrix4()
 const sides=['L','R'].map((side,i)=>{
  const s=i?-1:1,k=side+'_'
  const axes=V(.907*s,0,-.42).normalize(),center=V(s*302,873,332.5)
  const control=[[228,903,435.5],[277,896,396.5],[328,889,365.5],[353,890,363.5]].map(([x,y,z])=>V(s*x,y,z))
  const seg=control.slice(1).map((v,j)=>new T.Line3(control[j],v))
  const groups=['Hand','Finger0','Finger1','Finger2','Finger3','Finger4'].map(name=>
    Object.entries(p.regions).filter(([n])=>n.startsWith(k+name)).flatMap(([,ids])=>ids))
  const q=V(),hit=V(),d=V()
  return detail=>{
   const bar=[],lever=[],samples=[]
   // Same material point and same top-of-rubber target across every pose.
   // Distance is independent of dominant bone and the IK wrist origin.
   const pad=p.points[s===1?5597:7650]
   const anchor=q.copy(pad).applyMatrix4(inv).add(steer.position).multiplyScalar(1000)
    .sub(center).distanceTo(V(0,16,0))
   for(const [j,ids] of groups.entries()){
    let min=Infinity,near=Infinity
    for(const id of ids){
     q.copy(p.points[id]).applyMatrix4(inv).add(steer.position).multiplyScalar(1000)
     d.subVectors(q,center)
     const x=d.dot(axes),radius=d.addScaledVector(axes,-x).length()
     const u=radius-16,v=Math.abs(x)-61
     const dist=Math.min(0,Math.max(u,v))+Math.hypot(Math.max(u,0),Math.max(v,0))
     let dl=Infinity
     for(const line of seg)dl=Math.min(dl,line.closestPointToPoint(q,true,hit).distanceTo(q)-6.5)
     if(detail)samples.push([id,j,x,d.y,d.z*s*axes.x-d.x*s*axes.z,dist,dl])
     min=Math.min(min,dist);near=Math.min(near,dl)
    }
    bar.push(min);lever.push(near)
   }
   return {anchor,bar,lever,samples:detail?samples:undefined}
  }
 })
 window.measureGloves=(detail=false)=>{
  inv.copy(steer.matrixWorld).invert()
  const [left,right]=sides.map(read=>read(detail))
  return {left,right}
 }
}
