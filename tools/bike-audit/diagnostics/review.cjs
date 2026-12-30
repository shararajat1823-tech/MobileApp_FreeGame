// Build a self-contained local index. Keep original unmodified captures alongside it.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const root=process.argv[2]
const file=name=>path.join(root,name)
const read=name=>JSON.parse(fs.readFileSync(file(name)))
const media=read('media/frames.json'), summary=read('ticks/summary.json')
const frames=[], traces={}, comparison={}
assert.equal(media.meta.raceSHA256,summary.source.raceSHA256)
for (const [id,count] of Object.entries(media.clips)) {
  const data=media.rows.filter(f=>f.name===id)
  const before=read('ticks/'+id+'.before.json')
  const {rows}=read('mechanical/'+id+'.json')
  assert.equal(count,data.length)
  traces[id]=rows.map(r=>[r.steerRad,r.frameLeanRad,r.forkMm,r.shockMm,r.frontLoadRatio,r.frontSpinRad,
    r.rearSpinRad,r.frontGapMm,r.rearGapMm,r.separationM,r.crossings])
  const stats=comparison[id]={frames:0,commonTicks:0,matchingState:0,uniqueJpegs:0}
  const hashes=new Set()
  for (const [i,f] of data.entries()) {
    const r=f.row, tick=r.tick
    assert.equal(tick,(i+1)*120/media.fps)
    assert(r.missing===0 && Number.isFinite(r.minMm))
    stats.frames++
    for (const view of ['raw','overlay']) {
      const bytes=fs.readFileSync(file('media/'+view+'/'+f.file))
      assert(bytes.length>2000 && bytes.readUInt16BE(0)===0xffd8 && bytes.readUInt16BE(bytes.length-2)===0xffd9)
      if (view==='raw') hashes.add(require('node:crypto').createHash('sha256').update(bytes).digest('hex'))
    }
    const control=before[tick-1]
    const matched=!!control && Object.entries(control).every(([k,v])=>r[k]===v)
    if (control) stats.commonTicks++
    if (matched) stats.matchingState++
    frames.push({id,file:f.file,tick,matched,stage:r.stage,time:r.simS,min:r.minMm,region:r.region,
      fingers:r.digitMaxRad,skin:r.strained,channels:[r.LPalmMm,r.RPalmMm,r.LBootMm,r.RBootMm,r.hipSeatMm],
      joint:r.maxJointStepRad,stepBone:r.stepBone})
  }
  stats.uniqueJpegs=hashes.size
  assert.equal(stats.uniqueJpegs,count)
}
assert.equal(frames.length,media.rows.length)
fs.writeFileSync(file('media/comparison.json'),JSON.stringify(comparison,null,2)+'\n')
console.log(comparison)
const template=fs.readFileSync(path.join(__dirname,'review.html'),'utf8')
const data=JSON.stringify({frames,traces}).replaceAll('<','\\u003c')
fs.writeFileSync(file('index.html'),template.replace('/*READOUTS*/null',()=>data))
