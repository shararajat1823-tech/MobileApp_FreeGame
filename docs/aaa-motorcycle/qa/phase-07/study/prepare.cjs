// Build a file:// review folder from a disposable, reconstructed 07-P checkout.
// node prepare.cjs <path to web> <empty folder outside the repository>
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const source=path.resolve(process.argv[2]),out=path.resolve(process.argv[3])
const index=fs.readFileSync(path.join(source,'index.html'),'utf8')
assert.equal(require('crypto').createHash('sha256').update(index).digest('hex'),'2e31c9028f44062b22f4b579fb63ec74ee725574b404cfaf188da871467a1923')
function excerpt(a,b){
 const start=index.indexOf(a),end=index.indexOf(b,start)
 assert(start>0&&end>start)
 return index.slice(start,end)
}
const rig=excerpt('function vxDecoders(', '// Templates keep')+excerpt('function vxClone(', '// One outlined wordmark')
const webLocation=path.relative(source,out)
assert(!webLocation||webLocation.startsWith('..'),'Choose a folder outside web')
assert.notEqual(source,out)
fs.mkdirSync(out,{recursive:true})
assert.equal(fs.readdirSync(out).length,0,'Choose an empty output folder')
for(const f of ['three-160.min.js','vx-quay-loaders.js','vx-quay-suit.js','vx-vela.js','vx-quay-credits.txt'])fs.copyFileSync(path.join(source,f),path.join(out,f),fs.constants.COPYFILE_EXCL)
for(const f of ['Studio.html','Notes.txt','garage.js','circuit.js','cockpit.js','lance.js','studio.js'])fs.copyFileSync(path.join(__dirname,f),path.join(out,f),fs.constants.COPYFILE_EXCL)
fs.writeFileSync(path.join(out,'rig.js'),rig,{flag:'wx'})
