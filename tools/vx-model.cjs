// Generate the lighter race-grid mesh from the same authored GLB as the player's bike.
// Run from the repo root with @gltf-transform/{core,extensions,functions} 4.2.1
// and meshoptimizer 0.22.0. See web/vx-quay-credits.txt for source and license.
const fs=require('node:fs'),crypto=require('node:crypto')
const {NodeIO}=require('@gltf-transform/core')
const {ALL_EXTENSIONS}=require('@gltf-transform/extensions')
const {dequantize,simplify,meshopt,weld}=require('@gltf-transform/functions')
const {MeshoptEncoder:encoder,MeshoptDecoder:decoder,MeshoptSimplifier:simplifier}=require('meshoptimizer')

async function build(){
 await Promise.all([decoder.ready,encoder.ready,simplifier.ready])
 const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':encoder,'meshopt.decoder':decoder})
 const source=['frame','drive'].map(part=>JSON.parse(fs.readFileSync('web/vx-quay-'+part+'.js','utf8').split(']=')[1])).join('')
 const doc=await io.readBinary(Buffer.from(source,'base64'))
 // Preserve the authored material groups, wheel transforms and paint boundaries.
 await doc.transform(dequantize(),weld(),simplify({simplifier,ratio:.13,error:.018}),meshopt({encoder,level:'medium',quantizePosition:14}))
 const glb=Buffer.from(await io.writeBinary(doc))
 const file='web/velocity-glb.js'
 const pack='/* Velocity X | race grid LOD | see vx-quay-credits.txt */\n;(window.vxQuayData??={}).grid="'+glb.toString('base64')+'"\n'
 fs.writeFileSync(file,pack)
 console.log('velocity-glb revision',crypto.createHash('sha256').update(pack).digest('hex').slice(0,12))
}
build().catch(e=>{console.error(e);process.exitCode=1})
