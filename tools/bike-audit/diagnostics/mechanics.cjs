// Extra mechanical sensors on the same replay, without changing the game or rig.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {run,write,out}=require('../browser.cjs')
const {csv,stats}=require('./export.cjs')
const fixtures=require('../../../docs/aaa-motorcycle/qa/phase-00/runs.json').impacts

function prepare() {
  const a=window.audit, r=a.me, p=window.probe, T=THREE
  const V=(...v)=>new T.Vector3(...v)
  trial.seed("drive")
  const hubs=r.wheels
  const skin=r.rider.getObjectByProperty('isSkinnedMesh',true)
  const geom=skin.geometry
  const edges=[],seen=new Set(), local=p.points.map(()=>V())
  for (let n=0;n<geom.index.count;n++) {
    const u=geom.index.getX(n),v=geom.index.getX(n%3===2?n-2:n+1)
    const id=Math.min(u,v)*local.length+Math.max(u,v)
    if (!seen.has(id)) edges.push([u,v])
    seen.add(id)
  }
  const names=[]
  const targets={LHand:V(.307,1.148,.26),RHand:V(-.307,1.148,.26),
    LFoot:V(.255,.48,-.327),RFoot:V(-.255,.48,-.327),Pelvis:V(0,.96,-.255)}
  const anchors={}
  // Index triangles once per rigid assembly, then bring the moving skin into
  // that assembly's space. Five-centimetre broad phase, exact segment test.
  const cell=x=>Math.floor(20*x)
  const key=(x,y,z)=>(x*1024+y)*1024+z
  const parts=[r.body,...hubs].map((root,k)=>{
    const grid=new Map(), bounds=new T.Box3(), tire=[]
    const inv=root.matrixWorld.clone().invert()
    root.traverse(o=>{
      if (!o.isMesh || !/^(Body|Front|Rear|Suspension)_/.test(o.name)) return
      names.push([o.name,['body','front','rear'][k]])
      const g=o.geometry,mat=inv.clone().multiply(o.matrixWorld)
      const verts=Array.from({length:g.attributes.position.count},(_,i)=>
        V().fromBufferAttribute(g.attributes.position,i).applyMatrix4(mat))
      if (/^(Front|Rear)_Grip$/.test(o.name)) tire.push(...verts)
      const at=i=>verts[g.index?g.index.getX(i):i]
      const q=V(), tri=new T.Triangle()
      for (let i=0;i<(g.index?.count??verts.length);i+=3) {
        const b=at(i),c=at(i+1),d=at(i+2)
        const box=new T.Box3().setFromPoints([b,c,d])
        bounds.union(box)
        const face={b,c,d,box,name:o.name,index:i/3}
        for (let x=cell(box.min.x);x<=cell(box.max.x);x++)
          for (let y=cell(box.min.y);y<=cell(box.max.y);y++)
            for (let z=cell(box.min.z);z<=cell(box.max.z);z++) {
              const id=key(x,y,z)
              if (!grid.has(id)) grid.set(id,[])
              grid.get(id).push(face)
            }
        if (k) continue
        for (const name in targets) {
          const target=targets[name]
          if (box.distanceToPoint(target)>=(anchors[name]?.gapM??Infinity)) continue
          const gapM=tri.set(b,c,d).closestPointToPoint(target,q).distanceTo(target)
          if (gapM<(anchors[name]?.gapM??Infinity)) anchors[name]={part:o.name,triangle:i/3,gapM,point:q.clone()}
        }
      }
    })
    if (bounds.isEmpty() || (k && !tire.length)) throw Error('Missing chassis or tread')
    return {root,bounds,grid,tire}
  })
  const ray=new T.Ray(),hit=V(),box=new T.Box3()
  function intersect(u,v,grid) {
    const b=local[u],c=local[v]
    const length=b.distanceTo(c)
    if (length<2e-6) return null
    ray.origin.copy(b)
    ray.direction.subVectors(c,b).normalize()
    for (let x=cell(box.min.x);x<=cell(box.max.x);x++)
      for (let y=cell(box.min.y);y<=cell(box.max.y);y++)
        for (let z=cell(box.min.z);z<=cell(box.max.z);z++) {
          const faces=grid.get(key(x,y,z))
          if (!faces) continue
          for (const f of faces) {
            if (!box.intersectsBox(f.box) || !ray.intersectTriangle(f.b,f.c,f.d,false,hit)) continue
            const distance=hit.distanceTo(b)
            if (distance>1e-6 && distance<length-1e-6)
              return {u,v,part:f.name,triangle:f.index,alongEdgeMm:distance*1000}
          }
        }
    return null
  }
  const siteIds={}
  for (const label in targets) {
    const side=label[0]
    siteIds[label]=label==='Pelvis'?p.regions.Pelvis:label.endsWith('Foot')?
      p.regions[side+'_Foot'].concat(p.regions[side+'_Toe0']):p.regions[side+'_Hand']
  }
  function scan(row) {
    p.points.forEach((v,i)=>skin.getVertexPosition(i,v).applyMatrix4(skin.matrixWorld))
    row.crossings=0
    let first
    for (const {root,bounds,grid} of parts) {
      const inv=root.matrixWorld.clone().invert()
      local.forEach((v,i)=>v.copy(p.points[i]).applyMatrix4(inv))
      if (root===r.body) for (const label in targets) {
        const site=anchors[label].point
        row[label+'SiteMm']=Math.min(...siteIds[label].map(i=>local[i].distanceTo(site)))*1000
      }
      if (!bounds.intersectsBox(new T.Box3().setFromPoints(local))) continue
      for (const [u,v] of edges) {
        box.makeEmpty().expandByPoint(local[u]).expandByPoint(local[v])
        if (!bounds.intersectsBox(box)) continue
        const result=intersect(u,v,grid)
        if (result) {row.crossings++;first??=result}
      }
    }
    return first
  }
  function tread(i,below) {
    const mat=hubs[i].matrixWorld
    const up=V(0,1,0).transformDirection(mat.clone().invert())
    let bottom=null,d=Infinity
    for (const v of parts[i+1].tire) {
      const dy=v.dot(up)
      if (dy<d) {bottom=v;d=dy}
    }
    return below(bottom.clone().applyMatrix4(mat))
  }
  const relative=object=>r.body.matrixWorld.clone().invert().multiply(object.matrixWorld)
  const fixed=r.body.getObjectByName('Suspension_Fork')
  const initial=relative(fixed)
  const savedBar=p.anchors(1)[0].applyMatrix4(r.body.matrixWorld.clone().invert())
  const position=o=>p.world(o)
  const hip=r.rig.bones.Pelvis.joint
  window.mechanical=(name,count)=>{
    const start=trial.seed(name)
    const rows=[],examples=[]
    let prev
    for (let tick=1;tick<=count;tick++) {
      const {row}=trial.advance(1)[0], f=r.fall
      const below=p.roadAt(r.s)
      const front=position(hubs[0]), rear=position(hubs[1])
      const loc=p.anchors(1)[0].applyMatrix4(r.body.matrixWorld.clone().invert())
      Object.assign(row,{
        steerRad:hubs[0].rotation.y,frontSpinRad:hubs[0].rotation.x,rearSpinRad:hubs[1].rotation.x,
        forkMm:r.dive*1000,shockMm:r.squat*1000,sprungPitchRad:r.body.rotation.x,
        frameLeanRad:r.lean.rotation.z,frontLoadRatio:r.load??null,
        slip:r.slip??null,assist:r.assistance??null,tuck:r.tuck??null,weightShift:r.shift??null,
        wheelbaseMm:1000*front.distanceTo(rear),frontGapMm:tread(0,below),rearGapMm:tread(1,below),
        forkRelativeRad:new T.Quaternion().setFromRotationMatrix(initial).normalize()
          .angleTo(new T.Quaternion().setFromRotationMatrix(relative(fixed)).normalize()),
        gripAnchorShiftMm:loc.distanceTo(savedBar)*1000,
        hipToSeatMm:position(hip).distanceTo(p.seat())*1000,
        separationM:f?position(r.rider).distanceTo(position(r.bike)):null,
        pitchRad:f?.rag.pitch??null,spinRadS:f?.rag.spin??null,bankRad:f?.rag.bank??null,
        riderHeightM:f?.y??null,airborne:f?.air??null,impactInputSpeedMps:f?.speed??null,
        ignition:f?.ignition??false,graceS:r.grace,
        swingarmRad:null,chainRad:null,independentHandlebarRad:null,
        crossings:null,LHandSiteMm:null,RHandSiteMm:null,LFootSiteMm:null,RFootSiteMm:null,PelvisSiteMm:null
      })
      if (prev!==row.stage || tick%60===0 || tick===148) {
        const example=scan(row)
        if (example) examples.push({tick,stage:row.stage,...example})
      }
      prev=row.stage
      rows.push(row)
    }
    if (Math.abs(rows.at(-1).simS-start-count/120)>1e-7) throw Error('Tick mismatch')
    return JSON.stringify({rows,examples})
  }
  return {names,anchors,edges:edges.length,tireVertices:parts.slice(1).map(p=>p.tire.length)}
}

