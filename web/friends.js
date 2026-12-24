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
// How long the room waits for a friend who lost the connection.
const REJOIN_MS=75000
// A friend whose page went quiet, for example behind a share sheet, shows as away.
const AWAY_MS=12000
// This tab's seat, so a reloaded page can take it back. The page reads it before opening a room.
const SEAT='gwp.room'
const listed=names=>names.length<2?names.join(''):names.slice(0,-1).join(', ')+' and '+names.at(-1)

export function roomFailureReason(message){
 if(/offline/i.test(message))return 'offline'
 if(/room is full|game has (already )?started/i.test(message))return 'room_unavailable'
 if(/10 seconds|join|create a room/i.test(message))return 'join_failed'
 if(/out of sync|invalid room/i.test(message))return 'protocol'
 if(/lost connection|could not connect/i.test(message))return 'connection_lost'
 return null
}
export function openRoom({page,slug,title,code,home,start,pawns,exit,duck,prepareAudio,onFailure,profileName,icon}){
 if(slug!=='ludo'&&slug!=='snakes-and-ladders')throw Error('Unsupported game')
 const limit=4,joinLimit=10000,slowJoinLimit=25000
 let sawRoom=false,missingRoom=false
 preloadFirebase().catch(()=>{})
 let peer,link,host,roomID,attempt=0,name='',closed=false,playing=false,finished=false,waiting=false
 let prompt,seq,grant,queue,request,history=[],members=[],leaving=[],linkLost=false,heartbeat,deadline,retry,notice
 let confirmation,FirebasePeer,signalTimer,signalFailures=0,dialAttempts=0,voice,voiceLoading=false,countdown
 // status: who is ready and who is away, by seat. caughtUp: a rejoined page replays the match up to this step.
 let status={ready:[],away:[]},iAmReady=false,caughtUp=0,started=0
 const again=new Set(),seatKept=keptSeat(),key=seatKept?.key||token(24)
 // held: the room is waiting for a player to reconnect, so nobody can play.
 // onleave(seat) is set by the game. A friend left: drop them, then offer the turn again.
 // replaying: this page is catching up after a reload, so the game skips its animations and sounds.
 const net={seat:0,names:[],round:0,PASS,turn,send,pass,held:()=>waiting,replaying:()=>(seq||0)<caughtUp,played:()=>Date.now()-started,info,again:rematch,onleave:null,finish(){
  finished=true;prompt=null;caughtUp=0;keepSeat(false);hideNotice()
  // With everyone else gone, there's nobody to play again with.
  if(host&&present()<2)close()
 }}
 const present=()=>members.filter(m=>!m.gone).length
 const leftSeat=value=>{const seat=LEFT-value;return Number.isInteger(seat)&&seat>0&&seat<net.names.length?seat:0}
 const one=s=>page.querySelector(s)
 const shareURL=()=>location.origin+location.pathname+'#'+slug+'/room/'+code
 function keptSeat(){
  try{
   const seat=JSON.parse(sessionStorage.getItem(SEAT))
   return seat&&seat.slug===slug&&seat.code===code&&/^[A-Z2-9]{24}$/.test(seat.key)&&clean(seat.name)===seat.name&&seat.name?seat:null
  }catch{return null}
 }
 function keepSeat(on){
  try{
   if(on)sessionStorage.setItem(SEAT,JSON.stringify({slug,code,key,name,at:Date.now()}))
   else sessionStorage.removeItem(SEAT)
  }catch{/* Without storage, a reload asks for the name again. */}
 }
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
  closed=true;keepSeat(false)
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
 const hosting=()=>host&&!closed&&members.length>0&&!finished
 // Leaving ends the room for everyone, or gives up this friend's seat in a running game.
 const leavingMatters=()=>hosting()||!host&&!closed&&playing&&!finished
 function protectRoom(event){
  if(hosting()){event.preventDefault();event.returnValue=true}
 }
 function confirmExit(action){
  if(!leavingMatters())return false
  if(confirmation)return true
  const d=confirmation=document.createElement('dialog')
  d.className='friends-notice'
  d.setAttribute('aria-labelledby','leave-title');d.setAttribute('aria-describedby','leave-detail')
  d.innerHTML=host?`<h2 id="leave-title">Leave the room?</h2>
   <p id="leave-detail">You’re the host. Leaving will end ${playing?'the game':'this room'} for everyone. Your friends will need a new invitation to play again.</p>
   <button class="gwp-btn primary" autofocus>Stay in Room</button><button class="gwp-btn end-room">Leave Room</button>`:
   `<h2 id="leave-title">Leave the game?</h2><p id="leave-detail">Your friends will play on without you, and you can’t rejoin this game.</p>
   <button class="gwp-btn primary" autofocus>Keep playing</button><button class="gwp-btn end-room">Leave game</button>`
  const stay=()=>{d.close();d.remove();confirmation=null}
  d.querySelector('button').onclick=stay
  d.oncancel=e=>{e.preventDefault();stay()}
  d.querySelector('.end-room').onclick=()=>{close();action()}
  document.querySelector('main').append(d);d.showModal()
  return true
 }
 // The player has already chosen to leave, so a guest isn't asked again.
 const quit=()=>{if(!host)close();home()}
 function hideNotice(){
  clearInterval(countdown)
  notice?.remove()
  notice=null
 }
 function popup(text,label,action,detail=''){
  hideNotice()
  notice=document.createElement('dialog')
  notice.className='friends-notice'
  const heading=document.createElement('h2'),more=document.createElement('p')
  heading.textContent=text;heading.id='notice-title';notice.setAttribute('aria-labelledby',heading.id)
  more.textContent=detail;more.className='detail'
  const button=document.createElement('button')
  button.className='gwp-btn primary'
  button.textContent=label;button.onclick=action
  notice.append(heading,more,button)
  notice.oncancel=e=>{e.preventDefault();action()}
  document.querySelector('main').append(notice);notice.showModal()
  return notice
 }
 function info(){
  const d=popup('Playing with friends','Continue',hideNotice,'You’re '+net.names[net.seat]+(host?' · Host':'')+'. The game stays live.')
  voice?.settings(d)
  const leave=document.createElement('button')
  leave.className='gwp-btn end-room';leave.textContent=host?'End game for everyone':'Leave game'
  leave.onclick=()=>{hideNotice();quit()};d.append(leave)
 }
 const screen=(heading,body)=>{
  page.innerHTML=`<div class="gwp-shell"><header class="gwp-head"><span class="gwp-back-slot" aria-hidden="true"></span><h1>${heading}</h1><span class="game"></span></header>${body}</div>`
  one('.game').textContent=title
 }
 function say(text,tone=''){
  const line=one('.message')
  if(!line)return
  line.dataset.tone=tone
  if(line.textContent!==text)line.textContent=text
 }
 function entry(error=''){
  screen('Play with friends',`<section><div class="people" aria-hidden="true"><i></i><i></i><i></i></div>
   <p>2–4 players · Separate devices · Voice chat</p>
   <form><div class="gwp-seg"><button type="button" class="create">Create room</button><button type="button" class="join">Join room</button></div>
   <label>Your name<input maxlength="16" placeholder="Enter your name" autocomplete="nickname" required></label>
   <label class="code-field">Room code<input autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="XXXX XXXX XXXX"></label>
   <button class="submit gwp-btn primary"></button></form>
   <p class="message" role="status"></p><button class="gwp-btn return">Back to game</button></section>`)
  if(pawns){
   const art=one('.people')
   art.className='pawns';art.innerHTML=pawns(4).join('')
  }
  const field=one('input'),target=one('.code-field input'),submit=one('.submit')
  const spaced=text=>(text.match(/.{1,4}/g)||[]).join(' ')
  field.value=name||(profileName!=='Player'?clean(profileName):'')
  target.value=spaced(code)
  // A pasted invite link works too.
  target.oninput=()=>{
   const text=target.value,plain=(/room\/([A-Z2-9]{12})/i.exec(text)?.[1]||text).replace(/[\s-]/g,'').toUpperCase().slice(0,12)
   if(target.selectionStart===text.length)target.value=spaced(plain)
  }
  const select=create=>{
   host=create
   one('.create').setAttribute('aria-pressed',host)
   one('.join').setAttribute('aria-pressed',!host)
   one('.code-field').hidden=host
   target.required=!host
   submit.textContent=host?'Create private room':'Join room'
   say(host?'Share the invite and keep this tab open.':'Use the code from your friend’s invite.')
  }
  select(host??!code)
  if(error)say(error,'bad')
  one('.create').onclick=()=>select(true)
  one('.join').onclick=()=>select(false)
  one('.return').onclick=exit
  one('form').onsubmit=e=>{
   e.preventDefault()
   name=clean(field.value)
   if(!name){field.focus();return say('Enter a name.','bad')}
   code=host?token(12):target.value.replace(/[\s-]/g,'').toUpperCase()
   if(!validCode(code)){target.focus();return say('Check the 12 characters in the code.','bad')}
   if(!navigator.onLine)return say('Connect to the internet to play.','bad')
   prepareAudio?.()
   enter(host?'Creating your room…':'Connecting to your friend…')
  }
 }
 function enter(text){
  closed=false
  one('form').hidden=true
  page.dataset.busy=''
  say(text)
  connect()
 }
 async function copyText(text,done){
  try{await navigator.clipboard.writeText(text);done()}
  catch{
   // Without clipboard access, select the code so it can be copied by hand.
   if(!page.isConnected)return
   getSelection().selectAllChildren(one('.code span'))
   one('.hint').textContent='Press and hold the code to copy it'
  }
 }
 function lobby(){
  delete page.dataset.busy
  screen('Private room',`<div class="sides"><section class="invite-card"><h2>Room code</h2>
   <button class="code" aria-label="Copy the room code"><span></span>${icon('copy')}</button><p class="hint" role="status">Tap the code to copy it</p>
   <div class="share"><button class="gwp-btn invite">${icon('share')}Share invite</button><button class="gwp-btn copy">${icon('copy')}<span>Copy link</span></button></div></section>
   <section><h2>Players <small class="count"></small></h2><div class="roster"></div><div class="voice"></div>
   <p class="message" role="status"></p>
   <button class="gwp-btn primary begin">${icon('play')}Start game</button><button class="gwp-btn primary ready" aria-pressed="false"></button>
   <button class="gwp-btn return">Leave room</button></section></div>`)
  one('.code span').textContent=code.match(/.{4}/g).join(' ')
  one('.return').onclick=()=>{if(!confirmExit(exit))exit()}
  one('.begin').hidden=!host
  one('.begin').onclick=()=>{
   if(!host||members.length<2||playing||confirmation)return
   prepareAudio?.()
   begin()
  }
  one('.ready').onclick=()=>{
   prepareAudio?.()
   iAmReady=!iAmReady
   write(link,{t:'set',ready:iAmReady});showRoster()
  }
  one('.code').onclick=()=>copyText(code,()=>{one('.hint').textContent='Code copied'})
  const copy=()=>copyText(shareURL(),()=>{one('.copy span').textContent='Copied!'})
  one('.copy').onclick=copy
  one('.invite').onclick=async()=>{
   if(!navigator.share)return copy()
   try{await navigator.share({title,text:'Join me for '+title+' on GameWePlay',url:shareURL()})}
   catch(e){if(e.name!=='AbortError')copy()}
  }
 }
 function list(names,seat,seats={}){
  net.names=names;net.seat=seat;status=seats
  showRoster()
 }
 const quiet=conn=>!conn?.open||Date.now()-conn.seen>AWAY_MS
 // Rows stay in place while only their status changes, so nothing flickers or loses focus.
 function showRoster(){
  const roster=one('.roster'),{names,seat}=net,icons=pawns?.(Math.max(2,names.length))
  if(!roster)return
  roster.setAttribute('aria-label','Connected players')
  while(roster.children.length>names.length)roster.lastChild.remove()
  names.forEach((n,i)=>{
   let row=roster.children[i]
   if(!row){
    row=document.createElement('div')
    row.innerHTML=(icons?.[i]||`<i>${i+1}</i>`)+'<bdi></bdi><small></small><em></em>'
    roster.append(row)
   }else if(icons&&row.icon!==icons[i])row.firstChild.outerHTML=icons[i]
   row.icon=icons?.[i]
   const away=i===seat?false:!host&&i===0?quiet(link):!!status.away?.[i]
   const ready=i===seat&&!host?iAmReady:!!status.ready?.[i]
   row.dataset.state=away?'away':i===0||ready?'ready':'waiting'
   row.querySelector('bdi').textContent=n
   row.querySelector('small').textContent=[i===0?'Host':'',i===seat?'You':''].filter(Boolean).join(' · ')
   // An older page can't say it is ready, so it only shows as connected.
   row.querySelector('em').textContent=away?'Away':i===0?'':ready?'Ready':status.ready?'Not ready':'Connected'
  })
  one('.count').textContent=names.length+' of '+limit
  one('.share').hidden=names.length>=limit
  one('.begin').disabled=names.length<2
  const button=one('.ready')
  button.hidden=host||!status.ready
  button.setAttribute('aria-pressed',iAmReady)
  button.innerHTML=iAmReady?icon('check')+'Ready':'I’m ready'
  voice?.decorate(roster)
  lobbyStatus()
 }
 function lobbyStatus(){
  if(closed||playing||!one('.roster'))return
  const {names}=net
  if(!host){
   return say(quiet(link)?'The host is away. The room stays open, so wait here.':
    iAmReady||!status.ready?'Connected · Waiting for the host to start…':'Connected · Tap “I’m ready” to tell the host.',quiet(link)?'':'good')
  }
  if(!peer?.open)return say('Reconnecting your room… Keep this tab open.','bad')
  if(names.length===1)return say('Room ready · After sharing, return here so friends can join.')
  const late=names.filter((_,i)=>i&&!status.ready?.[i])
  say(late.length?listed(late)+(late.length>1?' aren’t':' isn’t')+' ready yet. You can wait or start now.':'Everyone is ready!',late.length?'':'good')
 }
 const lobbyFor=seat=>({t:'lobby',names:members.map(m=>m.name),seat,ready:members.map((m,i)=>!i||!!m.ready),away:members.map((m,i)=>i>0&&quiet(m.conn))})
 function update(){
  const now=lobbyFor(0)
  list(now.names,0,now)
  members.forEach((m,i)=>{if(i)write(m.conn,{...now,seat:i})})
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
   }else if(link?.accepted)write(link,{t:'v',k:'hi',v:voice.id})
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
 function shareVoice(){
  if(!host||!voice)return
  const ids=members.map(m=>m.vid||'')
  voice.roster(ids,0,members.map(m=>m.name))
  members.forEach((m,i)=>{if(i)write(m.conn,{t:'v',k:'roster',ids})})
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
 // A rejoined page starts the same game and replays the steps it missed, up to caughtUp.
 function begin(missed=0,ms=0){
  if(host)broadcast({t:'start',round:net.round+1})
  net.round++;seq=0;grant=-1;queue=[];history=[];leaving=[];prompt=null;request=null
  playing=true;finished=false;waiting=false;again.clear();hideNotice()
  caughtUp=missed;started=Date.now()-ms
  voice?.newGame()
  start(net)
  voice?.mount()
  if(missed)popup('Catching up…','Leave game',quit,'Bringing your board up to date.')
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
  if(!prompt||prompt.seat!==seat||waiting)return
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
  prompt=null;request=null;seq++
  if(caughtUp&&seq>=caughtUp){caughtUp=0;if(!waiting)hideNotice()}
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
  if(!prompt||closed||waiting&&!net.replaying())return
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
  popup('Waiting for a rematch…','All games',home,'Your friends can tap Play again too.').dataset.rematch=''
  if(host)vote(0)
  else write(link,{t:'again',round:net.round})
 }
 function vote(i){
  again.add(i)
  const late=members.map((m,j)=>m.gone||again.has(j)?-1:j).filter(j=>j>=0)
  broadcast({t:'votes',late});showVotes(late)
  checkRematch()
 }
 function showVotes(late){
  if(notice?.dataset.rematch===undefined||!late.length)return
  notice.querySelector('.detail').textContent='Waiting for '+listed(late.map(i=>net.names[i]))+' to tap Play again.'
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
  if(conn?.open)try{conn.send(data)}catch{/* The connection monitor handles retries. */}
 }
 function broadcast(data){for(const m of members)write(m.conn,data)}
 // own: this guest lost the room and gives up after a while. When a friend loses the
 // connection, the host waits for them and drops them if they don't come back.
 function disconnected(own,seats=[],ms=REJOIN_MS){
  if(closed)return
  if(own){
   if(linkLost)return
   linkLost=true;delay(()=>fail('Lost connection to the room.'),REJOIN_MS)
  }
  waiting=true
  if(finished)return
  const until=Date.now()+ms,who=seats.map(i=>net.names[i]).filter(Boolean)
  popup(own?'You lost the connection':'Reconnecting players…','Leave game',quit)
  const tick=()=>{
   const left=Math.max(0,Math.ceil((until-Date.now())/1000))+' s'
   notice.querySelector('.detail').textContent=own?'Trying to rejoin. Your seat is kept for '+left+'.':
    who.length?listed(who)+(who.length>1?' have ':' has ')+left+' to come back. Then the game goes on without them.':'The game goes on soon.'
  }
  tick();countdown=setInterval(tick,1000)
 }
 const missingNow=()=>members.map((m,i)=>i&&!m.gone&&!m.conn?.open?i:0).filter(Boolean)
 // Tells everyone who the room is waiting for, and for how long at most.
 function hold(){
  const seats=missingNow(),ms=Math.max(0,...seats.map(i=>REJOIN_MS-(Date.now()-members[i].lostAt)))
  disconnected(false,seats,ms);broadcast({t:'pause',seats,ms})
 }
 function resume(){
  clearTimeout(deadline)
  if(waiting){
   waiting=false;hideNotice()
   if(!host)flush()
  }
 }
 const everyoneBack=()=>!missingNow().length
 // The game goes on without a friend who left: every board skips them from the same step.
 function drop(i){
  const m=members[i]
  if(!host||closed||!playing||!m||m.gone||i<1)return
  m.gone=true;m.vid='';clearTimeout(m.drop)
  const conn=m.conn;m.conn=null
  if(conn){conn.lost=true;conn.close()}
  again.delete(i);shareVoice()
  if(waiting&&everyoneBack()){resume();broadcast({t:'resume'})}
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
   m.conn=null;m.lostAt=Date.now();clearTimeout(m.drop)
   m.drop=setTimeout(()=>missing(i),REJOIN_MS)
   hold()
  }else if(link===conn){
   link=null
   if(playing)disconnected(true)
   else if(conn.accepted)joinDeadline()
   rejoin(reason)
  }
 }
 // If the old page is still open, it is a copy of this tab. It stops instead of fighting for the seat.
 function retire(conn){
  if(!conn)return
  write(conn,{t:'reject',why:'moved'})
  conn.lost=true;conn.close()
 }
 function admit(conn,msg){
  if(msg.t!=='join'||msg.slug!==slug||msg.code!==code||!clean(msg.name)||typeof msg.key!=='string'||!/^[A-Z2-9]{24}$/.test(msg.key))return conn.close()
  if(playing){
   const i=members.findIndex(m=>m.key===msg.key)
   if(i>0&&members[i].gone)return write(conn,{t:'reject',left:true})
   // Round 0 is a page that was reloaded: it needs the whole match again.
   const fresh=msg.round===0
   if(i<1||!fresh&&(msg.round!==net.round||!Number.isInteger(msg.next)||msg.next<0||msg.next>seq))return write(conn,{t:'reject',why:'started'})
   const old=members[i].conn
   members[i].conn=conn;clearTimeout(members[i].drop);retire(old)
   if(fresh){
    write(conn,{t:'back',round:net.round,seat:i,names:net.names,steps:history.length,ms:net.played()})
    for(let n=0;n<history.length;n+=500)write(conn,{t:'steps',round:net.round,from:n,values:history.slice(n,n+500).map(step=>step.value)})
    shareVoice()
   }else for(const step of history.slice(msg.next))write(conn,step)
   if(prompt)write(conn,{t:'ready',round:net.round,seq})
   if(everyoneBack()){
    resume();broadcast({t:'resume'})
    if(leaving.length)leaveStep()
    else if(prompt)broadcast({t:'ready',round:net.round,seq})
    checkRematch()
   }else hold()
   return
  }
  // A phone can reopen its channel before the host sees the old channel close.
  const previous=members.find(m=>m.key===msg.key)
  if(previous){
   const old=previous.conn
   previous.conn=conn;retire(old)
  }else{
   if(members.length>=limit)return write(conn,{t:'reject',why:'full'})
   members.push({conn,name:clean(msg.name),key:msg.key})
  }
  update()
 }
 function receiveHost(conn,msg){
  const seat=members.findIndex(m=>m.conn===conn)
  if(seat<1)return admit(conn,msg)
  // A retried request must only resend this seat's lobby, never add another player.
  if(!playing&&msg.t==='join'&&msg.key===members[seat].key){
   return write(conn,lobbyFor(seat))
  }
  if(!playing&&msg.t==='set'){members[seat].ready=msg.ready===true;return update()}
  if(msg.t==='leave'){
   if(playing)return drop(seat)
   lost(conn);conn.close();return
  }
  if(!playing||msg.round!==net.round)return
  if(msg.t==='input'&&msg.seq===seq)commit(seat,msg.value)
  if(msg.t==='again')vote(seat)
 }
 function receiveGuest(msg){
  // Any message from the host shows this guest's link works again.
  if(linkLost){linkLost=false;clearTimeout(deadline)}
  if(msg.t==='reject')return fail(msg.left?'The game went on without you.':msg.why==='full'?'This room is full. It already has 4 players.':
   msg.why==='started'?'This game has already started. Ask for an invite to the next one.':msg.why==='moved'?'You opened this room in another tab.':'This room is full or the game has started.')
  if(msg.t==='end')return fail('The host closed the room.')
  const welcome=msg.t==='lobby'&&(!playing||finished),back=msg.t==='back'&&!playing
  if(welcome||back){
   const a=msg.names
   if(!Array.isArray(a)||a.length<2||a.length>limit||!a.every(n=>clean(n)&&clean(n)===n)||
      !Number.isInteger(msg.seat)||msg.seat<1||msg.seat>=a.length)return fail('Invalid room.')
   clearTimeout(deadline);clearTimeout(link.retryJoin);dialAttempts=0;link.accepted=true
   if(!net.seat)lobby()
   // The host's list says who is ready. After a reconnection, tell it again.
   const flags=list=>Array.isArray(list)&&list.length===a.length?list.map(v=>v===true):undefined
   list(a,msg.seat,{ready:flags(msg.ready),away:flags(msg.away)})
   if(iAmReady&&status.ready&&!status.ready[msg.seat])write(link,{t:'set',ready:true})
   if(!finished)keepSeat(true)
   if(voice)write(link,{t:'v',k:'hi',v:voice.id})
   else startVoice()
  }
  if(back){
   if(!Number.isInteger(msg.round)||msg.round<1||!Number.isInteger(msg.steps)||msg.steps<0)return fail('Invalid room.')
   net.round=msg.round-1
   return begin(msg.steps,Number.isFinite(msg.ms)&&msg.ms>0?msg.ms:0)
  }
  if(msg.t==='start'&&net.seat&&(!playing||finished)&&msg.round===net.round+1)return begin()
  if(!playing)return
  if(msg.t==='pause')return disconnected(false,Array.isArray(msg.seats)?msg.seats.slice(0,limit).filter(i=>i!==net.seat):[],Number.isFinite(msg.ms)?msg.ms:undefined)
  if(msg.t==='resume'){link.accepted=true;dialAttempts=0;return resume()}
  if(msg.round!==net.round)return
  if(msg.t==='ready'&&Number.isInteger(msg.seq)){grant=msg.seq;flush()}
  if(msg.t==='votes'&&finished&&Array.isArray(msg.late))return showVotes(msg.late.slice(0,limit).filter(i=>net.names[i]))
  if(msg.t==='steps'&&msg.from===seq+queue.length&&Array.isArray(msg.values)&&msg.from+msg.values.length<=caughtUp){
   queue.push(...msg.values.map(value=>({value})));return flush()
  }
  if(msg.t==='step'&&msg.seq===seq+queue.length){
   if(queue.length>=caughtUp+128)return fail('The boards are out of sync.')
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
   if(!playing)say('Room found. Waiting for the host to respond…')
   const join={t:'join',code,slug,key,name,round:net.round,next:playing?seq+queue.length:0}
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
   say(sawRoom?'Still waiting. Ask the host to return to the game. We’ll keep trying for 15 seconds.':
    'The connection is slow. We’ll keep trying for 15 seconds.')
   delay(()=>fail(!navigator.onLine?'You’re offline. Reconnect and try again.':sawRoom?
    'The host didn’t respond. Ask them to open the room, then tap Join room.':
    'Couldn’t reach the room service. Check your connection and tap Join room.'),slowJoinLimit-joinLimit)
  },joinLimit)
 }
 function rejoin(reason){
  if(closed||host||retry)return
  missingRoom=reason==='room-unavailable'
  if(!playing)say(missingRoom?
   'Waiting for the host… Ask them to keep the room open.':'Connection interrupted. Trying to join again…')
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
   say(host&&members.length?'Reconnecting your room… Your code stays the same.':'Reconnecting to the room service…')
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
   heartbeat=setInterval(()=>{
    if(document.hidden)return
    if(!host&&link?.accepted&&!finished)keepSeat(true)
    if(!playing&&members.some((m,i)=>i&&quiet(m.conn)!==!!status.away?.[i]))update()
    else if(!playing&&link?.accepted)showRoster()
    const links=host?members.slice(1).map(m=>m.conn):[link]
    for(const conn of links)if(conn?.open){
     if(Date.now()-conn.seen>45000){lost(conn);conn.close()}
     else write(conn,{t:'ping'})
    }
   },5000)
  }catch{if(generation===attempt)fail('Could not connect. Check your network and try again.')}
 }
 entry()
 // After a reload, take the seat back at once. The first tap turns the sound on again.
 if(seatKept){
  name=seatKept.name;host=false
  if(prepareAudio)document.addEventListener('click',()=>{if(!closed)prepareAudio()},{once:true})
  enter('Taking your seat again…')
 }
 return {close,slug,confirmExit}
}
