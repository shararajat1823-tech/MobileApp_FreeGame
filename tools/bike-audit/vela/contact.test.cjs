// Quantitative checks only. Never infer visual approval or device coverage.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=path.resolve(process.argv[2]),read=n=>JSON.parse(fs.readFileSync(path.join(dir,n+'.json')))
const sizes=read('sizes'),digits=read('digits'),model=read('model')
const p95=a=>a.sort((a,b)=>a-b)[Math.ceil(.95*a.length)-1]
assert.equal(Object.keys(sizes).length,17)
assert.equal(digits.length,30)
assert.equal(model.hierarchy.length,54)
assert.equal(model.weights.invalid,0)
assert.equal(new Set(digits.map(x=>x.name)).size,30)
for(const d of digits)assert(d.max-d.min>.001,d.name)
const checks={}
let ticks=0,impacts=0
for(const [name,n] of Object.entries(sizes)){
 const rows=read(name)
 ticks+=n
 assert.equal(rows.length,n)
 const peak=Math.max(0,...rows.map(x=>-x.minMm))
 assert(peak<=10,name+' road '+peak)
 const range={}
 for(const [i,t] of rows.entries()){
  assert.equal(t.tick,i+1)
  assert.equal(t.missing,0)
  assert(Number.isFinite(t.minMm))
  assert.equal(t.angles.length,30)
  for(const side of ['left','right']){
   const c=t[side]
   assert.equal(c.bar.length,6)
   assert.equal(c.lever.length,6)
   assert([c.anchor,...c.bar,...c.lever].every(Number.isFinite))
   // Check transient release and transfer even when a palm is off the bar.
   for(const surface of ['bar','lever']){
    assert(Math.min(...c[surface])>=-10,name+' '+t.tick+' '+side+' inside '+surface)
   }
  }
 }
 const pairs=rows.filter(t=>t.stage==='Riding'||t.stage==='Restarting')
 assert(pairs.length)
 for(const side of ['left','right']){
  const a=pairs.map(t=>t[side].anchor)
  range[side]=p95(a)
  assert(range[side]<=10,name+' '+side+' palm')
 }
 if(rows.some(t=>t.stage==='Lifting')){
  impacts++
  const hold=rows.filter(t=>['Lifting','Stabilizing','Mounting'].includes(t.stage))
  for(const stage of ['Lifting','Stabilizing','Mounting']){
   const a=hold.filter(t=>t.stage===stage).map(t=>t[t.side<0?'left':'right'].anchor)
   // Guard against the new 14-degree brace collapse seen on H32.
   // This is a regression guard, not an anatomical certification.
   const elbows=hold.filter(t=>t.stage===stage).flatMap(t=>[t.LElbowDeg,t.RElbowDeg])
   range[stage]=p95(a)
   assert(Math.min(...elbows)>=40,name+' '+stage+' elbow fold')
   assert(range[stage]<=10,name+' '+stage+' palm')
  }
 }
 checks[name]={n,peak,p95:range,maxStep:Math.max(...rows.map(t=>t.maxJointStepRad||0))}
}
assert.equal(ticks,8570)
assert.equal(impacts,6)
fs.writeFileSync(path.join(dir,'contact-checks.json'),JSON.stringify(checks,null,1)+'\n')
console.log('17 scenarios, 8570 ticks, six returns, 30 active joints, <=10 mm peak ground depth and p95 palm anchors')
