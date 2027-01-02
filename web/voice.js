// Voice chat for Play with friends. Players tap the mic button to start talking and tap it again to stop.
// Each pair of players talks directly (WebRTC, using Google's free STUN server to find a
// route), so voice costs nothing. Pairs that can't connect directly use a walkie-talkie
// backup: compressed audio in the room's Firebase messages, with a per-game limit so the
// free Firebase plan isn't used up. All handshakes and backup audio are {t:'v'} room
// messages: guests send them to the host, and the host passes on messages between guests.
const STUN=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]
export const TALK_MS=120000   // talking stops by itself after 2 minutes, in case the mic is left on
export const BACKUP_MS=120000 // backup voice each player may send per game
const RATE=8000               // backup audio sample rate
const CHUNK=3200              // backup samples per message (0.4 s)
const CONNECT_MS=12000        // a direct link that isn't up by then uses the backup
const RETRY=[5000,30000,90000]
const IDLE_MS=30000           // release the microphone after this long without talking
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const token=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>alphabet[v%32]).join('')
export const validVoiceId=id=>typeof id==='string'&&/^[A-Z2-9]{10}$/.test(id)

// IMA ADPCM: 4 bits per sample. Each message starts with its own predictor and step,
// so a lost message never garbles the next one. The step byte's top bit marks an unused
// last half-byte.
const STEPS=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,
 173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,
 2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,
 18500,20350,22385,24623,27086,29794,32767]
const MOVES=[-1,-1,-1,-1,2,4,6,8]
const clamp=(v,lo,hi)=>v<lo?lo:v>hi?hi:v
export function encodeAdpcm(samples,state={index:0}){
 const out=new Uint8Array(3+Math.ceil((samples.length-1)/2))
 let pred=clamp(Math.round(samples[0]*32767),-32768,32767),index=state.index
 out[0]=pred&255;out[1]=pred>>8&255;out[2]=index|((samples.length-1)&1?128:0)
 for(let i=1;i<samples.length;i++){
  let diff=clamp(Math.round(samples[i]*32767),-32768,32767)-pred,code=0
  const step=STEPS[index]
  let delta=step>>3
  if(diff<0){code=8;diff=-diff}
  if(diff>=step){code|=4;diff-=step;delta+=step}
  if(diff>=step>>1){code|=2;diff-=step>>1;delta+=step>>1}
  if(diff>=step>>2){code|=1;delta+=step>>2}
  pred=clamp(pred+(code&8?-delta:delta),-32768,32767)
  index=clamp(index+MOVES[code&7],0,88)
  out[3+(i-1>>1)]|=(i-1)&1?code<<4:code
 }
 state.index=index
 return out
}
export function decodeAdpcm(bytes){
 const count=Math.max(1,1+(bytes.length-3)*2-(bytes[2]>>7)),out=new Float32Array(count)
 let pred=(bytes[0]|bytes[1]<<8)<<16>>16,index=clamp(bytes[2]&127,0,88)
 out[0]=pred/32768
 for(let i=1;i<count;i++){
  const byte=bytes[3+(i-1>>1)],code=(i-1)&1?byte>>4:byte&15,step=STEPS[index]
  let delta=step>>3
  if(code&4)delta+=step
  if(code&2)delta+=step>>1
  if(code&1)delta+=step>>2
  pred=clamp(pred+(code&8?-delta:delta),-32768,32767)
  index=clamp(index+MOVES[code&7],0,88)
  out[i]=pred/32768
 }
 return out
}
const toBase64=bytes=>{let s='';for(const b of bytes)s+=String.fromCharCode(b);return btoa(s)}
const fromBase64=text=>Uint8Array.from(atob(text),c=>c.charCodeAt(0))

const icons={
 mic:'<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>',
 on:'<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
 off:'<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 6 6M22 9l-6 6"/>'
}
const svg=name=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`
// :is(#…, body) gives every rule ID-level weight, so the games' own button styles don't win.
const V=':is(#friends,#ludo,#climb,.friends-notice,body)'
const css=`${V} .gwp-voice{position:relative;display:flex;align-items:center;justify-content:center;gap:4px;font-family:Nunito,sans-serif}
${V} .gwp-voice .gwp-mic{position:relative;flex:none;width:52px;height:52px;min-height:0;padding:0;margin:0;display:grid;place-items:center;border:0;
 border-radius:50%;color:#4646da;background:#fff;box-shadow:0 3px 0 #dcd8f7,0 6px 14px #4a43a024;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;
 user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;transition:background .15s,color .15s,transform .1s}
