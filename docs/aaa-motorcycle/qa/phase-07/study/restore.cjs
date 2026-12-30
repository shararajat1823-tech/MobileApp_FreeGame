// Read the recorded web files from Git and reconstruct the rig in a
// temporary folder. The checkout, branch, index and deployed game stay intact.
const path=require('node:path'),fs=require('node:fs'),os=require('node:os')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../../../..')
const candidate=require('../candidate-07P.json')
assert.equal(candidate.base,'e9296f2941c1cdd7fe2c42737b4df8f40a609857')
assert.equal(process.argv.length,3,'node restore.cjs <new external review folder>')
const out=path.resolve(process.argv[2])
const prefix=path.relative(root,out)
assert(prefix==='..'||prefix.startsWith('..'+path.sep)||path.isAbsolute(prefix),'Choose an output folder outside the checkout')
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'lance-review-'))
const web=path.join(tmp,'web')
fs.mkdirSync(web)
for(const name of ['index.html','three-160.min.js','vx-quay-loaders.js','vx-quay-suit.js','vx-vela.js','vx-quay-credits.txt']){
 const content=execFileSync('git',['show',candidate.base+':web/'+name],{cwd:root,maxBuffer:16*1024*1024})
 fs.writeFileSync(path.join(web,name),content,{flag:'wx'})
}
assert(candidate.patch.filter(line=>line.startsWith('diff --git ')).join('')==='diff --git a/web/index.html b/web/index.html')
execFileSync('git',['apply','--include=web/index.html','-'],{cwd:tmp,input:candidate.patch.join('\n')+'\n'})
execFileSync(process.execPath,[path.join(__dirname,'prepare.cjs'),web,out],{cwd:tmp,stdio:'inherit'})
console.log('Ready for offline review',path.join(out,'Studio.html'))
