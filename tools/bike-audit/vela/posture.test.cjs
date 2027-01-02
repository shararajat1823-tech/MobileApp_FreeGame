// Check the suit contacts that failed visual review in Phase 7. Run after
// motion.cjs and overlap.cjs using the same external results directory.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(process.argv[2])
const read=name=>JSON.parse(fs.readFileSync(path.join(dir,name+'.json'),'utf8'))
const poses=read('overlap'),mesh=read('mesh')
assert.deepEqual(Object.keys(poses).sort(),['drive','impact-left','sharp','shift'])
let seated=0,planted=0,deepLean=0,mounting=0
for(const [name,samples] of Object.entries(poses)){
 const ticks=read(name),frames=read(name+'-poses')
 assert.equal(samples.length,frames.length)
 for(const [index,sample] of samples.entries()){
  const row=ticks[sample.tick-1],frame=frames[index]
  assert.equal(frame.tick,row.tick)
  const hits=Object.keys(sample.overlap)
  if(row.stage==='Riding'||row.stage==='Restarting'){
   seated++
   if(row.speedMps<2)planted++
   if(Math.abs(row.leanRad)>.95)deepLean++
   const clipping=hits.filter(k=>/^[LR]_(Thigh|Calf)\//.test(k)&&!k.endsWith('/Body_Seat'))
   assert.deepEqual(clipping,[],name+' tick '+row.tick+' rigid leg contact')
  }else if(row.stage==='Mounting'){
   mounting++
   const leg=row.side>0?'L_':'R_'
   for(const part of ['Foot','Toe0']){
    assert(mesh.groups[leg+part].length>0)
    for(const surface of ['Body_Seat','Body_Paint','Body_Forged']){
     assert(!sample.overlap[leg+part+'/'+surface],name+' tick '+row.tick+' crossing boot against '+surface)
    }
   }
  }
 }
}
assert(seated&&planted&&deepLean&&mounting,'Missing seated, supporting, deep-lean or mounting samples')
console.log('Rigid leg and crossing-boot clearances passed',JSON.stringify({seated,planted,deepLean,mounting}))
