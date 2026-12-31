// Review-only UI. Everything lives in the preview instance and is discarded on scene change.
const paths={
 back:'M15 5l-7 7 7 7',next:'m9 5 7 7-7 7',down:'M5 9l7 7 7-7',close:'m6 6 12 12M18 6 6 18',
 undo:'M9 5l-6 6 6 6M4 11h10a6 6 0 0 1 6 6v2',
 hint:'M9 18h6m-5 3h4M9 15c0-2-3-3-3-7a6 6 0 0 1 12 0c0 4-3 5-3 7Z',
 settings:'M10 3h4l.6 2.2 2 .9 2.2-1 2 3.6-1.9 1.6v3.4l1.9 1.6-2 3.6-2.2-1-2 .9L14 21h-4l-.6-2.2-2-.9-2.2 1-2-3.6 1.9-1.6v-3.4L3.2 8.7l2-3.6 2.2 1 2-.9zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 volume:'M11 4 6 9H2v6h4l5 5ZM15 8q4 4 0 8m3-11q7 7 0 14',mute:'M11 4 6 9H2v6h4l5 5ZM16 9l6 6m0-6-6 6',
 haptic:'M9 4h6q2 0 2 2v12q0 2-2 2H9q-2 0-2-2V6q0-2 2-2M4 8v8M1 10v4m19-6v8m3-6v4M12 17h.1',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 1 1 5 2q-2 1-2 2M12 16h.1',
 medal:'M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0M8 15l-2 7 6-3 6 3-2-7M12 6l1 2 2 .3-1.6 1.4.5 2.2-1.9-1-1.9 1 .5-2.2L9 8.3l2-.3Z',
 target:'M20 11a8 8 0 1 1-7-7M15 12a4 4 0 1 1-4-4M12 12l6-6m-1 1V4l3-2-.5 2.5L22 4l-2 3Z',
 advance:'m4 6 6 6-6 6m9-12 6 6-6 6',check:'m5 12 5 5 9-10',lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 15v2',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',plus:'M5 12h14M12 5v14',arrow:'M4 12h16m-6-6 6 6-6 6',
 trophy:'M6 4h12v5a6 6 0 0 1-12 0ZM6 6H2q0 7 5.5 7M18 6h4q0 7-5.5 7M12 15v5m-4 0h8',
 sparkle:'M12 2Q13 11 22 12 13 13 12 22 11 13 2 12 11 11 12 2Z',
 cloud:'M4 9a4 4 0 0 0 2 8h7M8 5q9-5 11 4a4 4 0 0 1 2 6M3 3l18 18',
 home:'M3 11l9-8 9 8v10h-6v-7H9v7H3Z',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2'
}
const icon=name=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`
const brand=`<span class="brand"><img src="${logo}" alt=""><b>Game<span>WePlay</span></b></span>`
const levels=[
 ['Bronze','#ffdcad','#ad6333','#753c22','#a94a27','M9 47 4 15l17 12L32 7l11 20 17-12-5 32Z'],
 ['Silver','#fbfdff','#98afce','#556e91','#3262aa','M9 47 3 13l14 15 5-16 10 11 10-11 5 16 14-15-6 34Z'],
 ['Gold','#fff1ad','#e6a123','#9a570c','#c25227','M8 47 3 18l12 7 4-13 8 11 5-18 5 18 8-11 4 13 12-7-5 29Z'],
 ['Platinum','#faffff','#8ab9c4','#426477','#137c8c','M8 47 4 12l13 9 8-12 7-5 7 5 8 12 13-9-4 35Z'],
 ['Diamond','#ecffff','#39c9e3','#156793','#0787c8','M8 47 2 23l9-11 8 12L32 3l13 21 8-12 9 11-6 24Z'],
 ['Royal Amethyst','#f8dbff','#aa65e3','#693e93','#8325b9','M8 47 3 14Q19 39 22 15L32 3l10 12q3 24 19-1l-5 33Z'],
 ['Legendary','#fff1c1','#eea43d','#8b512b','#6447ed','M8 47 1 10l14 13 1-15 9 12L32 1l7 19 9-12 1 15 14-13-7 37Z']
]
let seq=0
function crown(rank){
 if(!rank)return ''
 const [name,light,mid,edge,gem,d]=levels[Math.min(6,rank-1)],id='c'+(++seq)
 return `<svg class="crown" viewBox="0 0 64 58" role="img" aria-label="${name} Crown">
 <defs><linearGradient id="${id}"><stop stop-color="${mid}"/><stop offset=".27" stop-color="${light}"/><stop offset=".65" stop-color="${mid}"/><stop offset=".82" stop-color="${light}"/><stop offset="1" stop-color="${mid}"/></linearGradient></defs>
 <g fill="url(#${id})" stroke="${edge}" stroke-width="1.7" stroke-linejoin="round"><path d="${d}"/>
 <rect x="8" y="45" width="48" height="9" rx="4"/><path d="M8 41h48"/></g>
 <path fill="#fff8" d="M13 28 23 34 19 40h-4Z"/><path fill="${gem}" stroke="white" stroke-width="1.4" d="M32 16 42 28 32 39 22 28Z"/>
 <path fill="#fff9" d="m32 18-8 10h8z"/><path fill="#2c16554d" d="M32 28h8l-8 9z"/>
 ${rank>2?`<g fill="${gem}"><circle cx="17" cy="33" r="3"/><circle cx="47" cy="33" r="3"/></g>`:''}
 ${rank>4?'<path d="M14 49h36" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6"/>':''}</svg>`
}
const tile=(value,i=-1)=>`<span class="cell ${value?'number':''} p${Math.min(17,Math.log2(value||1))}" style="--digits:${String(value).length}" ${i>=0?`data-index="${i}" role="img" aria-label="Row ${1+(i>>2)}, column ${i%4+1}, ${value||'empty'}"`:''}>${value||''}</span>`
const controls=(id,label,symbol='',kind='',attr='')=>`<button type="button" data-act="${id}" class="${kind}" ${attr}>${symbol?icon(symbol):''}${label}</button>`
const round=(id,label,symbol)=>controls(id,'',symbol,'round',`aria-label="${label}"`)
function art(theme){
 const leaves=Array.from({length:8},(_,i)=>`<g transform="rotate(${i*11-40} 195 128)"><path d="M56 128q-13-5-12-21 14 8 12 21m2 1q12-6 9-20-10 12-9 20" fill="#c59746"/></g>`).join('')
 const drawings={
 A:'<path fill="#e1f1ff" d="M0 132 65 67l50 62 81-98 58 76 22-36 43 48 29-29 42 36v95H0Z"/><path fill="#fff" d="m119 124 77-93 53 70-54-33-15 29-7-15ZM26 106l39-39 42 52-43-32Z"/><path fill="#a5d4f8" opacity=".5" d="m0 142 92-38 94 69 120-61 84 23v73H0"/><path fill="#edf8ff" d="M0 155q179 48 390-2v84H0Z"/>',
 B:`<g stroke="#b89052" fill="none"><path d="M80 201V99a115 89 0 0 1 230 0v102" opacity=".45"/><path d="M88 201V99a107 81 0 0 1 214 0v102" opacity=".45"/></g><g opacity=".82">${leaves}</g><g transform="translate(390 0) scale(-1 1)" opacity=".82">${leaves}</g>`,
 C:'<g fill="none" stroke="#b6cedf"><ellipse cx="195" cy="142" rx="158" ry="57"/><ellipse cx="195" cy="142" rx="145" ry="48" opacity=".5"/></g><circle cx="40" cy="132" r="4" fill="#769ba9"/><circle cx="299" cy="100" r="4" fill="#769ba9"/>',
 D:'<g fill="none" stroke="#958aff" transform="rotate(-19 195 112)"><ellipse cx="195" cy="112" rx="167" ry="62"/><ellipse cx="195" cy="112" rx="159" ry="80" stroke-dasharray="3 6"/><circle cx="38" cy="134" r="8" fill="#fff"/><circle cx="289" cy="62" r="6" fill="#8d5bfb"/></g>',
 E:'<path fill="#ffffffac" d="M0 119q6-28 32-23a29 29 0 0 1 57 7q19 0 21 17Z M282 73q7-16 22-13a23 23 0 0 1 46-1q16-3 24 14Z"/><path fill="#91c7ff" d="M0 200 74 145l58 32 66-22 34 8 68-27 90 50v29H0Z"/><path fill="#c1e6ff" d="M0 174q46-13 140 14t250-41v86H0"/><path fill="#f2f8ff" d="M0 186q197 38 390-4v60H0Z"/>'
 }
 return `<div class="illustration"><svg aria-hidden="true" viewBox="0 0 390 224" preserveAspectRatio="none">${drawings[theme]}</svg>
 <div class="fan" aria-hidden="true">${[256,512,1024].map(n=>tile(n)).join('')}</div>${icon('sparkle')}${icon('sparkle')}</div>`
}
function mount(vp,theme,initial){
 const root=document.createElement('div')
 root.className='game '+theme
 root.tabIndex=-1
 vp.append(root)
 const final=['over','results'].includes(initial),awarded=['progress','crown','best'].includes(initial)
 let state=initial,backTo=[],sound=true,buzz=true,pointer=null,notice='',fresh=final
 let cells=[...(final?last:awarded?won:sample)],score=final||awarded?20768:18720,best=Math.max(20000,score)
 let prev=final||awarded?{cells:final?[...sample.slice(0,14),4,2]:sample.slice(),score:18720}:{cells:[1024,1024,128,0,512,256,0,16,128,32,64,0,32,8,16,8],score:18720}
 if(initial==='opening'){cells=Array(16).fill(0);score=best=0;prev=null}
 if(initial==='help'){cells=Array(16).fill(0);score=best=0;prev=null;backTo=['opening']}
 if(initial==='hint')notice='hint'
 if(initial==='undo'){notice='undo';prev=null}
 if(initial==='best')notice='best'
 if(initial==='offline')notice='offline'
 const board=()=>`<div class="frame"><div class="grid" role="group" aria-label="2048 board">${cells.map(tile).join('')}</div></div>`
 const link=(id,label,ico)=>controls(id,label+icon('next'),ico,'line')
 function top(back='exit',extra=''){
  return `<div class="top">${round(back,back==='exit'?'Back to Games':'Back','back')}${brand}<div>${extra}</div></div>`
 }
 function landing(resume){
  return `<div class="landing ${resume?'resume':''}">${top()}<div class="welcome">
   <div class="identity">${!resume?art(theme):''}<h1>2048</h1>
   <p>${resume?'Your game is ready.':'Merge matching tiles. Reach 2048.'}</p></div>
   <div class="begin">${resume?`<div class="preview">${board()}<div><small>Saved game</small><strong>${fmt(score)}</strong><span>Score</span><hr><b>${fmt(Math.max(...cells))}</b><span>Highest tile</span></div></div>`:''}
   ${controls(resume?'continue':'new',resume?'Continue Game':'New Game',resume?'arrow':'plus','primary')}
   ${resume?controls('restart','New Game','plus','secondary'):''}
   ${controls('help','How to Play','help',resume?'text':'secondary')}
   ${!resume?controls('exit','Back to Games','back','text'):''}</div></div></div>`
 }
 function game(){
  const m=gwp2048Milestone(cells),hint=gwp2048Hint(cells)
  const goal=(isNext)=>`<button data-act="progress" class="goal ${isNext?'next':''}" aria-label="${isNext?'Next Goal '+fmt(m.next):'Current Goal '+fmt(m.current)+(m.rank?', '+m.crown+' Crown':'')}, Goals and Progress">
   <i>${isNext?icon('advance'):m.rank?crown(m.rank):icon('target')}</i>
   <span><small>${isNext?'Next Goal':'Current Goal'}</small><b>${fmt(isNext?m.next:m.current)}</b></span>${icon('next')}</button>`
  let info=`<span class="instruction">Swipe or use arrow keys to merge</span>`
  if(notice==='hint')info=hint===null?'No moves left':`<strong class="advice">${['↑','→','↓','←'][hint]} &nbsp; Swipe ${['up','right','down','left'][hint]}</strong>`
  if(notice==='undo')info=icon('undo')+' Last move undone'
  if(notice==='best')info=icon('trophy')+' New personal best · '+fmt(best)
  if(notice==='offline')info=icon('cloud')+' Offline · Playing on this device'
  if(state==='crown')info=`<div class="achievement">${crown(m.rank)}<div><b>${m.crown} Crown</b><small>${fmt(m.highest)} reached · Next ${fmt(m.current)}</small></div>${controls('continue','Keep playing','','primary')}</div>`
  return `<div class="play">
   <div class="bar">${round('exit','Back to Games','back')}<div><b>2048</b>${brand}</div>${round('sound',sound?'Mute sound':'Turn on sound',sound?'volume':'mute')}${round('settings','Game options','settings')}</div>
   <div class="stats"><div><small>Score</small><strong>${fmt(score)}</strong></div><div class="${notice==='best'?'newBest':''}"><small>${icon('trophy')} Best score</small><strong>${fmt(best)}</strong></div></div>
   <div class="goals">${goal(false)+goal(true)}</div>
   ${board()}
   <div class="actions">${controls('undo','Undo','undo','secondary',prev?'':'disabled')+controls('hint','Hint','hint','secondary',hint===null?'disabled':'')+controls('restart','New Game','plus','primary')}</div>
   <div class="message" role="status">${info}</div>
  </div>`
 }
 function progress(){
  const m=gwp2048Milestone(cells)
  const rows=gwp2048Progress(cells).map(r=>{
   const status={completed:'Completed',milestone:'Not reached',locked:'Locked',current:'Current Goal',next:'Next Goal'}[r.status]
   const earned=r.crown&&r.status==='completed'
   return `<li class="${r.status}"><i>${earned?crown(Math.log2(r.value)-10):icon(({completed:'check',locked:'lock',next:'advance',milestone:'clock',current:'target'})[r.status])}</i>
   <b>${fmt(r.value)}</b><span>${status}${earned?`<small>${r.crown} Crown</small>`:''}</span></li>`
  }).join('')
  return `<section class="sheet progress">${top('back')}<div class="scroll">
  <h2>Goals &amp; Progress</h2><div class="summary"><div><small>Highest tile</small><strong>${fmt(m.highest)}</strong>${m.crown?m.crown+' Crown':''}</div>${m.rank?crown(m.rank):icon('target')}</div>
  <ol>${rows}</ol><p>Each new goal doubles the last.</p></div></section>`
 }
 function library(){
  return `<section class="sheet library">${top('back')}<div class="scroll"><h2>Tiles &amp; crowns</h2>
  <p>Design samples · Seven tiers</p><div class="swatches">${Array.from({length:10},(_,i)=>tile(2**(i+1))).join('')}</div>
  ${levels.map(([name],i)=>`<div class="tier">${tile(2048*2**i)}<b>${name}</b>${crown(i+1)}</div>`).join('')}</div></section>`
 }
 function modal(){
  const m=gwp2048Milestone(cells)
  const toggle=(action,name,ico,on)=>controls(action,name+'<i></i>',ico,'line toggle',`role="switch" aria-checked="${on}"`)
  const title=s=>`<h2>${s}</h2>`
  let html=''
  if(state==='settings')html=title('Game options')+`<div class="panel">${toggle('sound','Sound',sound?'volume':'mute',sound)+toggle('buzz','Vibration','haptic',buzz)}</div>
   <div class="panel">${link('help','How to Play','help')+link('progress','Goals &amp; Progress','medal')}</div>`+controls('back','Close','','primary')
  if(state==='restart')html=`<div class="badge">${icon('reset')}</div>${title('Start a new game?')}<p>Restarting clears this board and your score of ${fmt(score)}. Your best score stays.</p>`+controls('new','Restart','reset','primary')+controls('back','Cancel','','secondary')
  if(state==='help')html=title('How to Play')+`<div class="lesson">${tile(2)}+${tile(2)}${icon('arrow')}${tile(4)}</div>
   <p>Swipe in any direction or use the arrow keys. Matching tiles merge once per move.</p><p>Make a 2,048 tile for your first crown. Keep doubling to earn more.</p>`+controls('start',cells.some(Boolean)?'Back to game':'Start Playing','','primary')+controls('skip','Skip','','text')
  if(state==='over')html=`<div class="topTile">${tile(m.highest)}</div>${title('Game over')}<p>No moves left.${m.crown?' '+m.crown+' Crown earned.':''}</p>
    <div class="breakdown"><span>Score<b>${fmt(score)}</b></span><span>Best<b>${fmt(best)}</b></span><span>Top tile<b>${fmt(m.highest)}</b></span></div>
    ${controls('results','View results','trophy','primary')}${prev?controls('undo','Undo last move','undo','secondary'):''}${controls('new','Play Again','reset','text')}`
  return `<div class="shade"></div><div class="modal" role="dialog" aria-label="${scenes[state]}" tabindex="-1">
   ${top(state==='over'?'exit':'back')}<div class="content">${html}</div></div>`
 }
 function results(){
  const m=gwp2048Milestone(cells)
  return `<section class="sheet results">${top()}<div class="finish"><div class="resultHero">
    <div class="medal">${m.crown?crown(m.rank):icon('trophy')}${icon('sparkle')}${icon('sparkle')}</div>
    <h2>${m.crown?m.crown+' Crown':'Game over'}</h2>
    <small>Final score</small><strong>${fmt(score)}</strong>
    ${fresh&&score===best?`<span class="record">${icon('trophy')} New personal best</span>`:''}</div>
    <div class="resultActions"><div class="resultsRow">${tile(m.highest)}<div><small>Highest tile</small><b>${fmt(m.highest)}</b></div><div><small>Best score</small><b>${fmt(best)}</b></div></div>
    ${controls('new','Play Again','reset','primary')+controls('progress','View progress','medal','secondary')+controls('exit','Back to Games','back','text')}</div>
  </div></section>`
 }
 function paint(focus=false){
  const modalState=['settings','restart','help','over'].includes(state)
  root.dataset.state=state
  root.innerHTML=modalState?`<div class="under" inert>${cells.some(Boolean)?game():landing(false)}</div>${modal()}`:
   state==='opening'||state==='resume'?landing(state==='resume'):state==='progress'?progress():state==='library'?library():
   state==='results'?results():state==='exit'?`<div class="leave">${brand}<h2>Back to Games</h2><p>End of the 2048 preview.</p>${controls('again','Replay preview','reset','primary')}</div>`:game()
  if(focus)(root.querySelector('.modal')||root).focus({preventScroll:true})
 }
 const normalize=()=>{notice='';state='play';backTo=[]}
 function spawn(){
  const indices=cells.map((n,i)=>n?-1:i).filter(i=>i>=0)
  if(!indices.length)return -1
  const pos=indices[Math.floor(Math.random()*indices.length)]
  cells[pos]=Math.floor(Math.random()*10)?2:4
  return pos
 }
 function move(d){
  if(!['play','hint','undo','crown','best','offline'].includes(state))return
  const plan=gwp2048Move(cells,d)
  if(!plan.changed)return
  const rank=gwp2048Milestone(cells).rank
  prev={cells:cells.slice(),score};cells=plan.next;score+=plan.points;const born=spawn();normalize()
  if(score>best){best=score;notice='best';fresh=true}
  if(gwp2048Milestone(cells).rank>rank)state='crown'
  if(gwp2048Hint(cells)===null)state='over'
  paint()
  // Illustrate the source timings on disposable board elements. No queued input.
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||state==='over')return
  const slots=root.querySelectorAll('.grid>.cell')
  const pop=(i,scale,time)=>slots[i].animate([{transform:'scale('+scale+')'},{transform:'scale(1)'}],{duration:time,easing:'ease-out'})
  if(born>=0)pop(born,.55,80)
  const grid=root.querySelector('.grid')
  const w=grid.clientWidth,h=grid.clientHeight
  plan.targets.forEach((to,from)=>{
   if(to<0||from===to||plan.merged.includes(to))return
   const x=((from%4)-(to%4))*.256*w,y=((from>>2)-(to>>2))*.256*h
   slots[to].animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate(0,0)'}],{duration:72,easing:'ease-out'})
  })
  for(const i of plan.merged)pop(i,1.09,120)
 }
 function act(a){
  if(['progress','help','restart','settings','results'].includes(a)){backTo.push(state);state=a}
  else if(a==='exit'){state='exit';backTo=[]}
  else if(a==='again'){backTo=[];state=cells.some(Boolean)&&gwp2048Hint(cells)!==null?'resume':'opening'}
  else if(a==='back'){state=backTo.pop()||(state==='over'?'exit':'play')}
  else if(a==='sound')sound=!sound
  else if(a==='buzz')buzz=!buzz
  else if(a==='undo'&&prev){normalize();cells=prev.cells;score=prev.score;prev=null;notice='undo'}
  else if(a==='hint'){normalize();notice='hint'}
  else if(a==='new'||(['start','skip'].includes(a)&&!cells.some(Boolean))){normalize();cells=Array(16).fill(0);score=0;prev=null;fresh=false;spawn();spawn()}
  else if(a==='skip'||a==='start'){state=backTo.pop()||'play'}
  else if(a==='continue')normalize()
  paint(true)
  if(a==='sound'||a==='buzz')root.querySelector('[data-act="'+a+'"]:not(.under *)')?.focus({preventScroll:true})
 }
 root.onclick=e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)act(b.dataset.act)}
 root.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();act(['progress','settings','help','restart','library'].includes(state)?'back':'exit');return}
  const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key)
  if(d>=0&&root.querySelector(':scope>.play')){e.preventDefault();move(d)}
 }
 root.onpointerdown=e=>{
  if(!e.isPrimary||!e.target.closest('.play .grid')||pointer)return
  root.focus({preventScroll:true});root.setPointerCapture(e.pointerId);pointer=e
 }
 root.onpointerup=e=>{
  if(e.pointerId!==pointer?.pointerId)return
  const x=e.clientX-pointer.clientX,y=e.clientY-pointer.clientY;pointer=null
  if(Math.max(Math.abs(x),Math.abs(y))>15)move(Math.abs(x)>Math.abs(y)?x>0?1:3:y>0?2:0)
 }
 root.onpointercancel=root.onlostpointercapture=e=>{if(pointer?.pointerId===e.pointerId)pointer=null}
 paint()
}
