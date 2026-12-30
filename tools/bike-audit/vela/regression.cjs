// Run from the matching test checkout, with Playwright and local eslint/tsc on PATH.
const fs=require('fs'),path=require('path'),cp=require('child_process'),crypto=require('crypto')
const repo=process.cwd(),dir=path.resolve(process.argv[2])
if(!path.relative(repo,dir).startsWith('..'+path.sep))throw Error('Use a new external results directory')
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const ledger={hash:sha('web/index.html'),asset:sha('web/vx-vela.js'),node:process.version,playwright:require('playwright/package.json').version,tests:[]}
fs.mkdirSync(dir)
function run(name,command,...args){
 if(sha('web/index.html')!==ledger.hash)throw Error('Playable bytes changed')
 const log=path.join(dir,name+'.log')
 const start=Date.now(),fd=fs.openSync(log,'w')
 const {status,error,signal}=cp.spawnSync(command,args,{env:{...process.env,MOTO_APEX_CSV:dir+'/handling.csv',MOTO_STAGED_DIR:dir+'/stage/test',MOTO_INSPECTION_DIR:dir+'/shots'},stdio:['ignore',fd,fd]})
 fs.closeSync(fd)
 const item={name,command:[command,...args].map(s=>s.replaceAll(dir,'OUT').replaceAll(__dirname,'RUNNER')).join(' '),exit:status,seconds:(Date.now()-start)/1000,sha256:sha(log)}
 ledger.tests.push(item)
 console.log(name,status,item.seconds)
 if(status!==0){process.exitCode=1;console.log(error||signal||fs.readFileSync(log,'utf8').slice(-660))}
 fs.writeFileSync(dir+'/ledger.json',JSON.stringify(ledger,null,1)+'\n')
}
const test=(name,...args)=>run(name,'node',...args)
const v='tools/bike-audit/vela/'
const scripts=require(repo+'/package.json').scripts
test('build','tools/build-site.mjs','web','local-'+ledger.hash.slice(0,12),dir+'/stage','web',ledger.hash.slice(0,12))
// Isolate the audio timing check from long multiplayer simulations.
test('voice','-r',path.join(__dirname,'channel.cjs'),'tests/web/voice-browser.test.cjs')
test('file',v+'file.test.cjs',dir+'/file')
test('offline','docs/aaa-motorcycle/qa/phase-01/offline.cjs',dir+'/offline')
test('preview',v+'ride.test.cjs',dir+'/stage')
for(const name of ['lint','typecheck'])run(name,...scripts[name].split(' '))
test('unit','--test','tools/bike-audit/diagnostics/checks.test.cjs')
test('web','--test',...['arcade.test.cjs','pwa-contract.test.js','firebase-peer.test.mjs','voice-codec.test.mjs','arrow-engine.test.js','brick-engine.test.js','climb-engine.test.js','2048-goals.test.cjs'].map(n=>'tests/web/'+n))
for(const [id,file] of Object.entries({game:'gameplay-interactions.test.js',pwa:'pwa-browser.test.js',studio:'velocity-inspection.test.cjs',quay:'velocity-quay.test.cjs',ride:'velocity-browser.test.cjs',handling:'velocity-handling.test.cjs',room:'velocity-room.test.cjs',turns:'room-turns-browser.test.cjs'}))test(id,'tests/web/'+file)
test('ordinary','tools/bike-audit/diagnostics/ordinary.cjs',dir+'/ordinary')
test('motion',v+'motion.cjs',dir+'/motion','full','--articulated')
test('contact',v+'contact.test.cjs',dir+'/motion')
test('overlap',v+'overlap.cjs',dir+'/motion')