run(async open=>{
  const {page,meta}=await open({width:768,height:432,touch:true})
  await page.evaluate(require('./probe.cjs'))
  await page.evaluate(require('./replay.cjs'),{fixtures,observe:false})
  const geometry=await page.evaluate(prepare)
  const scenarios={}
  for (const id of ['drive','sharp',...fixtures.map(f=>f[0])]) {
    const before=JSON.parse(fs.readFileSync(path.join(out,'..','ticks',id+'.before.json')))
    const {rows,examples}=JSON.parse(await page.evaluate(([name,n])=>mechanical(name,n),[id,before.length]))
    for (let i=0;i<rows.length;i++) {
      for (const key of Object.keys(before[i])) assert.equal(rows[i][key],before[i][key],id+' '+i+' '+key)
    }
    fs.writeFileSync(path.join(out,id+'.csv'),csv(rows))
    fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify({rows,examples}))
    const scanned=rows.filter(r=>r.crossings!==null)
    const fields='steerRad frontSpinRad rearSpinRad forkMm shockMm sprungPitchRad frameLeanRad frontLoadRatio wheelbaseMm frontGapMm rearGapMm forkRelativeRad gripAnchorShiftMm separationM pitchRad spinRadS LHandSiteMm RHandSiteMm LFootSiteMm RFootSiteMm PelvisSiteMm'.split(' ')
    const signals=Object.fromEntries(fields.map(k=>[k,stats(rows.map(r=>r[k]??null))]))
    scenarios[id]={ticks:rows.length,scans:scanned.length,positiveScans:examples.length,
      first:examples[0]??null,peakCrossings:Math.max(...scanned.map(r=>r.crossings)),signals}
    console.log(id,scanned.length,examples.length,scenarios[id].peakCrossings)
  }
  write('mechanics.json',{meta,geometry,scenarios})
}).catch(e=>{console.error(e);process.exitCode=1})
