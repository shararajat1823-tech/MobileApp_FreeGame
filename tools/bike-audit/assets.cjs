// Read shipped packs as data, without executing any code from them.
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const {gunzipSync}=require('node:zlib')
const assert=require('node:assert/strict')
const web=path.resolve(__dirname,'../../web')
const read=name=>fs.readFileSync(path.join(web,name))
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const decode=s=>Buffer.from(s,'base64')
const files={}, packs={}, models=[], surfaces={}
function webp(b){
  assert.equal(b.toString('ascii',8,12),'WEBP')
  const chunk=b.toString('ascii',12,16)
  if(chunk==='VP8X')return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]
  if(chunk==='VP8L'){
    const v=b.readUInt32LE(21)
    return [(v&16383)+1,((v>>>14)&16383)+1]
  }
  assert.equal(chunk,'VP8 ')
  return [b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383]
}
for(const name of fs.readdirSync(web).sort()){
  if(!/^(vx-|velocity[.-]|three-160)/.test(name)||!/[.](js|txt|webp)$/.test(name))continue
  const bytes=read(name)
  files[name]={bytes:bytes.length,sha256:hash(bytes)}
  if(name.endsWith('.webp'))surfaces[name]=webp(bytes)
  if(name.endsWith('.js')&&!/loaders|three-/.test(name)){
    const [,bracket,dot,payload]=bytes.toString().match(/\}\)(?:\["(\w+)"\]|\.(\w+))=([^\n]+)/)
    packs[bracket||dot]=JSON.parse(payload.replace(/;$/,''))
  }
}
function scan(id,bytes){
  assert.equal(bytes.toString('ascii',0,4),'glTF')
  assert.equal(bytes.readUInt32LE(8),bytes.length)
  const end=20+bytes.readUInt32LE(12)
  const g=JSON.parse(bytes.subarray(20,end))
  const bin=bytes.subarray(end+8)
  const images=(g.images||[]).map((image,i)=>{
    const view=g.bufferViews[image.bufferView],start=view.byteOffset||0
    const [width,height]=webp(bin.subarray(start,start+view.byteLength))
    return {i,name:image.name,width,height}
  })
  const materials=g.materials.map(m=>{
    const maps={}
    for(const part of [m,m.pbrMetallicRoughness,...Object.values(m.extensions||{})]){
      for(const [slot,tex] of Object.entries(part||{})){
        if(!slot.endsWith('Texture'))continue
        const t=g.textures[tex.index]
        maps[slot]=t.extensions?.EXT_texture_webp?.source??t.source
      }
    }
    return {name:m.name,maps,extensions:Object.keys(m.extensions||{})}
  })
  const primitives=g.meshes.flatMap(m=>m.primitives)
  let triangles=0,lines=0
  for(const p of primitives){
    const count=g.accessors[p.indices??p.attributes.POSITION].count
    if((p.mode??4)===4)triangles+=count/3
    else if(p.mode===1)lines+=count/2
    else throw Error('Unsupported topology '+p.mode)
  }
  // Mesh totals are per asset. Instanced scene totals belong in the frame probe.
  models.push({id,...g.asset.extras,generator:g.asset.generator,bytes:bytes.length,sha256:hash(bytes),
    meshes:g.meshes.length,triangles,lines,animations:g.animations?.length||0,
    bones:g.skins?.flatMap(s=>s.joints.map(j=>g.nodes[j].name))||[],extensions:g.extensionsUsed,
    images,materials})
}
scan('frame+drive',decode(packs.frame+packs.drive))
scan('grid',decode(packs.grid))
scan('suit',gunzipSync(decode(packs.suit)))
const district=decode(packs.district)
for(let p=0,n=0;p<district.length;n++){
  const length=district.readUInt32LE(p+8)
  scan('district-'+n,district.subarray(p,p+length))
  p+=length
}
for(const key of ['default','night','rain','snow','desert']){
  const set=key==='default'?{light:packs.light}:packs[key]
  // vxDecoders.environment reconstructs a 512 x 256 RGBE probe as RGBA16F.
  assert.equal(gunzipSync(decode(set.light)).length,512*256*4)
  surfaces[key+'.light']=[512,256]
  if(set.sky)surfaces[key+'.sky']=webp(decode(set.sky))
  for(const bank of ['bank','rock'])for(const [slot,src] of Object.entries(set[bank]||{})){
    surfaces[[key,bank,slot].join('.')]=webp(decode(src))
  }
}
console.log(JSON.stringify({files,models,surfaces},null,2))
