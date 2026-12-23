// Voice chat in real browser pages with fake microphones, on the in-memory Firebase
// stand-in, so it runs offline. Ludo: three players on direct WebRTC links (guests reach
// each other through the host's handshakes). Snakes & Ladders: two players without WebRTC,
// so voice uses the Firebase walkie-talkie backup.
// Run with: node tests/web/voice-browser.test.cjs (GWP_VOICE_SHOTS=<dir> saves screenshots)
const {chromium}=require('playwright')
const fs=require('node:fs'),http=require('node:http'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict')
const {createFakeFirebase}=require('./support/fake-firebase.cjs')
const root=path.resolve(__dirname,'../../web'),shots=process.env.GWP_VOICE_SHOTS
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.wav':'audio/wav','.webp':'image/webp','.json':'application/json'}
const fb=createFakeFirebase(),errors=[]
// Talking stops by itself after 2 minutes. These pages get 15 seconds, so the test can wait for it.
const TALK_LIMIT='export const TALK_MS=120000',TEST_LIMIT_MS=15000
// These checks take longer than a 30 second turn. The pages get a 10 minute turn clock, so no
// turn passes while friends talk.
const TURN_TIME='const turnTime=30000'
const server=http.createServer((req,res)=>{
 if(fb.handle(req,res))return
 const url=new URL(req.url,'http://localhost'),file=path.resolve(root,url.pathname.replace(/^\/+/,'')+(url.pathname.endsWith('/')?'index.html':''))
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
 fs.readFile(file,(err,data)=>{
  if(err)return res.writeHead(404).end()
  if(file===path.join(root,'voice.js')){
   const code=data.toString()
   if(!code.includes(TALK_LIMIT))return res.writeHead(500).end('voice.js no longer has '+TALK_LIMIT)
   data=code.replace(TALK_LIMIT,'export const TALK_MS='+TEST_LIMIT_MS)
  }
  if(file===path.join(root,'index.html')){
   const code=data.toString()
   if(!code.includes(TURN_TIME))return res.writeHead(500).end('index.html no longer has '+TURN_TIME)
   data=code.replace(TURN_TIME,'const turnTime=600000')
  }
  res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'}).end(data)
 })
})

// The fake microphone: a 440 Hz tone that swells and fades like speech, looped.
function toneFile(){
 const rate=48000,seconds=4,n=rate*seconds,data=Buffer.alloc(44+n*2)
 data.write('RIFF',0);data.writeUInt32LE(36+n*2,4);data.write('WAVEfmt ',8);data.writeUInt32LE(16,16)
 data.writeUInt16LE(1,20);data.writeUInt16LE(1,22);data.writeUInt32LE(rate,24);data.writeUInt32LE(rate*2,28)
 data.writeUInt16LE(2,32);data.writeUInt16LE(16,34);data.write('data',36);data.writeUInt32LE(n*2,40)
 for(let i=0;i<n;i++){
  const t=i/rate,level=.35+.25*Math.sin(2*Math.PI*2.5*t)
  data.writeInt16LE(Math.round(32767*level*Math.sin(2*Math.PI*440*t)),44+i*2)
 }
 const file=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'gwp-voice-')),'tone.wav')
 fs.writeFileSync(file,data)
 return file
}