${V} .gwp-voice .gwp-mic[aria-pressed=true]{color:#fff;background:#16a34a;box-shadow:0 0 0 5px #16a34a33,0 6px 14px #16a34a55;transform:scale(1.06)}
${V} .gwp-voice .gwp-mic.waiting{color:#9a9cc4}
${V} .gwp-voice .gwp-mic>svg{width:25px;height:25px}
${V} .gwp-voice .gwp-mic .ring{position:absolute;inset:-5px;width:calc(100% + 10px);height:calc(100% + 10px);transform:rotate(-90deg);pointer-events:none}
${V} .gwp-voice .gwp-mic .ring circle{fill:none;stroke:#16a34a;stroke-width:3;stroke-dasharray:100;stroke-dashoffset:0;opacity:0}
${V} .gwp-voice .gwp-mic[aria-pressed=true]:not(.waiting) .ring circle{opacity:1;animation:gwp-press ${TALK_MS}ms linear forwards}
@keyframes gwp-press{to{stroke-dashoffset:100}}
${V} .gwp-voice .gwp-off{position:absolute;right:-4px;bottom:-4px;width:21px;height:21px;display:grid;place-items:center;border-radius:50%;
 background:#e2365f;color:#fff;border:2px solid #fff;pointer-events:none}
${V} .gwp-voice .gwp-off[hidden]{display:none}
${V} .gwp-voice .gwp-off svg{width:12px;height:12px}
${V} .gwp-voice-tip{position:absolute;z-index:30;bottom:calc(100% + 10px);right:-6px;max-width:min(250px,78vw);width:max-content;padding:7px 11px;
 border-radius:14px;background:#20245a;color:#fff;font:800 13px/1.3 Nunito,sans-serif;text-align:left;box-shadow:0 6px 18px #10123a40;pointer-events:none}
${V} .gwp-voice-tip[hidden]{display:none}
${V} .gwp-voice-tip.talk{background:#16a34a}
${V} .gwp-voice-tip.speaker{background:#0f7a3a}
${V} .gwp-mic-hint{display:none}
#friends .voice{display:flex;justify-content:center;margin:2px 0 10px}
#friends .gwp-voice{gap:10px;min-width:0}
#friends .gwp-voice .gwp-mic{width:48px;height:48px}
#friends .gwp-mic-hint{display:block;font:800 13px/1.3 Nunito,sans-serif;color:#6a7591}
#friends .gwp-mic-hint[hidden]{display:none}
#friends .gwp-voice-tip{position:static;min-width:0;max-width:100%}
/* In games the talker's seat shows who is talking; the label stays for screen readers. */
${V} .gwp-voice-tip.quiet{width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${V} .gwp-mute{flex:none;width:36px;height:36px;min-height:0;padding:0;margin:0 0 0 6px;display:grid;place-items:center;border-radius:50%;
 background:#eef0ff;color:#4646da;border:0;box-shadow:none}
${V} .gwp-mute[aria-pressed=true]{background:#ffe7ec;color:#c4264f}
${V} .gwp-mute:disabled{opacity:.55}
${V} .gwp-mute svg{width:19px;height:19px}
.friends-notice .gwp-voice-list{margin:0 0 14px;text-align:left}
.friends-notice .gwp-voice-list h3{margin:0 0 4px;font-size:15px}
.friends-notice .gwp-voice-row{display:flex;align-items:center;gap:8px;min-height:44px;border-top:1px solid #edf0f7}
.friends-notice .gwp-voice-row bdi{flex:1;min-width:0;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.friends-notice .gwp-voice-row small{color:#6a7591;font-weight:700;font-size:12px}
.friends-notice .gwp-voice-list p{margin:8px 0 0;font-size:13px}
.friends-notice .gwp-voice-list .gwp-mute-all{min-height:40px;margin-top:6px}
.gwp-talking{box-shadow:0 0 0 3px #22c55e,0 0 16px 3px #22c55e8c!important;animation:gwp-talking .9s ease-in-out infinite alternate}
#friends .roster .gwp-talking{border-radius:12px}
@keyframes gwp-talking{to{box-shadow:0 0 0 4px #22c55e,0 0 24px 6px #22c55eb3}}
:is(#ludo .seat,#climb .player).gwp-talking{opacity:1}
#ludo .seat.gwp-talking{position:relative}
:is(#ludo .seat.gwp-talking,#climb .player.gwp-talking .token)::after{content:'';position:absolute;z-index:3;top:-9px;right:-7px;width:23px;height:23px;border-radius:50%;
 border:2px solid #fff;background:#16a34a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.6' stroke-linecap='round'%3E%3Cpath d='M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z'/%3E%3Cpath d='M6 11a6 6 0 0 0 12 0M12 17v4'/%3E%3C/svg%3E") center/13px no-repeat;
 box-shadow:0 2px 6px #0b3d1f4d;animation:gwp-badge .8s ease-in-out infinite alternate}
#ludo .seat.right.gwp-talking::after{right:auto;left:-7px}
#climb .player.gwp-talking .token img{visibility:hidden}
#climb .player.gwp-talking .token::after{inset:0;margin:auto;width:20px;height:20px;border:0;box-sizing:border-box;background-size:11px}
@keyframes gwp-badge{to{transform:scale(1.12)}}
#ludo:not(.race) .pad>.gwp-voice{order:1}
#ludo:not(.race) .pad>.help{order:2}
#ludo.race .pad>.help{grid-area:1/3}
#ludo.race .pad>.gwp-voice{grid-area:1/3;justify-self:end;margin-right:60px}
#ludo .pad>.gwp-voice .gwp-mic{width:50px;height:50px}
#ludo .pad>.gwp-voice .gwp-voice-tip{right:-60px}
@media(max-height:720px){#ludo .pad>.gwp-voice .gwp-mic{width:46px;height:46px}#ludo.race .pad>.gwp-voice{margin-right:54px}}
#climb .actions{position:relative}
#climb .actions>.gwp-voice{position:absolute;right:10px;top:50%;transform:translateY(-50%)}
#climb .actions.gwp-has-voice .hint{padding-right:62px}
#climb .actions>.gwp-voice .gwp-mic{width:46px;height:46px}
#climb .actions>.gwp-voice .gwp-voice-tip{right:-4px}
@media (prefers-reduced-motion:reduce){.gwp-talking,.gwp-talking::after,.gwp-talking .token::after{animation:none}}`

// send(seats,data) delivers a voice message to the players in those seats.
// duck(on) lowers the game's own sounds while a friend is talking.
export function createVoice({send,duck=()=>{}}){
 const id=token(10),pairs=new Map(),speaking=new Map(),early=new Map()
 let seat=0,names=[],closed=false,mutedAll=false
 let stream,track,micAsk,idle,pressed=false,talking=false,pressTimer,burst=0
 let ctx,source,processor,sink,capturing=false,pcm=[],windowEnd=1,count=0,sum=0,codec={index:0},chunkNo=0,backupSent=0
 let noteText='',noteTimer,observer,frame,ducked=false,blocked=false
 if(!document.getElementById('gwp-voice-style')){
  const style=document.createElement('style');style.id='gwp-voice-style';style.textContent=css;document.head.append(style)
 }
 const bar=document.createElement('div')
 bar.className='gwp-voice'
 bar.innerHTML=`<button type="button" class="gwp-mic" aria-label="Tap to talk" aria-pressed="false">${svg('mic')}
  <svg class="ring" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28" pathLength="100"/></svg>
  <span class="gwp-off" hidden>${svg('off')}</span></button><div class="gwp-voice-tip" role="status" aria-live="polite" hidden></div>
  <small class="gwp-mic-hint" aria-hidden="true">Tap to talk</small>`
 const mic=bar.querySelector('.gwp-mic'),tip=bar.querySelector('.gwp-voice-tip'),offBadge=bar.querySelector('.gwp-off'),hint=bar.querySelector('.gwp-mic-hint')
 const speakers=document.createElement('div');speakers.hidden=true;document.body.append(speakers)

 // Tap to start talking and tap again to stop, by touch, mouse or keyboard.
 mic.addEventListener('click',()=>pressed?release():press())
 mic.addEventListener('contextmenu',e=>e.preventDefault())
 // Talking also stops when the player leaves the page or the phone locks.
 const hidden=()=>{if(document.hidden)release()}
 document.addEventListener('visibilitychange',hidden)
 // Browsers play sound only after a tap, so every tap retries anything that was blocked.
 const unlock=()=>{
  if(closed||!pairs.size)return
  audioContext()
  for(const p of pairs.values())if(p.audio?.paused&&p.audio.srcObject)listen(p)
  if(blocked){blocked=false;if(noteText.startsWith('Tap'))note('')}
 }
 const taps=['pointerup','touchend','keydown','click']
 for(const type of taps)document.addEventListener(type,unlock,{capture:true,passive:true})

 const others=()=>[...pairs.values()]
 const bySeat=s=>others().find(p=>p.seat===s)
 const audible=p=>!mutedAll&&!p.muted
 const label=s=>names[s]||'Player '+(s+1)
 const live=()=>[...speaking.keys()].filter(s=>{const p=bySeat(s);return p&&audible(p)}).sort((a,b)=>a-b)
 function note(text,ms=3500){
  noteText=text;clearTimeout(noteTimer)
  if(ms)noteTimer=setTimeout(()=>{noteText='';paintTip()},ms)
  paintTip()
 }
 function paintTip(){
  const now=live()
  let text='',kind=''
  if(talking){text='Talking… tap to stop';kind='talk'}
  else if(noteText)text=noteText
  else if(now.length){text='🎙️ '+(now.length===1?label(now[0])+' is talking':now.map(label).join(' and ')+' are talking');kind='speaker'}
  if(tip.textContent!==text)tip.textContent=text
  const name='gwp-voice-tip'+(kind?' '+kind:'')+(kind&&!bar.closest('#friends')?' quiet':'')
  if(tip.className!==name)tip.className=name
  tip.hidden=!text;hint.hidden=!!text
 }

 // ---- Direct links. The player with the smaller voice ID starts each link. ----
 function pairFor(vid,s){
  let p=pairs.get(vid)
  if(!p){
   p={vid,seat:s,state:'connecting',offerer:id<vid,retries:0,muted:false,pressing:false,playAt:0,burst:null,pending:[]}
   pairs.set(vid,p)
   if(!window.RTCPeerConnection)p.state='backup'
   else if(p.offerer)offer(p)
   else wait(p,CONNECT_MS+6000)
  }
  p.seat=s
  for(const [from,msg] of early.get(vid)||[])if(from===s)signalled(p,msg)
  early.delete(vid)
  return p
 }
 function wait(p,ms){
  clearTimeout(p.timer)
  p.timer=setTimeout(()=>{if(pairs.get(p.vid)===p&&p.state==='connecting')failed(p)},ms)
 }
 function link(p){
  closeLink(p)
  const pc=new RTCPeerConnection({iceServers:STUN})
  p.pc=pc;p.pending=[];p.sender=null
  pc.onicecandidate=e=>{
   const c=e.candidate
   if(c&&p.pc===pc)signal(p,{k:'ice',c:{candidate:c.candidate,sdpMid:c.sdpMid,sdpMLineIndex:c.sdpMLineIndex}})
  }
  pc.ontrack=e=>{
   if(p.pc!==pc)return
   // Push-to-talk benefits from the shortest playout buffer available.
   if('jitterBufferTarget' in e.receiver)e.receiver.jitterBufferTarget=0
   hear(p,e.track)
  }
  const watch=()=>{
   if(p.pc!==pc)return
   const s=pc.connectionState||pc.iceConnectionState
   if(s==='connected'||s==='completed'){clearTimeout(p.timer);p.retries=0;setState(p,'direct')}
   else if(s==='failed')failed(p)
   else if(s==='disconnected'&&p.state==='direct'){
    // Use the backup while the direct link tries to recover.
    setState(p,'backup');clearTimeout(p.timer)
    p.timer=setTimeout(()=>{if(p.pc===pc&&!/^(connected|completed)$/.test(pc.connectionState||pc.iceConnectionState))failed(p)},8000)
   }
  }
  pc.onconnectionstatechange=watch;pc.oniceconnectionstatechange=watch
  return pc
 }
 function useSender(p,sender){
  p.sender=sender
  if(talking&&track)sender.replaceTrack(track).catch(()=>{})
 }
 async function offer(p){
  if(closed||pairs.get(p.vid)!==p)return
  p.session=token(6)
  if(p.state!=='backup')setState(p,'connecting')
  const pc=link(p)
  useSender(p,pc.addTransceiver('audio',{direction:'sendrecv'}).sender)
  wait(p,CONNECT_MS)
  try{
   await pc.setLocalDescription(await pc.createOffer())
   if(p.pc===pc)signal(p,{k:'sdp',d:{type:'offer',sdp:pc.localDescription.sdp}})
  }catch{if(p.pc===pc)failed(p)}
 }
 async function answer(p,msg){
  const d=msg.d
  if(d.type==='offer'){
   if(p.offerer||typeof msg.s!=='string')return
   p.session=msg.s
   const pc=link(p)
   wait(p,CONNECT_MS)
   try{
    await pc.setRemoteDescription({type:'offer',sdp:d.sdp})
    // Send on the audio slot the offer created (a slot added before it would go unused).
    const slot=pc.getTransceivers()[0]
    if(slot){slot.direction='sendrecv';useSender(p,slot.sender)}
    for(const c of p.pending.splice(0))pc.addIceCandidate(c).catch(()=>{})
    await pc.setLocalDescription(await pc.createAnswer())
    if(p.pc===pc)signal(p,{k:'sdp',d:{type:'answer',sdp:pc.localDescription.sdp}})
   }catch{if(p.pc===pc)failed(p)}
  }else if(d.type==='answer'&&p.pc&&msg.s===p.session&&p.pc.signalingState==='have-local-offer'){
   const pc=p.pc
   try{
    await pc.setRemoteDescription({type:'answer',sdp:d.sdp})
    for(const c of p.pending.splice(0))pc.addIceCandidate(c).catch(()=>{})
   }catch{if(p.pc===pc)failed(p)}
  }
 }
 function signalled(p,msg){
  if(!window.RTCPeerConnection)return
  if(msg.k==='ice'){
   if(!p.pc||msg.s!==p.session||!msg.c||typeof msg.c!=='object')return
   if(p.pc.remoteDescription)p.pc.addIceCandidate(msg.c).catch(()=>{})
   else if(p.pending.length<40)p.pending.push(msg.c)
  }else if(msg.d&&typeof msg.d==='object'&&typeof msg.d.sdp==='string')answer(p,msg)
 }
 function failed(p){
  closeLink(p);setState(p,'backup')
  // The player who starts links tries again a few times, for example after a network change.
  if(p.offerer&&p.retries<RETRY.length&&window.RTCPeerConnection&&!closed){
   clearTimeout(p.timer);p.timer=setTimeout(()=>offer(p),RETRY[p.retries++])
  }
 }
 function closeLink(p){
  if(!p.pc)return
  const pc=p.pc
  p.pc=null;p.sender=null
  pc.onicecandidate=pc.ontrack=pc.onconnectionstatechange=pc.oniceconnectionstatechange=null
  try{pc.close()}catch{}
 }
 function drop(p){
  clearTimeout(p.timer);closeLink(p);pairs.delete(p.vid)
  if(p.audio){p.audio.srcObject=null;p.audio.remove()}
  p.gain?.disconnect()
  talk(p.seat,false)
 }
 function setState(p,state){
  if(p.state===state)return
  p.state=state;refresh()
  if(talking)startCapture()
 }
 function signal(p,data){
  // w names the receiver, so a handshake never reaches the wrong friend while seats change.
  const message={...data,v:id,w:p.vid,s:p.session}
  if(JSON.stringify(message).length<3900)send([p.seat],message)
  else if(data.k==='sdp')failed(p)
 }
 function hear(p,remote){
  if(!p.audio){
   p.audio=document.createElement('audio')
   p.audio.autoplay=true;p.audio.setAttribute('playsinline','')
   speakers.append(p.audio)
  }
  remote.enabled=p.directSpeech!==false
  p.audio.srcObject=new MediaStream([remote])
  p.audio.muted=!audible(p)
  listen(p)
 }
 function listen(p){
  p.audio.play().catch(e=>{if(e?.name==='NotAllowedError'&&p.audio?.srcObject)blocked=true})
 }

 // ---- Microphone and talking ----
 function getMic(){
  if(track?.readyState==='live')return Promise.resolve(track)
  if(micAsk)return micAsk
  if(!navigator.mediaDevices?.getUserMedia)return Promise.reject(Object.assign(Error('No microphone'),{name:'NotFoundError'}))
  micAsk=navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,latency:{ideal:.01}}})
   .then(s=>{
    if(closed){s.getTracks().forEach(t=>t.stop());throw Error('Closed')}
    stream=s;track=s.getAudioTracks()[0];track.enabled=false
    track.addEventListener('ended',()=>releaseMic(true))
    return track
   })
   .finally(()=>{micAsk=null})
  return micAsk
 }
 function releaseMic(force=false){
  clearTimeout(idle)
  if(talking&&!force)return
  if(talking){pressed=false;stopTalk()}
  stopCapture(false)
  for(const p of pairs.values())p.sender?.replaceTrack(null).catch(()=>{})
  source?.disconnect();processor?.disconnect();sink?.disconnect()
  source=processor=sink=null
  stream?.getTracks().forEach(t=>t.stop())
  stream=track=null
 }
 function press(){
  if(pressed||closed)return
  clearTimeout(idle);unlock();audioContext()
  if(!pairs.size){note('Your friends will hear you once they join voice chat.');return}
  pressed=true
  mic.setAttribute('aria-pressed','true');mic.classList.add('waiting')
  getMic().then(()=>{
   mic.classList.remove('waiting')
   if(pressed&&!talking)startTalk()
   else if(!pressed){mic.setAttribute('aria-pressed','false');note('Microphone ready. Tap the button to talk.')}
  }).catch(e=>{
   pressed=false;mic.classList.remove('waiting');mic.setAttribute('aria-pressed','false')
   if(closed)return
   note(e?.name==='NotAllowedError'||e?.name==='SecurityError'?'Microphone blocked. Allow it in your browser settings to talk.':
    e?.name==='NotFoundError'||e?.name==='OverconstrainedError'?'No microphone found on this device.':'Couldn’t start the microphone.',6000)
  })
 }
 function release(){
  if(!pressed)return
  pressed=false
  if(talking)stopTalk()
  else{mic.classList.remove('waiting');mic.setAttribute('aria-pressed','false')}
 }
 function startTalk(){
  talking=true;burst++;chunkNo=0;noteText=''
  track.enabled=true
  for(const p of pairs.values())p.sender?.replaceTrack(track).catch(()=>{})
  mic.setAttribute('aria-pressed','true')
  tell({k:'talk',on:1})
  startCapture()
  paintTip()
  pressTimer=setTimeout(()=>{
   if(!talking)return
   pressed=false;stopTalk()
   note('2 minutes max. Tap again to keep talking.')
  },TALK_MS)
 }
 function stopTalk(){
  talking=false;clearTimeout(pressTimer)
  if(track)track.enabled=false
  for(const p of pairs.values())p.sender?.replaceTrack(null).catch(()=>{})
  stopCapture(true)
  mic.setAttribute('aria-pressed','false')
  tell({k:'talk',on:0})
  paintTip()
  clearTimeout(idle);idle=setTimeout(()=>releaseMic(),IDLE_MS)
 }
 function tell(data){
  const seats=others().map(p=>p.seat)
  if(seats.length)send(seats,data)
 }

 // ---- Walkie-talkie backup ----
 function audioContext(){
  const Engine=window.AudioContext||window.webkitAudioContext
  if(!Engine||closed)return null
  try{
   if(!ctx||ctx.state==='closed')ctx=new Engine()
   // iPhone Safari reports "interrupted" after a call or an app switch.
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }catch{ctx=null}
  return ctx
 }
 const backupSeats=()=>others().filter(p=>p.state!=='direct').map(p=>p.seat)
 function startCapture(){
  if(!talking||capturing||!stream||!backupSeats().length)return
  if(backupSent>=BACKUP_MS){note('Backup voice is used up for this game. Friends on a direct link still hear you.',5000);return}
  const c=audioContext()
  if(!c)return
  try{
   if(!processor){
    source=c.createMediaStreamSource(stream)
    processor=c.createScriptProcessor(4096,1,1)
    sink=c.createGain();sink.gain.value=0
    source.connect(processor);processor.connect(sink);sink.connect(c.destination)
    processor.onaudioprocess=e=>{if(capturing)take(e.inputBuffer.getChannelData(0),c.sampleRate)}
   }
  }catch{return}
  capturing=true;pcm=[];windowEnd=c.sampleRate/RATE;count=0;sum=0;codec={index:0}
 }
 // Average each 1/8000 s window (a simple low-pass filter), then send 0.4 s at a time.
 function take(input,rate){
  const step=rate/RATE
  for(let i=0;i<input.length;i++){
   sum+=input[i];count++
   if(count>=windowEnd){pcm.push(sum/count);windowEnd+=step-count;sum=0;count=0}
  }
  while(capturing&&pcm.length>=CHUNK)ship(pcm.splice(0,CHUNK))
 }
 function ship(samples){
  const seats=backupSeats()
  if(!seats.length||!samples.length)return
  if(backupSent>=BACKUP_MS){
   stopCapture(false)
   note('Backup voice is used up for this game. Friends on a direct link still hear you.',5000)
   return
  }
  let energy=0
  for(const v of samples)energy+=v*v
  // Skip near-silence: it would only use the free Firebase quota.
  if(Math.sqrt(energy/samples.length)<.003)return
  backupSent+=samples.length*1000/RATE
  send(seats,{k:'a',b:burst,n:chunkNo++,d:toBase64(encodeAdpcm(samples,codec))})
 }
 function stopCapture(flush){
  if(!capturing)return
  if(flush&&pcm.length>=800)ship(pcm)
  capturing=false;pcm=[]
 }
 function play(p,msg){
  if(!audible(p)||typeof msg.d!=='string'||msg.d.length>3000)return
  const c=audioContext()
  if(!c)return
  if(c.state!=='running'){blocked=true;talk(p.seat,true,1500);return}
  let samples
  try{samples=decodeAdpcm(fromBase64(msg.d))}catch{return}
  const rate=c.sampleRate,length=Math.round(samples.length*rate/RATE)
  if(samples.length<2||!length)return
  const buffer=c.createBuffer(1,length,rate),out=buffer.getChannelData(0)
  for(let i=0;i<length;i++){
   const x=i*RATE/rate,j=Math.floor(x),a=samples[j]??0
   out[i]=a+((samples[j+1]??a)-a)*(x-j)
  }
  if(!p.gain||p.gain.context!==c){p.gain=c.createGain();p.gain.connect(c.destination)}
  const node=c.createBufferSource()
  node.buffer=buffer;node.connect(p.gain)
  const now=c.currentTime
  // A short buffer smooths out network jitter. Each time they start talking, it starts fresh.
  if(msg.b!==p.burst||p.playAt<now+.03){p.burst=msg.b;p.playAt=Math.max(p.playAt,now+.25)}
  node.start(p.playAt);p.playAt+=buffer.duration
  // While the friend's mic is on, their talk message keeps the glow on.
  if(!p.pressing)talk(p.seat,true,(p.playAt-now)*1000+400)
  else if(!speaking.has(p.seat))talk(p.seat,true)
 }

 // ---- Who is talking: a glow on their seat, the label, and quieter game sounds ----
 function talk(s,on,ms=TALK_MS+1500){
  clearTimeout(speaking.get(s))
  if(on)speaking.set(s,setTimeout(()=>talk(s,false),ms))
  else speaking.delete(s)
  if(on&&blocked&&!talking&&!noteText)note('Tap anywhere to hear your friends.',5000)
  glow()
 }
 function glow(){
  const now=live()
  for(const el of document.querySelectorAll('.gwp-talking'))if(!now.includes(+el.dataset.seat))el.classList.remove('gwp-talking')
  for(const s of now)for(const el of document.querySelectorAll(`main [data-seat="${s}"]`))el.classList.add('gwp-talking')
  const on=now.length>0
  if(on!==ducked){ducked=on;try{duck(on)}catch{}}
  paintTip()
 }

 // ---- Placing the controls, and the mute buttons ----
 function mount(){
  frame=null
  if(closed)return
  const slot=document.querySelector('#friends .voice, #climb .actions, #ludo .pad, .room-mic')
  if(!slot){bar.remove();return}
  if(bar.parentNode!==slot){
   slot.append(bar)
   if(slot.matches('#climb .actions'))slot.classList.add('gwp-has-voice')
  }
  glow()
 }
 const main=document.querySelector('main')
 if(main&&window.MutationObserver){
  // Games redraw their screens. Put the mic back whenever that happens.
  observer=new MutationObserver(records=>{
   if(!frame&&records.some(r=>!bar.contains(r.target)&&!r.target.closest?.('.gwp-mute')))frame=requestAnimationFrame(mount)
  })
  observer.observe(main,{childList:true,subtree:true})
 }
 const status=p=>p.state==='direct'?'Direct':p.state==='backup'?'Backup':'Connecting…'
 function muteButton(p){
  const b=document.createElement('button')
  b.type='button';b.className='gwp-mute';b.dataset.voice=p.vid
  b.onclick=()=>{p.muted=!p.muted;apply()}
  return b
 }
 function refresh(){
  for(const b of document.querySelectorAll('.gwp-mute[data-voice]')){
   const p=pairs.get(b.dataset.voice)
   if(!p){b.remove();continue}
   const look=p.muted||mutedAll?'off':'on'
   if(b.dataset.look!==look){b.dataset.look=look;b.innerHTML=svg(look)}
   b.setAttribute('aria-pressed',String(p.muted))
   b.setAttribute('aria-label',(p.muted?'Unmute ':'Mute ')+label(p.seat))
   b.title=p.muted?'Muted':status(p)
   b.disabled=mutedAll
  }
  for(const el of document.querySelectorAll('.gwp-voice-state[data-voice]')){
   const p=pairs.get(el.dataset.voice),text=p?status(p):'No voice'
   if(el.textContent!==text)el.textContent=text
  }
  for(const b of document.querySelectorAll('.gwp-mute-all')){
   b.setAttribute('aria-pressed',String(mutedAll))
   const text=mutedAll?'Unmute everyone':'Mute everyone'
   if(b.textContent!==text)b.textContent=text
  }
  offBadge.hidden=!mutedAll
 }
 function apply(){
  for(const p of pairs.values()){
   if(p.audio)p.audio.muted=!audible(p)
   if(!audible(p))p.playAt=0
  }
  refresh();glow()
 }
 // Lobby: a mute button beside each friend who has voice chat.
 function decorate(roster){
  ;[...roster.children].forEach((row,s)=>{
   row.dataset.seat=s
   // Seats move up when someone leaves, so a row may hold another friend's button.
   const p=bySeat(s),old=row.querySelector('.gwp-mute')
   if(old&&old.dataset.voice!==p?.vid)old.remove()
   if(p&&!row.querySelector('.gwp-mute'))row.append(muteButton(p))
  })
  refresh();glow()
 }
 // Room details: the same controls during a game, before the dialog's buttons.
 function settings(dialog){
  const box=document.createElement('div')
  box.className='gwp-voice-list'
  box.innerHTML='<h3>Voice chat</h3>'
  names.forEach((n,s)=>{
   if(s===seat)return
   const row=document.createElement('div'),name=document.createElement('bdi'),state=document.createElement('small')
   row.className='gwp-voice-row';name.textContent=n;state.className='gwp-voice-state'
   const p=bySeat(s)
   if(p)state.dataset.voice=p.vid;else state.textContent='No voice'
   row.append(name,state)
   if(p)row.append(muteButton(p))
   box.append(row)
  })
  const all=document.createElement('button')
  all.type='button';all.className='secondary gwp-mute-all'
  all.onclick=()=>{mutedAll=!mutedAll;apply()}
  const help=document.createElement('p')
  help.textContent='Tap 🎤 to start talking and tap it again to stop. It stops by itself after 2 minutes.'+(others().some(p=>p.state!=='direct')?
   ' Friends on Backup hear you after a short delay, for up to '+BACKUP_MS/60000+' minutes per game.':'')
  box.append(all,help)
  const first=dialog.querySelector(':scope>button')
  if(first)first.before(box);else dialog.append(box)
  refresh()
 }
 mount()

 return {
  id,
  // ids[seat] is each player's voice ID ('' for players without voice chat).
  roster(ids,mySeat,playerNames){
   if(closed||!Array.isArray(ids))return
   seat=mySeat;names=[...playerNames]
   const present=new Set()
   ids.forEach((vid,s)=>{
    if(!validVoiceId(vid)||s===seat||vid===id)return
    present.add(vid);pairFor(vid,s)
   })
   for(const p of others())if(!present.has(p.vid))drop(p)
   const roster=document.querySelector('#friends .roster')
   if(roster)decorate(roster)
   refresh();glow()
  },
  receive(from,msg){
   if(closed||!msg||typeof msg.k!=='string')return
   if(msg.k==='sdp'||msg.k==='ice'){
    if(!validVoiceId(msg.v)||msg.w!==id)return
    const p=pairs.get(msg.v)
    if(p){if(p.seat===from)signalled(p,msg)}
    else if(early.size<8){
     // A handshake can arrive just before the player list that introduces its sender.
     const list=early.get(msg.v)||[]
     if(list.length<40){list.push([from,msg]);early.set(msg.v,list)}
    }
    return
   }
   const p=bySeat(from)
   if(!p)return
   if(msg.k==='talk'){
    p.pressing=msg.on===1
    // Stop buffered direct audio as soon as the sender signals release.
    // The backup has its own queue, and the listener's mute stays independent.
    p.directSpeech=p.pressing
    for(const remote of p.audio?.srcObject?.getAudioTracks()||[])remote.enabled=p.pressing
    // Keep the glow on until any backup audio that's still queued has played.
    const queued=ctx&&p.playAt>ctx.currentTime?(p.playAt-ctx.currentTime)*1000+300:0
    if(p.pressing)talk(from,true)
    else if(queued)talk(from,true,queued)
    else talk(from,false)
   }
   if(msg.k==='a')play(p,msg)
  },
  newGame(){backupSent=0},
  decorate,settings,mount,
  close(){
   if(closed)return
   releaseMic(true)
   closed=true
   for(const p of others())drop(p)
   observer?.disconnect();cancelAnimationFrame(frame)
   document.removeEventListener('visibilitychange',hidden)
   for(const type of taps)document.removeEventListener(type,unlock,{capture:true})
   clearTimeout(noteTimer);clearTimeout(idle);clearTimeout(pressTimer)
   for(const el of document.querySelectorAll('.gwp-talking'))el.classList.remove('gwp-talking')
   document.querySelector('.gwp-has-voice')?.classList.remove('gwp-has-voice')
   bar.remove();speakers.remove()
   if(ducked)try{duck(false)}catch{}
   ctx?.close().catch(()=>{})
  }
 }
}
