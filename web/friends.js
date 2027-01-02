// Loaded only when a player chooses Play with friends.
import {preloadFirebase,loadFirebasePeer} from './firebase-peer.js'
// Voice chat is optional: rooms work the same if it can't load.
const voiceModule=import('./voice.js').catch(()=>null)
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const token=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>alphabet[v%32]).join('')
const clean=name=>typeof name==='string'?name.replace(/[<>\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,16):''
const validCode=code=>code.length===12&&[...code].every(c=>alphabet.includes(c))
const validVoiceId=id=>typeof id==='string'&&/^[A-Z2-9]{10}$/.test(id)
// A step with this value means the player ran out of time and the turn passes.
const PASS=-1
// A step with the value LEFT-seat means that friend left. Every board drops them at the same step.
const LEFT=-2

export function roomFailureReason(message){
 if(/offline/i.test(message))return 'offline'
 if(/room is full or the game has started/i.test(message))return 'room_unavailable'
 if(/10 seconds|join|create a room/i.test(message))return 'join_failed'
 if(/out of sync|invalid room/i.test(message))return 'protocol'
 if(/lost connection|could not connect/i.test(message))return 'connection_lost'
 return null
}
export function openRoom({page,slug,title,code,join,home,start,pawns,exit,duck,prepareAudio,onFailure,profileName,arrowRoom,circuits}){
 if(!['ludo','snakes-and-ladders','chess','arrow-escape','velocity-x'].includes(slug))throw Error('Unsupported game')
 const bikes=slug==='velocity-x'
 let circuit=0,ready=false,finalGrid
 const validCircuit=i=>Number.isInteger(i)&&i>=0&&i<circuits.length
 const chess=slug==='chess',limit=chess?2:4,joinLimit=10000,slowJoinLimit=25000
 const race=slug==='arrow-escape',streamRoom=chess||race
 const arrowLimit=arrowRoom?.limit
 const validLevel=(level,max)=>Number.isInteger(level)&&level>=1&&level<=max
 const sharedLimit=()=>Math.min(arrowLimit,...members.slice(1).map(m=>m.limit))
 let pickedLevel
 const pendingTaps=[]
 const earlyDrive=new Map()
 let gridReceiver
 let counts,pausedAt=0,startedAt=0
 let sawRoom=false,missingRoom=false
 preloadFirebase().catch(()=>{})
 let peer,link,host,roomID,attempt=0,name='',closed=false,playing=false,finished=false,waiting=false
 let prompt,seq,grant,queue,request,history=[],members=[],leaving=[],linkLost=false,heartbeat,deadline,retry,notice
 let confirmation,FirebasePeer,signalTimer,signalFailures=0,dialAttempts=0,voice,voiceLoading=false
 const key=token(24),again=new Set()
 // held: the room is waiting for a player to reconnect, so nobody can play.
 // onleave(seat) is set by the game. A friend left: drop them, then offer the turn again.
 // Driving inputs are transient. Only the host publishes race snapshots.
 function drive(value){
  if(!bikes||closed||!playing||finished||waiting)return
  const msg={t:'drive',round:net.round,value}
  if(host){
   if(value.end)finalGrid=msg
   for(const m of members)if(m.conn?.open)sendGrid(m.conn,msg)
  }else write(link,msg)
 }
 function sendGrid(conn,msg){
  // Every snapshot contains the whole grid. Keep only the most recent one
  // behind an outstanding write so a slow player can catch up after a fall.
  if(msg.value.end){conn.nextGrid=null;write(conn,msg);return}
  if(conn.sendingGrid){conn.nextGrid=msg;return}
  conn.sendingGrid=true
  Promise.resolve(write(conn,msg)).then(()=>{
   conn.sendingGrid=false
   const next=conn.nextGrid
   conn.nextGrid=null
   if(next&&conn.open&&!closed&&!finished&&!waiting&&next.round===net.round)sendGrid(conn,next)
  })
 }
 function receiveDrive(seat,value){
  if(gridReceiver)gridReceiver(seat,value)
  else earlyDrive.set(seat,value)
 }
 const net={drive,set onDrive(handler){
  gridReceiver=handler
  if(handler){for(const [seat,value] of earlyDrive)handler(seat,value);earlyDrive.clear()}
 },skipMissing(seats){if(host&&bikes&&playing&&!finished)seats.forEach(drop)},seat:0,names:[],round:0,PASS,turn,send,pass,held:()=>waiting||closed,info,again:rematch,onleave:null,
  listen,submit,pending:()=>!!request||!!pendingTaps.length,now:()=>Math.round((waiting?pausedAt:performance.now())-startedAt),finish(){
  finished=true;prompt=null;hideNotice()
  // With everyone else gone, there's nobody to play again with.
  if(host&&present()<2)close()
 }}
 const present=()=>members.filter(m=>!m.gone).length
 const leftSeat=value=>{const seat=LEFT-value;return Number.isInteger(seat)&&seat>0&&seat<net.names.length?seat:0}
 const one=s=>page.querySelector(s)
 const shareURL=()=>location.origin+location.pathname+'#'+slug+'/room/'+code
 const delay=(fn,ms)=>{clearTimeout(deadline);deadline=setTimeout(fn,ms)}
 const fail=message=>{
  if(closed)return
  // Never send room codes, names or raw transport errors to analytics.
  const reason=roomFailureReason(message)
  if(reason)try{onFailure?.(reason)}catch{}
  const showResult=finished&&!notice
  close()
  if(showResult)return
  if(playing)return popup(message,'All games',home)
  entry(message)
 }
 function close(){
  if(closed)return
  voice?.close();voice=null
  closed=true
  clearTimeout(deadline);clearInterval(heartbeat);clearTimeout(retry);clearTimeout(signalTimer)
  retry=signalTimer=null
  window.removeEventListener('online',wake)
  document.removeEventListener('visibilitychange',wake)
  window.removeEventListener('beforeunload',protectRoom)
  confirmation?.remove();confirmation=null
  hideNotice()
  if(host)broadcast({t:'end'})
  else write(link,{t:'leave'})
  const retiring=peer
  peer=null;link=null;members=[]
  // Let the final leave message reach the other players before closing the transport.
  if(retiring)setTimeout(()=>retiring.destroy(),150)
 }
 function hosting(){return host&&!closed&&members.length>0&&!finished}
 function protectRoom(event){
  if(hosting()){event.preventDefault();event.returnValue=true}
 }
 function confirmExit(action){
  if(!hosting())return false
  if(confirmation)return true
  const d=confirmation=document.createElement('dialog')
  d.className='friends-notice'
  d.setAttribute('aria-labelledby','leave-title');d.setAttribute('aria-describedby','leave-detail')
  d.innerHTML=`<h2 id="leave-title">Leave the room?</h2>
   <p id="leave-detail">You’re the host. Leaving will end ${playing?'the game':'this room'} for everyone. Your friends will need a new invitation to play again.</p>
   <button autofocus>Stay in Room</button><button class="end-room">Leave Room</button>`
  const stay=()=>{d.close();d.remove();confirmation=null}
  d.querySelector('button').onclick=stay
  d.oncancel=e=>{e.preventDefault();stay()}
  d.querySelector('.end-room').onclick=()=>{close();action()}
  document.querySelector('main').append(d);d.showModal()
  return true
 }
 function hideNotice(){
  notice?.remove()
  notice=null
 }
 function popup(text,label,action){
  hideNotice()
  notice=document.createElement('dialog')
  notice.className='friends-notice'
  const heading=document.createElement('h2')
  heading.textContent=text
  const button=document.createElement('button')
  button.textContent=label;button.onclick=action
  notice.append(heading,button)
  notice.oncancel=e=>{e.preventDefault();action()}
  document.querySelector('main').append(notice);notice.showModal()
  return notice
 }
 function info(){
  const d=popup('Playing with friends','Continue',hideNotice)
  const who=document.createElement('p')
  who.textContent='You’re '+net.names[net.seat]+(host?' · Host':'')+'. The game stays live.'
  d.firstChild.after(who)
  voice?.settings(d)
  const leave=document.createElement('button')
  leave.className='secondary';leave.textContent=host?'End game for everyone':'Leave game'
  leave.onclick=()=>{hideNotice();home()};d.append(leave)
 }
 if(bikes)page.classList.add('vx-room')
 function entry(error=''){
  page.innerHTML=`<section><div class="game"></div><div class="people" aria-hidden="true"><i></i><i></i><i></i></div>
   <h1>Play with friends</h1><p>${chess?'1 vs 1 · Random colors':'2–4 players'} · Separate devices · Voice chat</p>
   ${race?'<p>Two players share one board. Only your own colour blocks you. Clear your arrows first or outlast your rival’s three hearts. With 3–4 players, race on separate boards.</p>':''}
   ${bikes?'<p>Three laps · Equal performance · First across the line wins</p>':''}
   <form><label>Your name<input maxlength="16" placeholder="Enter your name" autocomplete="nickname" required></label>
   <div class="tabs"><button type="button" class="create">Create room</button><button type="button" class="join">Join room</button></div>
   <label class="code-field">Room code<input maxlength="16" autocapitalize="characters" spellcheck="false" placeholder="XXXX XXXX XXXX"></label>
   <button class="submit"></button></form>
   <p class="message" role="status"></p><button class="secondary return">Back to game</button></section>`
  one('.game').textContent=title
  if(pawns){
   const art=one('.people')
   art.className='pawns';art.innerHTML=pawns(4).join('')
  }
  const field=one('input'),target=one('.code-field input'),submit=one('.submit')
  field.value=name||(profileName!=='Player'?clean(profileName):'')
  target.value=code
  const select=create=>{
   host=create
   one('.create').setAttribute('aria-pressed',host)
   one('.join').setAttribute('aria-pressed',!host)
   one('.code-field').hidden=host
   target.required=!host
   submit.textContent=host?'Create private room':'Join room'
   one('.message').textContent=host?'Share the invite and keep this tab open.':'Use the code from your friend’s invite.'
  }
  select(host??!(code||join))
  if(error)one('.message').textContent=error
  one('.create').onclick=()=>select(true)
  one('.join').onclick=()=>select(false)
  one('.return').onclick=exit
  one('form').onsubmit=e=>{
   e.preventDefault()
   name=clean(field.value)
   if(!name){field.focus();one('.message').textContent='Enter a name.';return}
   code=host?token(12):target.value.replace(/[\s-]/g,'').toUpperCase()
   if(!validCode(code)){target.focus();one('.message').textContent='Check the 12 characters in the code.';return}
   if(!navigator.onLine){one('.message').textContent='Connect to the internet to play.';return}
   prepareAudio?.()
   closed=false
   one('form').hidden=true
   one('.message').textContent=host?'Creating your room…':'Connecting to your friend…'
   connect()
  }
 }
 function lobby(){
  page.innerHTML=`<section><div class="game"></div><h1>Private room</h1>
   <p>Room code</p><strong class="code"></strong>
   <div class="share"><button class="invite">Share invite</button><button class="secondary copy">Copy link</button></div>
   <div class="roster"></div><div class="voice"></div><p class="message" role="status"></p>
   <button class="begin">Start game</button><button class="secondary return">Leave room</button></section>`
  one('.game').textContent=title
  one('.code').textContent=code.match(/.{4}/g).join(' ')
  one('.return').onclick=()=>{if(!confirmExit(exit))exit()}
  one('.share').hidden=!host
  one('.begin').hidden=!host
  if(bikes){
   one('.begin').insertAdjacentHTML('beforebegin',host?
    '<label>Track<select class="vx-circuit"></select></label>':
    '<p class="vx-course"></p><button class="vx-ready">Ready to race</button>')
   if(host){
    const select=one('.vx-circuit')
    circuits.forEach((name,i)=>select.add(new Option(name,String(i))))
    select.value=String(circuit)
    select.onchange=()=>{
     circuit=Number(select.value)
     for(const member of members)member.ready=false
     update()
    }
   }else one('.vx-ready').onclick=()=>write(link,{t:'grid',circuit,ready:!ready})
  }
  if(chess&&host)one('.begin').insertAdjacentHTML('beforebegin','<label>Minutes per player <select><option>5</option><option selected>10</option><option>15</option></select></label>')
  if(race){
   one('.begin').insertAdjacentHTML('beforebegin',host
    ?'<label>Race level <select class="race-level"></select></label><p class="shared-level"></p>'
    :'<p class="shared-level"></p>')
   if(host)one('.race-level').onchange=e=>{
    pickedLevel=Number(e.target.value)
    syncLevel()
   }
  }
  one('.begin').onclick=()=>{
   if(!host||members.length<2||playing||confirmation||bikes&&!members.slice(1).every(m=>m.ready))return
   prepareAudio?.()
   begin()
  }
  const copy=async()=>{
   try{
    await navigator.clipboard.writeText(shareURL())
    one('.copy').textContent='Copied!'
   }catch{
    if(!page.isConnected)return
    const input=document.createElement('input')
    input.value=shareURL();input.readOnly=true
    one('.share').replaceWith(input);input.select()
   }
  }
  one('.copy').onclick=copy
  one('.invite').onclick=async()=>{
   if(!navigator.share)return copy()
   try{await navigator.share({title,text:'Join me for '+title+' on GameWePlay',url:shareURL()})}
   catch(e){if(e.name!=='AbortError')copy()}
  }
 }
 function list(names,seat,grid=[]){
  net.names=names;net.seat=seat
  one('.roster').setAttribute('aria-label','Connected players')
  const roster=one('.roster'),icons=pawns?.(Math.max(2,names.length))
  roster.replaceChildren()
  names.forEach((n,i)=>{
   const row=document.createElement('div'),badge=document.createElement('i'),label=document.createElement('bdi'),tag=document.createElement('small')
   badge.textContent=i+1
   if(race){badge.style.background=(names.length<=2?arrowRoom.duelColors:arrowRoom.colors)[i];badge.style.color='white'}
   label.textContent=n;tag.textContent=[i===0?'Host':'',i===seat?'You':''].filter(Boolean).join(' · ')
   if(bikes){
    badge.style.background=['#ff670d','#0099db','#db1854','#9871e9'][i];badge.style.color='white'
    if(i)tag.textContent+=(i===seat?' · ':'')+(grid[i]?'Ready':'Waiting')
   }
   row.append(badge,label,tag);roster.append(row)
   if(icons)badge.outerHTML=icons[i]
  })
  one('.begin').disabled=names.length<2||bikes&&grid.slice(1).some(v=>!v)
  if(bikes&&!host){
   ready=!!grid[seat]
   one('.vx-course').textContent=circuits[circuit]+' · 3 laps'
   one('.vx-ready').textContent=ready?'Ready ✓ · Cancel':'Ready to race'
  }
  if(voice)voice.decorate(roster)
  lobbyStatus()
 }
 function lobbyStatus(){
  if(closed||playing||!one('.roster'))return
  const count=net.names.length
  if(bikes&&host&&count>1&&peer?.open){
   one('.message').textContent=(1+members.slice(1).filter(m=>m.ready).length)+' of '+count+' riders ready'
   return
  }
  one('.message').textContent=!host?'Connected · Waiting for the host to start…':
   !peer?.open?'Reconnecting your room… Keep this tab open.':
   count===1?'Room ready · After sharing, return here so friends can join.':count+' of '+limit+' players ready'
 }
 function syncLevel(){
  const max=sharedLimit(),picker=one('.race-level')
  if(picker.options.length!==max){
   picker.replaceChildren(...Array.from({length:max},(_,i)=>new Option('Level '+(i+1),String(i+1))))
  }
  net.level=Math.min(pickedLevel??max,max)
  picker.value=String(net.level)
  one('.shared-level').textContent=max===1?'Everyone can play Level 1':'Levels 1–'+max+' unlocked by everyone'
  broadcast({t:'level',level:net.level})
 }
 function lobbyState(){
  return {names:members.map(m=>m.name),grid:members.map((m,i)=>!i||!!m.ready)}
 }
 function update(){
  const {names,grid}=lobbyState()
  list(names,0,grid)
  members.forEach((m,i)=>{if(i)write(m.conn,{t:'lobby',names,seat:i,...(bikes?{grid,circuit}:{})})})
  if(race&&!playing)syncLevel()
  shareVoice()
 }
 // Voice chat: each player has a voice ID. The host tells everyone whose ID is in which
 // seat, and passes voice messages between guests. Older versions ignore {t:'v'}.
 function startVoice(){
  if(voice||voiceLoading||closed)return
  voiceLoading=true
  voiceModule.then(module=>{
   voiceLoading=false
   if(!module||voice||closed)return
   try{voice=module.createVoice({send:sendVoice,duck})}catch{return}
   if(host){
    if(members[0])members[0].vid=voice.id
    shareVoice()
   }else introduceVoice()
  })
 }
 function sendVoice(seats,data){
  if(closed)return
  const message={...data,t:'v'}
  if(host){for(const s of seats)if(s>0)write(members[s]?.conn,message)}
  else if(link?.accepted){
   if(seats.length!==1||seats[0]!==0)message.to=seats
   write(link,message)
  }
 }
 function introduceVoice(){
  if(!voice||!link?.accepted||link.voiceID===voice.id)return
  link.voiceID=voice.id
  write(link,{t:'v',k:'hi',v:voice.id})
 }
 function shareVoice(){
  if(!host||!voice)return
  const ids=members.map(m=>m.vid||'')
  voice.roster(ids,0,members.map(m=>m.name))
  const roster=ids.join(',')
  for(const m of members){
   if(!m.conn?.open||m.conn.voiceRoster===roster)continue
   m.conn.voiceRoster=roster
   write(m.conn,{t:'v',k:'roster',ids})
  }
 }
 function voiceFromGuest(conn,msg){
  const from=members.findIndex(m=>m.conn===conn)
  if(from<1||typeof msg.k!=='string')return
  if(msg.k==='hi'){
   if(validVoiceId(msg.v)&&!members.some(m=>m.vid===msg.v)){members[from].vid=msg.v;shareVoice()}
   return
  }
  if(!voice)return
  const out={...msg,f:from}
  delete out.to
  for(const to of new Set(Array.isArray(msg.to)?msg.to.slice(0,limit):[0])){
   if(!Number.isInteger(to)||to===from||to<0||to>=members.length)continue
   if(to===0)voice.receive(from,out)
   else write(members[to].conn,out)
  }
 }
 function voiceFromHost(msg){
  if(!voice||typeof msg.k!=='string')return
  if(msg.k==='roster'){
   if(Array.isArray(msg.ids)&&msg.ids.length<=limit&&net.seat)voice.roster(msg.ids,net.seat,net.names)
   return
  }
  voice.receive(Number.isInteger(msg.f)?msg.f:0,msg)
 }
 // Only the host accepts moves. Engines offer the current seat and legal choices
 // when their animations finish. A null choices list means a request to roll.
 function begin(msg){
  if(bikes){
   if(!host&&!validCircuit(msg.circuit))return fail('Invalid track.')
   net.track=host?circuit:msg.circuit
   finalGrid=null;gridReceiver=null;earlyDrive.clear()
  }
  if(chess){
   net.white=host?(net.round?1-net.white:crypto.getRandomValues(new Uint8Array(1))[0]%2):msg.white
   net.minutes=host?Number(one('select').value):msg.minutes
   if(![0,1].includes(net.white)||![5,10,15].includes(net.minutes))return fail('Invalid room.')
  }
  if(race){
   // A rematch advances only as far as everyone still in the room has unlocked.
   if(!host&&!msg.independent)return fail('Ask the host to refresh GameWePlay and start a new room.')
   const max=host?sharedLimit():arrowLimit
   const level=host?(net.round?Math.min(net.level+1,max):net.level):msg.level
   if(!validLevel(level,max))return fail('Invalid room. Check the level and refresh GameWePlay.')
   net.level=level
   pendingTaps.length=0
  }
  const round=net.round+1
  const msgStart={t:'start',round,...(bikes?{circuit}:chess?{white:net.white,minutes:net.minutes}:race?{level:net.level,independent:true}:{})}
  const delivery=host&&bikes?members.slice(1).map(m=>write(m.conn,msgStart)):null
  if(host&&!bikes)broadcast(msgStart)
  counts=net.names.map(()=>0);startedAt=performance.now()
  net.round++;seq=0;grant=-1;queue=[];history=[];leaving=[];prompt=null;request=null
  playing=true;finished=false;waiting=false;again.clear();hideNotice()
  voice?.newGame()
  const launch=()=>{
   if(closed||net.round!==round)return
   start(net)
   voice?.mount()
  }
  // Deliver the grid invitation before building the host's WebGL scene.
  if(delivery)Promise.all(delivery).then(launch)
  else launch()
 }
 // Simultaneous inputs (race taps, resignations) need a per-player sequence.
 // The host orders them in the same replay log as turns, with its own clock.
 function listen(accept,receive){
  if(!streamRoom||closed||finished)return
  prompt={accept,receive}
  if(!host)flush()
  else if(leaving.length)leaveStep()
 }
 function submit(value){
  if(!prompt?.accept||closed||waiting||request||!prompt.accept(net.seat,value))return
  const msg={t:'action',round:net.round,id:counts[net.seat]+pendingTaps.length,value}
  if(host)commitAction(0,msg)
  else{
   // The ordered channel can carry several race moves before the first echo.
   // Keep each unconfirmed move for replay after a disconnect.
   if(race&&Number.isInteger(value))pendingTaps.push(msg)
   else request=msg
   write(link,msg)
  }
  return true
 }
 function commitAction(seat,{id,value}){
  if(waiting||!prompt?.accept||id!==counts[seat]||!prompt.accept(seat,value))return
  const step={t:'step',round:net.round,seq,seat,value,at:net.now()}
  history.push(step);broadcast(step)
  applyAction(step)
 }
 function applyAction({seat,value,at}){
  if(!Number.isInteger(seat)||seat<0||seat>=counts.length||!Number.isSafeInteger(at)||at<0||!prompt.accept(seat,value))
   return fail('The boards are out of sync.')
  seq++;counts[seat]++
  if(seat===net.seat){
   if(!host&&race&&Number.isInteger(value)){
    if(pendingTaps.shift()?.value!==value)return fail('The boards are out of sync.')
   }else request=null
  }
  if(!host)startedAt=performance.now()-at
  prompt.receive(seat,value,at)
 }
 function turn(seat,choices,apply,rollDie){
  if(closed||finished)return
  prompt={seat,choices,apply,rollDie}
  if(!host)return flush()
  // A friend who left is dropped before anyone plays on.
  if(leaving.length&&!waiting)return leaveStep()
  broadcast({t:'ready',round:net.round,seq})
 }
 function send(value=null){
  if(closed||!prompt||prompt.seat!==net.seat||request||waiting)return
  if(host)commit(0,value)
  else{request={t:'input',seq,round:net.round,value};flush()}
 }
 function commit(seat,value){
  if(!prompt||prompt.accept||prompt.seat!==seat||waiting)return
  if(prompt.choices===null){
   if(value!==null)return
   value=prompt.rollDie()
  }else if(!prompt.choices.includes(value))return
  const step={t:'step',round:net.round,seq,value}
  history.push(step);broadcast(step)
  apply(value)
 }
 // Only the host's clock ends a turn, so every board passes the same turn.
 // Returns false while the room can't take a step, so the game can try again.
 function pass(){
  if(!host||closed||finished||waiting||!prompt)return false
  const step={t:'step',round:net.round,seq,value:PASS}
  history.push(step);broadcast(step)
  apply(PASS)
  return true
 }
 // Drops the next friend who left, at the step the game is waiting on.
 function leaveStep(){
  if(!host||closed||finished||waiting||!prompt||!leaving.length)return
  const step={t:'step',round:net.round,seq,value:LEFT-leaving.shift()}
  history.push(step);broadcast(step)
  apply(step.value)
 }
 function apply(value){
  const action=prompt.apply,seat=leftSeat(value)
  if(prompt.accept&&seat){
   seq++
   if(seat===net.seat)return fail('The game went on without you.')
   net.onleave(seat)
   if(host&&leaving.length)leaveStep()
   return
  }
  prompt=null;request=null;seq++
  if(seat){
   if(seat===net.seat)return fail('The game went on without you.')
   // After the current step finishes, the game drops the player and offers the turn again.
   return setTimeout(()=>{
    if(closed||finished)return
    if(net.onleave)net.onleave(seat)
    else fail('A player left the room.')
   })
  }
  action(value)
 }
 function flush(){
  if(!prompt||closed||waiting)return
  if(prompt.accept){
   while(queue.length&&prompt&&!closed){
    const step=queue.shift()
    if(step.seat===undefined&&leftSeat(step.value))apply(step.value)
    else applyAction(step)
   }
   return
  }
  if(queue.length){
   const {value}=queue.shift()
   if(value!==PASS&&!leftSeat(value)&&(prompt.choices===null?!(Number.isInteger(value)&&value>=1&&value<=6):!prompt.choices.includes(value)))
    return fail('The boards are out of sync.')
   apply(value)
  }else if(request&&grant===seq){
   write(link,request)
   grant=-1
  }
 }
 function rematch(){
  if(closed||!finished)return exit()
  popup('Waiting for a rematch…','All games',home)
  if(host)vote(0)
  else write(link,{t:'again',round:net.round})
 }
 function vote(i){
  again.add(i)
  checkRematch()
 }
 // The rematch starts when everyone still in the room has asked for it.
 function checkRematch(){
  if(finished&&!waiting&&members.every((m,j)=>m.gone||again.has(j)))replay()
 }
 // A rematch is played by the friends still in the room.
 function replay(){
  if(members.some(m=>m.gone)){
   members=members.filter(m=>!m.gone)
   update()
  }
  begin()
 }
 function write(conn,data){
  if(conn?.open)try{return conn.send(data)}catch{/* The connection monitor handles retries. */}
 }
 function broadcast(data){for(const m of members)write(m.conn,data)}
 // own: this guest lost the room and gives up after a while. When a friend loses the
 // connection, the host waits for them and drops them if they don't come back.
 function disconnected(own){
  if(closed)return
  if(own){linkLost=true;delay(()=>fail('Lost connection to the room.'),75000)}
  if(waiting)return
  pausedAt=performance.now();waiting=true
  if(!finished)popup('Reconnecting players…','Leave game',home)
 }
 function resume(){
  clearTimeout(deadline)
  if(waiting){
   startedAt+=performance.now()-pausedAt
   waiting=false;hideNotice()
   if(!host)flush()
  }
 }
 const everyoneBack=()=>members.slice(1).every(m=>m.gone||m.conn?.open)
 // The game goes on without a friend who left: every board skips them from the same step.
 function drop(i){
  const m=members[i]
  if(!host||closed||!playing||!m||m.gone||i<1)return
  m.gone=true;m.vid='';clearTimeout(m.drop)
  const conn=m.conn;m.conn=null
  if(conn){conn.lost=true;conn.close()}
  again.delete(i);shareVoice()
  if(waiting&&everyoneBack()){resume();broadcast({t:'resume'})}
  if(bikes&&!finished)return net.onleave?.(i)
  if(!finished){leaving.push(i);return leaveStep()}
  if(present()<2)return fail('Everyone else left the room.')
  // The friends still here may all have asked for a rematch already.
  checkRematch()
 }
 // A friend who hasn't come back in time is dropped. While the host itself is
 // offline it can't tell who left, so it checks again later.
 function missing(i){
  const m=members[i]
  if(closed||!m||m.gone||m.conn?.open)return
  if(!peer?.open||!navigator.onLine){m.drop=setTimeout(()=>missing(i),15000);return}
  drop(i)
 }
 function lost(conn,reason){
  if(closed||conn.lost)return
  conn.lost=true
  if(host){
   const i=members.findIndex(m=>m.conn===conn)
   if(i<1)return
   if(!playing){members.splice(i,1);update();return}
   const m=members[i]
   m.conn=null;clearTimeout(m.drop)
   m.drop=setTimeout(()=>missing(i),75000)
   disconnected(false);broadcast({t:'pause'})
  }else if(link===conn){
   link=null
   if(playing)disconnected(true)
   else if(conn.accepted)joinDeadline()
   rejoin(reason)
  }
 }
 function admit(conn,msg){
  if(msg.t!=='join'||msg.slug!==slug||msg.code!==code||!clean(msg.name)||typeof msg.key!=='string'||!/^[A-Z2-9]{24}$/.test(msg.key))return conn.close()
  if(playing){
   const i=members.findIndex(m=>m.key===msg.key)
   if(i>0&&members[i].gone)return write(conn,{t:'reject',left:true})
   if(i<1||msg.round!==net.round||!Number.isInteger(msg.next)||msg.next<0||msg.next>seq)return write(conn,{t:'reject'})
   const old=members[i].conn
   members[i].conn=conn;clearTimeout(members[i].drop);old?.close()
   if(bikes&&finalGrid)write(conn,finalGrid)
   for(const step of history.slice(msg.next))write(conn,step)
   if(prompt)write(conn,{t:'ready',round:net.round,seq})
   if(everyoneBack()){
    resume();broadcast({t:'resume'})
    if(leaving.length)leaveStep()
    else if(prompt)broadcast({t:'ready',round:net.round,seq})
    checkRematch()
   }else write(conn,{t:'pause'})
   return
  }
  // A phone can reopen its channel before the host sees the old channel close.
  const previous=members.find(m=>m.key===msg.key)
  if(previous){
   const old=previous.conn
   previous.conn=conn;old.close()
  }else{
   if(members.length>=limit)return write(conn,{t:'reject'})
   if(race&&(!msg.independent||!validLevel(msg.limit,Number.MAX_SAFE_INTEGER)))return write(conn,{t:'reject',update:true})
   members.push({conn,name:clean(msg.name),key:msg.key,limit:msg.limit})
  }
  update()
 }
 function receiveHost(conn,msg){
  const seat=members.findIndex(m=>m.conn===conn)
  if(seat<1)return admit(conn,msg)
  // A retried request must only resend this seat's lobby, never add another player.
  if(!playing&&msg.t==='join'&&msg.key===members[seat].key){
   const {names,grid}=lobbyState()
   return write(conn,{t:'lobby',names,seat,...(bikes?{grid,circuit}:{})})
  }
  if(bikes&&!playing&&msg.t==='grid'&&msg.circuit===circuit&&typeof msg.ready==='boolean'){
   members[seat].ready=msg.ready;return update()
  }
  if(msg.t==='leave'){
   if(playing)return drop(seat)
   lost(conn);conn.close();return
  }
  if(!playing||msg.round!==net.round)return
  if(bikes&&msg.t==='drive'&&!finished&&!waiting)return receiveDrive(seat,msg.value)
  if(bikes&&msg.t!=='again')return
  if(msg.t==='action')commitAction(seat,msg)
  if(msg.t==='input'&&msg.seq===seq)commit(seat,msg.value)
  if(msg.t==='again')vote(seat)
 }
 function receiveGuest(msg){
  // Any message from the host shows this guest's link works again.
  if(linkLost){linkLost=false;clearTimeout(deadline)}
  if(msg.t==='reject'&&msg.update)return fail('Refresh GameWePlay and rejoin the room.')
  if(msg.t==='reject')return fail(msg.left?'The game went on without you.':'This room is full or the game has started.')
  if(msg.t==='end')return fail('The host closed the room.')
  if(msg.t==='lobby'&&(!playing||finished)){
   const a=msg.names
   if(!Array.isArray(a)||a.length<2||a.length>limit||!a.every(n=>clean(n)&&clean(n)===n)||
      !Number.isInteger(msg.seat)||msg.seat<1||msg.seat>=a.length)return fail('Invalid room.')
   clearTimeout(deadline);clearTimeout(link.retryJoin);dialAttempts=0;link.accepted=true
   if(!net.seat)lobby()
   if(bikes){
    if(!validCircuit(msg.circuit)||!Array.isArray(msg.grid)||msg.grid.length!==a.length)return fail('Invalid grid.')
    circuit=msg.circuit
   }
   list(a,msg.seat,msg.grid)
   if(voice)introduceVoice()
   else startVoice()
  }
  if(race&&msg.t==='level'&&!playing&&net.seat&&validLevel(msg.level,arrowLimit)){
   one('.shared-level').textContent='Race · Level '+msg.level
  }
  if(msg.t==='start'&&net.seat&&(!playing||finished)&&msg.round===net.round+1)return begin(msg)
  if(!playing)return
  if(msg.t==='pause')return disconnected()
  if(msg.t==='resume'){
   link.accepted=true;dialAttempts=0;resume()
   if(request?.t==='action')write(link,request)
   if(!finished)for(const tap of pendingTaps)write(link,tap)
   return
  }
  if(msg.round!==net.round)return
  if(bikes){
   if(msg.t==='drive'&&!finished)receiveDrive(0,msg.value)
   return
  }
  if(msg.t==='ready'&&Number.isInteger(msg.seq)){grant=msg.seq;flush()}
  if(msg.t==='step'&&msg.seq===seq+queue.length){
   if(queue.length>=128)return fail('The boards are out of sync.')
   queue.push(msg);flush()
  }
 }
 function track(conn){
  conn.seen=Date.now()
  // Keep the guest's request queued while the host is in the share sheet.
  // The overall join deadline covers it. Limit unclaimed host channels separately.
  const auth=(host||playing)&&setTimeout(()=>{
   if(host&&!members.some(m=>m.conn===conn))conn.close()
   else if(!host&&link===conn&&!conn.accepted){lost(conn);conn.close()}
  },playing?13000:joinLimit)
  conn.on('data',msg=>{
   if(closed||conn.lost||!msg||typeof msg.t!=='string'||(!host&&conn!==link))return
   conn.seen=Date.now()
   if(msg.t==='ping')return
   if(msg.t==='v')return host?voiceFromGuest(conn,msg):voiceFromHost(msg)
   if(host)receiveHost(conn,msg)
   else receiveGuest(msg)
  })
  const ended=e=>{clearTimeout(auth);clearTimeout(conn.retryJoin);lost(conn,e?.code)}
  conn.on('close',ended)
  conn.on('error',ended)
 }
 function dial(){
  if(closed||host||link||!peer?.open)return
  clearTimeout(retry);retry=null
  dialAttempts++
  let conn
  try{conn=peer.connect(roomID)}catch{}
  if(!conn)return rejoin()
  link=conn;track(conn)
  conn.on('open',()=>{
   if(closed||link!==conn)return conn.close()
   sawRoom=true;missingRoom=false
   if(!playing)one('.message').textContent='Room found. Waiting for the host to respond…'
   const join={t:'join',code,slug,key,name,limit:arrowLimit,independent:race,round:net.round,next:playing?seq+queue.length:0}
   write(conn,join)
   // Retry once on the same channel, keeping its place in the host's queue.
   if(!playing)conn.retryJoin=setTimeout(()=>{
    if(!closed&&link===conn&&!conn.accepted&&!playing)write(conn,join)
   },3500)
  })
 }
 function joinDeadline(){
  delay(()=>{
   if(!navigator.onLine)return fail('You’re offline. Reconnect and try again.')
   if(missingRoom&&!sawRoom)return fail('Couldn’t join in 10 seconds. Check the code and make sure the host has the room open, then try again.')
   one('.message').textContent=sawRoom?'Still waiting. Ask the host to return to the game. We’ll keep trying for 15 seconds.':
    'The connection is slow. We’ll keep trying for 15 seconds.'
   delay(()=>fail(!navigator.onLine?'You’re offline. Reconnect and try again.':sawRoom?
    'The host didn’t respond. Ask them to open the room, then tap Join room.':
    'Couldn’t reach the room service. Check your connection and tap Join room.'),slowJoinLimit-joinLimit)
  },joinLimit)
 }
 function rejoin(reason){
  if(closed||host||retry)return
  missingRoom=reason==='room-unavailable'
  if(!playing)one('.message').textContent=missingRoom?
   'Waiting for the host… Ask them to keep the room open.':'Connection interrupted. Trying to join again…'
  const backoff=!playing?Math.min(1100,300*Math.max(1,dialAttempts)):Math.min(5000,1000*Math.max(1,dialAttempts))
  retry=setTimeout(()=>{retry=null;dial()},backoff)
 }
 function wake(){
  if(closed||document.hidden)return
  // Mobile browsers suspend timers while a player switches to a sharing app.
  for(const conn of (host?members.slice(1).map(m=>m.conn):[link])){
   if(conn?.open){conn.seen=Date.now();write(conn,{t:'ping'})}
  }
  if(!peer?.open)recoverSignal()
  else if(!host&&!link)dial()
 }
 // Keep the same room ID and invite when Firebase reconnects.
 function recoverSignal(){
  if(closed||signalTimer)return
  if(!playing&&!(link?.accepted)){
   one('.message').textContent=host&&members.length?'Reconnecting your room… Your code stays the same.':'Reconnecting to the room service…'
  }
  signalTimer=setTimeout(()=>{
   signalTimer=null
   if(closed||peer?.open)return
   if(!navigator.onLine)return recoverSignal()
   if(!peer||peer.destroyed)return openPeer()
   if(peer.disconnected){
    try{peer.reconnect()}catch{return recoverSignal()}
   }
   watchSignal(peer)
  },Math.min(6000,1000*++signalFailures))
 }
 function watchSignal(client){
  clearTimeout(signalTimer)
  signalTimer=setTimeout(()=>{
   signalTimer=null
   if(closed||peer!==client||client.open)return
   if(!client.destroyed&&!client.disconnected){
    if(members.length||link?.open)client.disconnect()
    else client.destroy()
   }
   recoverSignal()
  },10000)
 }
 function openPeer(){
  let client
  // Generate guest IDs locally so joining needs no extra ID lookup.
  try{client=peer=new FirebasePeer(host?roomID:'gwp-guest-'+token(24))}
  catch{return recoverSignal()}
  watchSignal(client)
  client.on('connection',conn=>{
   if(peer!==client||!host)return conn.close()
   track(conn)
  })
  client.on('open',()=>{
   if(peer!==client||closed)return
   clearTimeout(signalTimer);signalTimer=null;signalFailures=0
   if(host){
    if(!members.length){
     clearTimeout(deadline);members=[{name,vid:voice?.id}];lobby();update();startVoice()
     window.addEventListener('beforeunload',protectRoom)
    }else lobbyStatus()
   }else if(!link)dial()
  })
  const retrySignal=()=>{
   if(closed||peer!==client)return
   clearTimeout(signalTimer);signalTimer=null;recoverSignal()
  }
  client.on('disconnected',retrySignal)
  client.on('close',retrySignal)
  client.on('error',()=>{if(!client.open)retrySignal()})
 }
 async function connect(){
  const generation=++attempt
  net.seat=0;signalFailures=dialAttempts=0;sawRoom=missingRoom=false
  if(host)delay(()=>fail('Couldn’t create a room. Check your network and try again.'),joinLimit)
  else joinDeadline()
  try{
   const [digest,library]=await Promise.all([
    crypto.subtle.digest('SHA-256',new TextEncoder().encode(slug+'-'+code)),
    loadFirebasePeer()
   ])
   if(closed||generation!==attempt)return
   FirebasePeer=library
   roomID='gwp1-'+Array.from(new Uint8Array(digest).slice(0,16),v=>v.toString(16).padStart(2,'0')).join('')
   window.addEventListener('online',wake)
   document.addEventListener('visibilitychange',wake)
   openPeer()
   let lastHeartbeat=Date.now()
   heartbeat=setInterval(()=>{
    const now=Date.now(),gap=now-lastHeartbeat
    lastHeartbeat=now
    const links=host?members.slice(1).map(m=>m.conn):[link]
    for(const conn of links)if(conn?.open){
     // A backgrounded or blocked local event loop could not process
     // incoming heartbeats. Give the link a chance to answer a fresh ping.
     if(document.hidden||gap>10000)conn.seen=Math.max(conn.seen,now-Math.min(gap,5000))
     if(document.hidden)continue
     if(now-conn.seen>45000){lost(conn);conn.close()}
     else write(conn,{t:'ping'})
    }
   },5000)
  }catch{if(generation===attempt)fail('Could not connect. Check your network and try again.')}
 }
 entry()
 return {close,slug,confirmExit}
}