// Pages record their WebRTC links and the backup voice they play (0.4 s buffers).
function observe(direct){
 if(!direct){delete window.RTCPeerConnection;delete window.webkitRTCPeerConnection}
 else{
  const Native=window.RTCPeerConnection
  window.__links=[]
  window.RTCPeerConnection=class extends Native{constructor(...a){super(...a);window.__links.push(this)}}
 }
 window.__played=[]
 const start=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...a){
  const b=this.buffer
  if(b&&Math.abs(b.duration-.4)<.01){
   const d=b.getChannelData(0),r=b.sampleRate
   let energy=0,lag=0
   for(const v of d)energy+=v*v
   // Pitch: the first autocorrelation peak within 90% of the strongest, 150–1000 Hz.
   const lo=Math.floor(r/1000),hi=Math.ceil(r/150),corr=[]
   for(let L=lo;L<=hi;L++){
    let sum=0
    for(let i=0;i<r/10;i++)sum+=d[i]*d[i+L]
    corr[L]=sum
   }
   const max=Math.max(...corr.slice(lo))
   for(let L=lo+1;L<hi&&!lag;L++)if(corr[L]>=.9*max&&corr[L]>=corr[L-1]&&corr[L]>=corr[L+1])lag=L
   window.__played.push({rms:Math.sqrt(energy/d.length),hz:lag?r/lag:0})
  }
  return start.apply(this,a)
 }
}
const connectedLinks=p=>p.evaluate(()=>window.__links.filter(l=>l.connectionState==='connected').length)
// Total energy of the voice each page has received over its direct links.
const heard=p=>p.evaluate(async()=>{
 let total=0
 for(const l of window.__links)if(l.connectionState==='connected'){
  for(const s of (await l.getStats()).values())if(s.type==='inbound-rtp'&&s.kind==='audio')total+=s.totalAudioEnergy||0
 }
 return total
})
// One tap starts talking and the next tap stops.
const tap=p=>p.locator('.gwp-mic').click()
const talking=(p,name)=>p.locator('.gwp-voice-tip.speaker').filter({hasText:name+' is talking'})
const shot=(p,name)=>shots?p.screenshot({path:path.join(shots,name+'.png')}):null
const wait=ms=>new Promise(r=>setTimeout(r,ms))

