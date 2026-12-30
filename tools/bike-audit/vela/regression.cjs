// Run from the matching test checkout, with Playwright and local eslint/tsc on PATH.
const fs=require('fs'),path=require('path'),cp=require('child_process'),crypto=require('crypto')
const repo=process.cwd(),dir=path.resolve(process.argv[2])
if(!path.relative(repo,dir).startsWith('..'+path.sep))throw Error('Use a new external results directory')
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const ledger={hash:sha('web/index.html'),asset:sha('web/vx-vela.js'),node:process.version,playwright:require('playwright/package.json').version,tests:[]}
fs.mkdirSync(dir)
// Keep the default sequence. Concurrency is optional within each pass.
// Each test has its own process. Staging and audio always run separately.
const jobs=new Map()
function run(name,command,...args){
 if(jobs.has(name))throw Error('Duplicate job '+name)
 jobs.set(name,async()=>{
  const browserExtra=name==='climb'||name==='game-webkit'
  const overrides=browserExtra?{NODE_PATH:process.env.WEBKIT_NODE_PATH||process.env.NODE_PATH,
   PLAYWRIGHT_BROWSERS_PATH:process.env.WEBKIT_CACHE||process.env.PLAYWRIGHT_BROWSERS_PATH,
   GWP_CLIMB_BROWSERS:'both',PLAYWRIGHT_CHANNEL:name==='climb'?process.env.PLAYWRIGHT_CHANNEL:'webkit'}:{}
  if(sha('web/index.html')!==ledger.hash)throw Error('Playable bytes changed')
  const log=path.join(dir,name+'.log')
  const start=Date.now(),fd=fs.openSync(log,'w')
  const child=cp.spawn(command,args,{env:{...process.env,...overrides,MOTO_APEX_CSV:dir+'/handling.csv',MOTO_STAGED_DIR:dir+'/stage/test',MOTO_INSPECTION_DIR:dir+'/shots'},stdio:['ignore',fd,fd]})
  fs.closeSync(fd)
  const {status,error,signal}=await new Promise(resolve=>{
   child.once('error',error=>resolve({status:null,error}))
   child.once('close',(status,signal)=>resolve({status,signal}))
  })
  const item={name,command:[command,...args].map(s=>s.replaceAll(dir,'OUT').replaceAll(__dirname,'RUNNER')).join(' '),exit:status,seconds:(Date.now()-start)/1000,sha256:sha(log)}
  ledger.tests.push(item)
  console.log(name,status,item.seconds)
  if(status!==0){process.exitCode=1;console.log(error||signal||fs.readFileSync(log,'utf8').slice(-660))}
  fs.writeFileSync(dir+'/ledger.json',JSON.stringify(ledger,null,1)+'\n')
 })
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

if(process.argv.includes('--webkit')){
 test('climb','tests/web/climb-browser.test.js')
 test('game-webkit','tests/web/gameplay-interactions.test.js')
}
async function execute(){
 if(!process.argv.includes('--parallel')){
  for(const task of jobs.values())await task()
  return
 }
 const groups=[
  ['game','studio','ride','handling'],
  ['turns','room','quay','file','ordinary'],
  ['pwa','offline','preview','lint','typecheck','unit','web','motion','contact','overlap'],
  ['climb','game-webkit'].filter(id=>jobs.has(id))
 ]
 const ids=['build','voice',...groups.flat()]
 if(new Set(ids).size!==jobs.size||ids.length!==jobs.size||ids.some(id=>!jobs.has(id)))throw Error('Incomplete parallel schedule')
 await jobs.get('build')()
 await jobs.get('voice')()
 await Promise.all(groups.map(async group=>{for(const id of group)await jobs.get(id)()}))
 if(ledger.tests.length!==jobs.size)throw Error('Incomplete result set')
}
execute().catch(e=>{console.error(e);process.exitCode=1})