;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+server.address().port+'/'
 if(shots)fs.mkdirSync(shots,{recursive:true})
 const browser=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream',
  '--use-file-for-fake-audio-capture='+toneFile(),'--autoplay-policy=no-user-gesture-required',
  '--disable-features=WebRtcHideLocalIpsWithMdns']})
 async function room(slug,names,direct){
  const contexts=await Promise.all(names.map(()=>browser.newContext({viewport:{width:390,height:844},hasTouch:true,
   reducedMotion:'reduce',serviceWorkers:'block',permissions:['microphone']})))
  const pages=[]
  for(const c of contexts){
   await fb.route(c)
   await c.route(/googletagmanager/,r=>r.abort())
   await c.addInitScript(observe,direct)
   const p=await c.newPage()
   p.setDefaultTimeout(20000)
   p.on('pageerror',e=>errors.push(e.message))
   pages.push(p)
  }
  const [host,...guests]=pages
  await host.goto(base+'#'+slug)
  await host.getByRole('button',{name:'Play with friends'}).click()
  await host.locator('#friends input').first().fill(names[0])
  await host.getByRole('button',{name:'Create private room'}).click()
  await host.locator('#friends .code').waitFor()
  // Alone in the room: the mic explains why nobody hears yet.
  await host.locator('#friends .voice .gwp-mic').waitFor()
  await tap(host)
  await host.getByText('Your friends will hear you once they join voice chat.').waitFor()
  const code=(await host.locator('#friends .code').innerText()).replace(/\s/g,'')
  for(const [i,g] of guests.entries()){
   await g.goto(base+'#'+slug+'/room/'+code)
   await g.locator('#friends input').first().fill(names[i+1])
   await g.locator('#friends .submit').click()
   await host.locator('#friends .roster').getByText(names[i+1],{exact:true}).waitFor()
  }
  // Every player gets a mute button for each friend.
  for(const p of pages)await p.waitForFunction(n=>document.querySelectorAll('#friends .roster .gwp-mute').length===n,names.length-1)
  return {contexts,pages}
 }

 try{
  // ---- Ludo: three players, direct links ----
  {
   const {contexts,pages}=await room('ludo',['Asha','Ravi','Mia'],true)
   const [asha,ravi,mia]=pages
   for(const p of pages)await p.waitForFunction(()=>window.__links.filter(l=>l.connectionState==='connected').length===2,null,{timeout:30000})
   for(const p of pages)await p.waitForFunction(()=>[...document.querySelectorAll('#friends .roster .gwp-mute')].every(b=>b.title==='Direct'))
   await shot(asha,'ludo-lobby-host')
   // Each player talks in turn and both others hear them over direct links, in both
   // directions of every link (one side of each link starts it).
   for(const [i,talker] of pages.entries()){
    const name=['Asha','Ravi','Mia'][i],listeners=pages.filter(p=>p!==talker)
    const before=await Promise.all(listeners.map(heard))
    await tap(talker)
    await talker.locator('.gwp-mic[aria-pressed=true]:not(.waiting)').waitFor()
    for(const p of listeners){
     await talking(p,name).waitFor()
     await p.locator(`#friends .roster [data-seat="${i}"].gwp-talking`).waitFor()
    }
    if(i===1){await shot(asha,'ludo-lobby-listening');await shot(ravi,'ludo-lobby-talking')}
    await wait(1500)
    await tap(talker)
    const during=await Promise.all(listeners.map(heard))
    for(const p of listeners)await p.locator('.gwp-voice-tip.speaker').waitFor({state:'hidden',timeout:3000})
    await wait(1500)
    const after=await Promise.all(listeners.map(heard))
    for(const j of listeners.keys()){
     const spoken=during[j]-before[j],idle=after[j]-during[j]
     console.log(name,'→ listener',j,'energy while talking',spoken.toFixed(4),'after release',idle.toFixed(4))
     assert.ok(spoken>0.01,'Listeners hear the talker over the direct link')
     assert.ok(idle<spoken/10,'The microphone is silent after release')
    }
   }
   assert.equal(fb.stats.byType['v:a']||0,0,'Direct links send no voice through Firebase')
   // Mia mutes Ravi: she no longer hears him or sees him talking. Asha still does.
   await mia.locator('#friends .roster [data-seat="1"] .gwp-mute').click()
   assert.equal(await mia.locator('#friends .roster [data-seat="1"] .gwp-mute').getAttribute('aria-pressed'),'true')
   await tap(ravi)
   await talking(asha,'Ravi').waitFor()
   await wait(600)
   assert.equal(await talking(mia,'Ravi').count(),0)
   assert.equal(await mia.evaluate(()=>[...document.querySelectorAll('audio')].filter(a=>a.muted).length),1)
   await tap(ravi)
   // The game: the mic moves to the bottom row and the talker's seat glows.
   await asha.getByRole('button',{name:'Start game'}).click()
   for(const p of pages)await p.locator('#ludo .pad .gwp-mic').waitFor()
   await tap(ravi)
   await asha.locator('#ludo [data-seat="1"].gwp-talking').waitFor()
   await talking(asha,'Ravi').waitFor()
   await wait(800)
   // Game sounds are quieter while a friend talks.
   assert.ok(await asha.evaluate(()=>gameVolume.gain.value)<.4)
   await shot(asha,'ludo-game-listening')
   await shot(ravi,'ludo-game-talking')
   await tap(ravi)
   await asha.waitForFunction(()=>!document.querySelector('.gwp-talking')&&gameVolume.gain.value>.9)
   // Room details lists voice chat with each friend's link and a mute button.
   await mia.getByRole('button',{name:'Room details'}).click()
   const details=mia.locator('dialog .gwp-voice-list')
   await details.getByText('Voice chat').waitFor()
   assert.deepEqual(await details.locator('.gwp-voice-state').allTextContents(),['Direct','Direct'])
   assert.equal(await details.locator('.gwp-mute[aria-pressed=true]').count(),1)
   await shot(mia,'ludo-room-details')
   await details.getByRole('button',{name:'Mute everyone'}).click()
   await details.getByRole('button',{name:'Unmute everyone'}).waitFor()
   await mia.getByRole('button',{name:'Continue'}).click()
   // The game still plays: the host rolls and every board follows.
   await asha.locator('#ludo .die:enabled').click()
   await mia.waitForFunction(()=>document.querySelector('#ludo .turn')?.textContent.includes('Ravi'),null,{timeout:15000})
   // The host ends the room: voice stops everywhere.
   await asha.getByRole('button',{name:'Room details'}).click()
   await asha.getByRole('button',{name:'End game for everyone'}).click()
   await asha.getByRole('button',{name:'Leave Room',exact:true}).click()
   await ravi.getByText('The host closed the room.',{exact:true}).waitFor()
   for(const p of pages){
    await p.waitForFunction(()=>!document.querySelector('.gwp-voice')&&window.__links.every(l=>l.connectionState==='closed'))
   }
   console.log('Ludo direct voice passed:',JSON.stringify(fb.stats.byType))
   await Promise.all(contexts.map(c=>c.close()))
  }

  // ---- Snakes & Ladders: no WebRTC, so voice uses the Firebase backup ----
  {
   const {contexts,pages:all}=await room('snakes-and-ladders',['Asha','Zoe','Ravi'],false)
   const [asha,zoe,ravi]=all,pages=[asha,ravi]
   for(const p of all)await p.waitForFunction(()=>[...document.querySelectorAll('#friends .roster .gwp-mute')].every(b=>b.title==='Backup'))
   // Zoe leaves the lobby, so Ravi moves up to seat 2 and voice follows him there.
   await zoe.getByRole('button',{name:'Leave room'}).click()
   for(const p of pages)await p.waitForFunction(()=>document.querySelectorAll('#friends .roster>div').length===2&&
    document.querySelectorAll('#friends .roster .gwp-mute').length===1)
   // A blocked microphone explains what to do.
   await ravi.evaluate(()=>{navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException('Denied','NotAllowedError'))})
   await tap(ravi)
   await ravi.getByText('Microphone blocked. Allow it in your browser settings to talk.').waitFor()
   await ravi.evaluate(()=>{delete navigator.mediaDevices.getUserMedia})
   await asha.getByRole('button',{name:'Start game'}).click()
   for(const p of pages)await p.locator('#climb .actions .gwp-mic').waitFor()
   await shot(asha,'climb-game')
   const sent=()=>fb.stats.byType['v:a']||0
   await tap(asha)
   await talking(ravi,'Asha').waitFor()
   await ravi.locator('#climb [data-seat="0"].gwp-talking').waitFor()
   await shot(ravi,'climb-listening')
   await shot(asha,'climb-talking')
   await wait(2500)
   await tap(asha)
   await ravi.waitForFunction(()=>!document.querySelector('.gwp-talking'),null,{timeout:4000})
   const played=await ravi.evaluate(()=>window.__played)
   const loud=played.filter(b=>b.rms>.05)
   console.log('Backup voice: sent',sent(),'played',played.length,'pitch',loud.map(b=>Math.round(b.hz)).join(' '),'level',loud.map(b=>b.rms.toFixed(2)).join(' '))
   assert.ok(sent()>=5,'Asha sends backup voice through Firebase')
   assert.ok(loud.length>=5,'Ravi plays it')
   assert.ok(loud.every(b=>b.hz>400&&b.hz<480),'The voice arrives at the right pitch')
   const quiet=sent()
   await wait(1500)
   assert.equal(sent(),quiet,'Nothing is sent after release')
   // Ravi answers; Asha hears him.
   await tap(ravi)
   await talking(asha,'Ravi').waitFor()
   await wait(1500)
   await tap(ravi)
   await asha.waitForFunction(()=>window.__played.filter(b=>b.rms>.05).length>=2)
   // A mic left on stops by itself at the limit, and nothing more is sent.
   const start=sent()
   await tap(asha)
   await asha.locator('.gwp-mic[aria-pressed=true]:not(.waiting)').waitFor()
   const pressedAt=Date.now()
   await asha.locator('.gwp-mic[aria-pressed=false]').waitFor({timeout:TEST_LIMIT_MS+2000})
   const held=Date.now()-pressedAt
   await asha.getByText('2 minutes max. Tap again to keep talking.').waitFor()
   const stopped=sent()
   await wait(1200)
   console.log('Talking stopped by itself after',held,'ms with',sent()-start,'backup messages')
   assert.ok(held>TEST_LIMIT_MS-500&&held<TEST_LIMIT_MS+1000)
   assert.ok(sent()-start<=Math.ceil(TEST_LIMIT_MS/400)+2)
   assert.equal(sent(),stopped,'Nothing is sent after talking stops by itself')
   // Tapping again starts a new talk, and a tap ends it.
   await tap(asha)
   await talking(ravi,'Asha').waitFor()
   await tap(asha)
   await ravi.waitForFunction(()=>!document.querySelector('.gwp-talking'),null,{timeout:4000})
   // The game still plays alongside voice.
   const die='#climb .pad'
   await asha.evaluate(()=>{Math.random=()=>0})
   await asha.locator(die+':enabled').click()
   await ravi.locator(die+':enabled').waitFor()
   for(const p of pages)assert.deepEqual(await p.locator('#climb .position').allTextContents(),['1','0'])
   console.log('Snakes & Ladders backup voice passed:',JSON.stringify(fb.stats.byType))
   await Promise.all(contexts.map(c=>c.close()))
  }
  assert.deepEqual(errors,[])
  console.log('Voice chat browser test passed.')
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);console.error('Page errors:',errors);process.exitCode=1})
