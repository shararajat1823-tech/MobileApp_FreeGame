'use strict'
// Browser-only hub. The game engine owns navigation and reports completed rounds.
/**
 * @typedef {{played:number,wins:number,losses:number}} Round
 * @typedef {{i:number,at:number,place:number,size:number,outcome:string,opponent?:string,score?:number}} MatchEntry
 * @typedef {{rounds:Round[],history:MatchEntry[],name:string,tasks:number[],done:number[],recent:number[],day:number,quest:number,bonus:number,lastDay:number}} HubStats
 * @param {{root:HTMLElement,games:[string,unknown,string,...unknown[]][],profile:HubStats,swap:(id:number)=>void,play:(id:number)=>void,room:(id:number,join?:boolean)=>void,records:Record<number,number>,savedMatch:(save:unknown)=>unknown,local:boolean,refresh:()=>void}} options
 */
function mountArcade({root,games,profile,play,room,records,savedMatch,local,refresh,swap}){
 const get=s=>/** @type {HTMLElement} */(root.querySelector(s)), all=s=>/** @type {NodeListOf<HTMLElement>} */(root.querySelectorAll(s))
 const key=local?'gwp.test.arcade.':'gwp.arcade.'
 const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(key+k))??f}catch{return f}}
 const write=(k,v)=>{try{localStorage.setItem(key+k,JSON.stringify(v))}catch{}}
 const paths={
  home:'M3 10 12 3l9 7v10H15V14H9v6H3Z',
  games:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  people:'M14 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M8 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M16 4a3 3 0 0 1 0 6M17 14q5 0 5 6',
  cup:'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v6m-5 0h10',
  user:'M12 3a4 4 0 1 0 .1 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2Z',
  sun:'M12 7a5 5 0 1 0 .1 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  moon:'M20 15A9 9 0 1 1 9 4q-2 12 11 11Z',
  expand:'M9 4H4v5M15 4h5v5M4 15v5h5m11-5v5h-5',
  search:'M10 3a7 7 0 1 0 .1 0M15 15l6 6', play:'M6 4 20 12 6 20Z',
  spark:'M12 2q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10Z',
  mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-3 0h6',
  bolt:'M14 2 4 14h7l-1 8 10-13h-7Z', next:'m9 5 7 7-7 7',close:'M5 5l14 14M5 19 19 5',
  clock:'M12 3a9 9 0 1 0 .1 0M12 7v5l4 2'
 }
 const svg=id=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="${id==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`
 const titles=['Race all four pawns home.','Chase apples. Dodge your tail.','Merge tiles to reach 2048.','Find every matching pair.','Clear the wall with precision.','Line up three to win.','Flag the mines. Clear the board.','Tap the moment it turns green.','Slide the tiles into order.','Hit targets and build a combo.','Climb to 100 before your rivals.','Clear a path for each arrow.','Checkmate the opposing king.','Race motorcycles at Skyline GP.']
 const {rounds,history,recent,bonus,day,quest,tasks,done}=profile
 const total=rounds.reduce((n,r)=>n+r.played,0)
 const wins=rounds.reduce((n,r)=>n+r.wins,0)
 const xp=total*10+wins*15+bonus, level=1+Math.floor(xp/100)
 /** @type {[string,number,number][]} */
 const badges=[['First finish',total,1],['Explorer',rounds.filter(r=>r.played).length,5],['Hat trick',wins,3],['Regular',total,25],['All-rounder',rounds.filter(r=>r.played).length,games.length],['Daily hero',bonus/30,5]]
 const cover=(i,tile=false)=>{
  const style=i===13?'background:center/cover url(./velocity.webp);border-radius:18%':i===12
   ?tile?'background:center/contain no-repeat url(./chess-card.webp)':'background:center/cover url(./chess-cover.webp);border-radius:18%'
   :`--x:${i%3*50}%;--y:${Math.floor(i/3)*100/3}%`
  return `<span aria-hidden="true" class="ax-cover" style="${style}"></span>`
 }
 const nav=[['home','Discover'],['games','Games'],['people','Friends'],['cup','Progress']]
 const header=get('header'),card=get('.player-card'),list=get('.list')
 header.classList.add('ax-header','ax-sky')
 const slides=[0,10,11]
 header.querySelector('small').remove()
 header.insertAdjacentHTML('beforeend',`<label class="ax-find">${svg('search')}<input type="search" autocomplete="off" placeholder="Search games" aria-label="Search games"></label><button class="ax-theme"></button>${document.fullscreenEnabled?`<button class="ax-full" aria-label="Toggle fullscreen" title="Toggle fullscreen">${svg('expand')}</button>`:''}`)
 card.querySelector('em').textContent='Lv. '+level
 header.append(card)
 card.title='Profile · Level '+level
 card.setAttribute('aria-description',card.title)
 const mount=get('[data-gwp-install]')
 const first=mount.previousElementSibling?.matches('.gwp-old-app')?mount.previousElementSibling:mount
 root.insertBefore(first,list)
 header.insertAdjacentHTML('afterend',`<nav class="ax-nav" aria-label="Game hub">${nav.map(([id,title])=>`<button data-view="${id}">${svg(id)}${title}</button>`).join('')}</nav>
 <section class="ax-hero" aria-label="Featured game">
  <div class="ax-visual"></div><div class="ax-copy">
  <span class="ax-label">${svg('spark')}Featured game</span><h2>Ludo</h2>
  <span class="ax-desc"></span>
  <div class="ax-actions"><button class="ax-primary">${svg('play')} Play now</button><button class="ax-friend" aria-label="Play with friends">${svg('people')}<span>Play with friends</span></button></div></div>
  <div class="ax-dots">${slides.map((i,k)=>`<button aria-label="Feature ${games[i][0]}" data-feature="${k}"></button>`).join('')}</div>
 </section>
  <section class="ax-resume"><button class="ax-daily"></button></section>
 <section class="ax-rail ax-social"><h2><button>Play with friends ${svg('next')}</button></h2><div></div></section>
 <section class="ax-heading"><h2>All games</h2></section>
 <div class="ax-filters" role="group" aria-label="Filter games"></div><div class="ax-empty" role="status" hidden>No games found. Try another name or category.</div>`)
 const previous=read('badges',null)
 const earnedNames=badges.filter(([,n,max])=>n>=max).map(([name])=>name)
 if(Array.isArray(previous)){
  const newBadges=earnedNames.filter(name=>!previous.includes(name))
  if(newBadges.length){
   const notice=document.createElement('div')
   notice.className='ax-unlock';notice.setAttribute('role','status')
   notice.innerHTML=svg('cup')+' Unlocked · '+newBadges.join(' & ')
   header.after(notice)
   setTimeout(()=>notice.remove(),5200)
  }
 }
 write('badges',earnedNames)
 const theme=get('.ax-theme')
 function applyTheme(v){
  document.documentElement.dataset.hubTheme=v
  theme.innerHTML=svg(v==='dark'?'sun':'moon')
  theme.title=v==='dark'?'Use light theme':'Use dark theme'
  theme.setAttribute('aria-label',theme.title)
 }
 // Start everyone on white once, then remember explicit choices in this version.
 const themeKey='theme.v2'
 applyTheme(read(themeKey,'light')==='dark'?'dark':'light')
 theme.onclick=()=>{const v=document.documentElement.dataset.hubTheme==='dark'?'light':'dark';write(themeKey,v);applyTheme(v)}
 if(get('.ax-full'))get('.ax-full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{get('.ax-full').hidden=true}
 }
 const hero=get('.ax-hero'), reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const die='<span class="ax-die" aria-hidden="true">'+['159','19','5','1379','1579','134679'].map(face=>'<i>'+[...face].map(p=>'<b style="grid-area:'+Math.ceil(+p/3)+'/'+((+p-1)%3+1)+'"></b>').join('')+'</i>').join('')+'</span>'
 const arrows='<svg class="ax-flights" aria-hidden="true" viewBox="0 0 1536 1024">'+
  ['M872 397 Q910 228 1174 99','M916 430 Q968 302 1168 220','M940 455 Q1000 351 1168 309'].map((path,n)=>{
   const time=' dur="2.4s" repeatCount="indefinite" begin="-'+n*.7+'s"'
   return '<g><path d="'+path+'" fill="none" stroke="white" stroke-width="9" pathLength="100" stroke-dasharray="23 100"><animate attributeName="stroke-dashoffset" from="23" to="-100"'+time+'/></path>'+
    '<path fill="white" d="M24 0L-19 -18L-11 0L-19 18Z"><animateMotion rotate="auto" path="'+path+'"'+time+'/></path>'+
    '<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.8;1"'+time+'/></g>'
  }).join('')+'</svg>'
 let featured=0,slide=0,timer,drag,visible=false
 function schedule(){
  clearTimeout(timer)
  if(visible&&!document.hidden&&!drag&&!reduced.matches)
   timer=setTimeout(()=>{
    if(document.querySelector('dialog[open]')||hero.matches(':has(:focus-visible)'))schedule()
    else feature((slide+1)%slides.length)
   },6000)
 }
 document.addEventListener('visibilitychange',schedule)
 reduced.addEventListener('change',schedule)
 hero.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  drag={x:e.clientX,y:e.clientY,id:e.pointerId}
  clearTimeout(timer)
  if(e.target instanceof Element)e.target.setPointerCapture(e.pointerId)
 }
 hero.onpointercancel=hero.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag=null
  if(e.type==='pointerup'&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){
   const block=event=>{event.preventDefault();event.stopImmediatePropagation()}
   hero.addEventListener('click',block,{capture:true,once:true})
   setTimeout(()=>hero.removeEventListener('click',block,true),350)
   feature((slide+(dx<0?1:-1)+slides.length)%slides.length)
  }else schedule()
 }
 function feature(k){
  slide=k
  featured=slides[k]
  schedule()
  const i=featured
  get('.ax-hero h2').textContent=games[i][0]
  get('.ax-hero').dataset.featured=String(i)
  get('.ax-desc').textContent=i===0?'Roll the dice and race your friends home.':titles[i]
  const src=['banner','banner-snakes','banner-arrows'][k]
  const effect=i===11?arrows:die+(i===10?'<span class="ax-tongue"></span>':'')
  get('.ax-visual').innerHTML='<img alt="" draggable="false" fetchpriority="high" src="./'+src+'.webp">'+effect+'<span class="ax-water"></span><span class="ax-glint"></span>'
  for(const b of all('[data-feature]'))b.setAttribute('aria-pressed',String(+b.dataset.feature===k))
 }
 feature(0)
 for(const b of all('[data-feature]'))b.onclick=()=>feature(+b.dataset.feature)
 get('.ax-primary').onclick=()=>play(featured)
 get('.ax-friend').onclick=()=>room(featured)
 const cards=[...all('.list .card')]
 for(const b of cards){
  const i=+b.dataset.game
  const [name]=games[i]
  const best=Number.isFinite(records[i])?'Best '+records[i]:''
  b.innerHTML=`${cover(i,true)}<span class="ax-title">${name}</span>`+(best?'<small>'+best+'</small>':'')
  b.title=titles[i]+' Play now'
  b.onpointerdown=e=>{if(e.isPrimary&&e.pointerType==='touch')b.classList.add('ax-pressed')}
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>b.classList.remove('ax-pressed')
  b.setAttribute('aria-label',name+' · '+titles[i]+' '+best+' Play now')
 }
 const input=/** @type {HTMLInputElement} */(get('.ax-find input'))
 let category='All'
 const filters=get('.ax-filters')
 const groups=['All','Board','Puzzle','Arcade','Strategy','Reflex','Memory','Racing']
 filters.innerHTML=groups.map(group=>`<button>${group}</button>`).join('')
 function filter(){
  const search=input.value.trim().toLowerCase()
  let found=0
  for(const b of cards){
   const [title,,type]=games[+b.dataset.game]
   const terms=+b.dataset.game===13?title+' bike motorcycle racing velocity x':title
   b.hidden=!((category==='All'||category===type)&&terms.toLowerCase().includes(search))
   if(!b.hidden)found++
  }
  for(const b of all('.ax-filters button'))b.setAttribute('aria-pressed',String(category===b.textContent))
  get('.ax-empty').hidden=found>0
  get('.ax-heading h2').textContent=search?found+' results':category==='All'?'All games':category+' games'
  get('.ax-hero').hidden=!!search||category!=='All'
  header.classList.toggle('ax-searching',!!search||category!=='All')
  for(const e of all('.ax-rail,.ax-resume'))e.hidden=!!search||category!=='All'
 }
 for(const b of all('.ax-filters button'))b.onclick=()=>{category=b.textContent;filter()}
 input.oninput=filter
 input.onkeydown=e=>{if(e.key==='Enter'&&cards.filter(b=>!b.hidden).length===1)cards.find(b=>!b.hidden).click()}
 const saved=[]
 try{
  const item=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
  if(item('ludo.match.v1')?.pieces)saved.push(0)
  if(savedMatch(item('gameweplay.ladders.v1')))saved.push(10)
  if(item('miniplay.2048.v1')?.cells?.length===16)saved.push(2)
  if(item('miniplay.brick.v1')?.snap)saved.push(4)
  if(Object.values(item('gameweplay.arrow-escape.v1')?.runs||{}).some(r=>r?.removed?.length))saved.push(11)
  if(item('gameweplay.chess.match.v1')?.moves?.length)saved.push(12)
 }catch{}
 const rank=rounds.map((r,i)=>({...r,i})).filter(r=>r.played).sort((a,b)=>b.played-a.played)
 function mini(i,label,action){
  const b=document.createElement('button')
  b.className='ax-mini'
  b.innerHTML=`${cover(i)}<span>${games[i][0]}<small>${label}</small></span>${svg('next')}`
  b.onclick=action
  return b
 }
 function rail(title,ids,verb){
  if(!ids.length)return
  const row=document.createElement('section')
  row.className='ax-rail'
  row.innerHTML=`<h2>${title}</h2><div></div>`
  ids.forEach(i=>row.lastElementChild.append(mini(i,verb(i),()=>play(i))))
  root.insertBefore(row,first)
 }
 const roomGames=[0,12,11,10,13]
 get('.ax-social h2 button').onclick=social
 for(const i of roomGames)get('.ax-social div').append(mini(i,'',()=>room(i)))
 const resume=recent.find(i=>saved.includes(i))??saved[0]
 const quick=get('.ax-resume')
 const daily=get('.ax-daily')
 daily.innerHTML=svg('bolt')+'<span>Daily challenge<small>'+done.length+' / 3 complete</small></span>'+svg('next')
 if(resume!=null)quick.append(mini(resume,'Continue playing',()=>play(resume)))
 else{
  const pick=tasks.find(i=>!done.includes(i))??quest
  quick.append(mini(pick,'Today’s pick',()=>play(pick)))
 }
 if(saved.length>1)rail('More saved games',saved.filter(i=>i!==resume),()=> 'Continue playing')
 rail('Recently played',recent.slice(0,3),i=>games[i][2])
 if(rank.length)rail('Popular on this device',rank.slice(0,3).map(r=>r.i),i=>rounds[i].played+' completed')
 const recommended=games.map((_,i)=>i).filter(i=>!recent.slice(0,3).includes(i)).sort((a,b)=>Number(games[b][2]===games[rank[0]?.i]?.[2])-Number(games[a][2]===games[rank[0]?.i]?.[2])||rounds[a].played-rounds[b].played)
 rail('Recommended for you',recommended.slice(0,3),i=>titles[i])
 function panel(title){
  const d=document.createElement('dialog')
  d.className='ax-panel'
  d.setAttribute('aria-label',title)
  d.innerHTML=`<header><h2>${title}</h2><button aria-label="Close">${svg('close')}</button></header>`
  d.querySelector('button').onclick=()=>d.close()
  d.onclose=()=>d.remove()
  document.body.append(d)
  return d
 }
 function add(d,html){d.insertAdjacentHTML('beforeend',html)}
 function action(d,label,run){
  const b=document.createElement('button')
  b.className='ax-option';b.textContent=label;b.onclick=run;d.append(b)
  return b
 }
 function challenges(){
  const d=panel('Daily challenges')
  add(d,`<progress max="3" value="${done.length}" aria-label="Completed challenges"></progress><p>${done.length} of 3 complete. Finish one round per game. New choices at midnight UTC.</p>`)
  for(const i of tasks){
   const completed=done.includes(i)
   const b=mini(i,(completed?'✓ Earned ':'Play for ')+(i===quest?30:20)+' XP',()=>{d.close();play(i)})
   d.append(b)
   if(!completed)action(d,'Swap '+games[i][0],()=>{d.close();swap(i);refresh();get('.ax-daily').click()})
  }
  d.showModal()
 }
 // Rewards affect only the hub. Boards keep their own settings and artwork.
 const styles=['Cloud Terrace','Lavender dawn','Golden hour','Festival lights']
 function decorate(id){
  root.dataset.terrace=String(id)
  card.dataset.frame=String(id)
 }
 const selected=read('look',0)
 decorate(Number.isInteger(selected)&&selected>=0&&selected<Math.min(level,styles.length)?selected:0)
 function collection(){
  const d=panel('Customise your terrace')
  add(d,'<p>Unlock a new sky and profile frame with each level. Your games stay the same.</p>')
  styles.forEach((name,i)=>{
   const b=action(d,name+(i>=level?' · Level '+(i+1):''),()=>{
    write('look',i);decorate(i);feature(0);d.close();window.scrollTo(0,0)
   })
   b.dataset.look=String(i);b.disabled=i>=level
   b.setAttribute('aria-pressed',String(root.dataset.terrace===String(i)))
  })
  d.showModal()
 }
 const scoreGames=[1,2,3,4,7,8,9,11]
 const valid=n=>Number.isSafeInteger(n)&&n>0
 const hasScore=i=>valid(records[i])
 const lower=i=>i===7||i===8
 const score=(i,n)=>n+(i===7?' ms':i===8?' moves':i===11?' levels':' pts')
 function shareBest(previous,i){
  previous.close()
  const d=panel('Challenge a friend'),url=new URL('./',location.href)
  url.searchParams.set('beat',i+'-'+records[i])
  const text=games[i][0]+' · Can you beat '+score(i,records[i])+' on GameWePlay?'
  add(d,`<h3>${text}</h3><p>Share this personal best. Your name is not included.</p>`)
  const field=document.createElement('input')
  field.readOnly=true;field.value=url.href;field.setAttribute('aria-label','Challenge link')
  field.onclick=()=>field.select();d.append(field)
  const copy=action(d,'Copy link',async()=>{
   try{await navigator.clipboard.writeText(url.href);copy.textContent='Copied ✓'}
   catch{field.select();copy.textContent='Select and copy the link above'}
  })
  if(navigator.share)action(d,'Share…',async()=>{
   try{await navigator.share({text,url:url.href})}catch{}
  })
  action(d,'Open WhatsApp',()=>window.open('https://wa.me/?text='+encodeURIComponent(text+' '+url.href),'_blank','noopener,noreferrer'))
  d.showModal()
 }
 const entries=read('scores',[])
 const scores=Array.isArray(entries)?entries.filter(r=>r&&scoreGames.includes(r.i)&&valid(r.n)&&typeof r.name==='string').slice(0,60):[]
 function leaderboard(){
  const d=panel('Friends leaderboard')
  add(d,'<p>Personal bests and challenge links you saved on this device. Shared scores are unverified.</p>')
  for(const i of scoreGames){
   const rows=scores.filter(r=>r.i===i)
   if(hasScore(i))rows.push({name:'You',n:records[i]})
   if(!rows.length)continue
   add(d,'<h3>'+games[i][0]+'</h3>')
   rows.sort((a,b)=>lower(i)?a.n-b.n:b.n-a.n).forEach((r,k)=>{
    const b=action(d,(k+1)+'. '+r.name+' · '+score(i,r.n),()=>{d.close();play(i)})
    b.title='Play '+games[i][0]
   })
  }
  if(scores.length)action(d,'Clear saved friend scores',()=>{
   if(confirm('Clear shared scores from this device?')){scores.length=0;write('scores',scores);d.close();leaderboard()}
  })
  d.showModal()
 }
 function incoming(){
  const url=new URL(location.href),v=url.searchParams.get('beat')
  if(v===null)return
  url.searchParams.delete('beat')
  window.history.replaceState(window.history.state,'',url.href)
  if(!/^\d{1,2}-\d{1,16}$/.test(v))return
  const [i,n]=v.split('-').map(Number)
  if(!scoreGames.includes(i)||!valid(n))return
  const d=panel('Friend challenge')
  add(d,`<h3>${games[i][0]} · Beat ${score(i,n)}</h3><p>${lower(i)?'Lower':'Higher'} is better. ${hasScore(i)?'Your best is '+score(i,records[i])+'.':''}</p>`)
  d.append(mini(i,'Play challenge',()=>{
   write('target',{i,n,at:Date.now()});d.close();play(i)
  }))
  const field=document.createElement('input')
  field.placeholder='Friend nickname';field.maxLength=24;field.setAttribute('aria-label',field.placeholder);d.append(field)
  action(d,'Save on my leaderboard',()=>{
   const name=field.value.trim()
   if(!name){field.focus();return}
   const old=scores.find(r=>r.name===name&&r.i===i)
   if(old)old.n=lower(i)?Math.min(n,old.n):Math.max(n,old.n)
   else scores.unshift({name,i,n})
   write('scores',scores.slice(0,60));d.close();leaderboard()
  })
  d.showModal()
 }
 // A local four-player bracket, played through the existing private rooms.
 function cup(){
  const d=panel('Weekly Ludo cup'),week=Math.floor((Date.now()/86400000+3)/7)
  const state=read('cup',null)
  add(d,'<p>Host a four-player bracket on this device. Play each match in a private room, then tap the winner here. Resets Monday UTC.</p>')
  if(state?.week!==week||!Array.isArray(state.names)||state.names.length!==4||!Array.isArray(state.winners)){
   const fields=Array.from({length:4},(_,k)=>{
    const f=document.createElement('input')
    f.placeholder='Player '+(k+1);f.setAttribute('aria-label',f.placeholder);f.maxLength=24
    if(!k)f.value=card.querySelector('strong').textContent
    d.append(f);return f
   })
   const start=action(d,'Create bracket',()=>{
    const names=fields.map(f=>f.value.trim())
    if(names.includes('')||new Set(names).size!==4){start.textContent='Enter four distinct names';return}
    write('cup',{week,names,winners:[]});d.close();cup()
   })
  }else{
   const {names,winners}=state
   for(let k=0;k<3;k++){
    if(k===2&&winners.length<2)break
    add(d,'<h3>'+(k===2?'Final':'Semi-final '+(k+1))+'</h3>')
    for(const name of k===2?winners.slice(0,2):names.slice(2*k,2*k+2)){
     const b=action(d,(winners[k]===name?'🏆 ':'')+name,()=>{
      winners[k]=name;write('cup',state);d.close();cup()
     })
     b.disabled=k!==winners.length
    }
   }
   if(winners.length<3)d.append(mini(0,'Open private room',()=>{d.close();room(0)}))
   if(winners.length)action(d,'Undo last result',()=>{winners.pop();write('cup',state);d.close();cup()})
   action(d,'Reset bracket',()=>{if(confirm('Reset this week’s bracket?')){write('cup',null);d.close();cup()}})
  }
  d.showModal()
 }
 function social(){
  const d=panel('Play with friends')
  d.classList.add('ax-gallery')
  d.autofocus=true
  const bar=d.querySelector('header'),back=bar.querySelector('button')
  back.innerHTML=svg('next')
  bar.after(bar.querySelector('h2'))
  add(bar,'<span class="ax-pad" aria-hidden="true"></span>GameWePlay')
  add(d,`<div class="ax-modes" role="group" aria-label="Room type">
   <button aria-pressed="true">Create room</button><button aria-pressed="false">Join room</button></div>
   <h3>Pick a game</h3><div class="ax-gallery-grid"></div>
   <div class="ax-gallery-voice">${svg('mic')}<span>Voice chat in every room</span></div>`)
  let join=false
  const modes=d.querySelectorAll('.ax-modes button')
  modes.forEach((b,i)=>b.addEventListener('click',()=>{
   join=i===1
   modes.forEach(option=>option.setAttribute('aria-pressed',String(b===option)))
  }))
  const grid=d.querySelector('.ax-gallery-grid')
  for(const i of roomGames){
   const b=document.createElement('button')
   b.className='ax-mini'
   b.dataset.game=String(i)
   b.innerHTML=`<span class="ax-gallery-art" aria-hidden="true"></span><strong>${games[i][0]}</strong><small>${i===12?'2':'2–4'} players</small>`
   b.onclick=()=>{d.close();room(i,join)}
   grid.append(b)
  }
  add(d,'<h3>Room results</h3>')
  const matches=history.filter(r=>r.size>1)
  if(!matches.length)add(d,'<p>Finish a private match to see your placing here.</p>')
  matches.slice(0,8).forEach(r=>add(d,`<div class="ax-line">${games[r.i][0]}<strong>${r.place?'#'+r.place+' of '+r.size:r.outcome}</strong></div>`))
  const pairs=matches.filter(r=>r.size===2&&typeof r.opponent==='string')
  if(pairs.length)add(d,'<h3>Head to head</h3><p>By nickname in your last 30 rounds. Tap to open a rematch room.</p>')
  for(const name of new Set(pairs.map(r=>r.opponent))){
   for(const i of roomGames){
    const rounds=pairs.filter(r=>r.opponent===name&&r.i===i)
    if(!rounds.length)continue
    const wins=rounds.filter(r=>r.place===1).length
    const losses=rounds.filter(r=>r.outcome==='Loss').length
    action(d,games[i][0]+' · You '+wins+' – '+losses+' '+name,()=>{d.close();room(i)})
   }
  }
  add(d,'<h3>Challenge a friend</h3>')
  for(const i of scoreGames)if(hasScore(i))action(d,games[i][0]+' · '+score(i,records[i]),()=>shareBest(d,i))
  if(!scoreGames.some(hasScore))add(d,'<p>Set a personal best to share a score challenge.</p>')
  action(d,'Friends leaderboard',()=>{d.close();leaderboard()})
  action(d,'Weekly Ludo cup',()=>{d.close();cup()})
  d.showModal()
 }
 function progress(){
  const d=panel('Your progress')
  add(d,`<div class="ax-line"><strong>Level ${level}</strong>${xp} XP</div><progress aria-label="Level progress" max="100" value="${xp%100}"></progress>
   <p>10 XP per completed round, plus 15 for a win. ${100-xp%100} XP to the next level.</p>
   <h3>Daily challenges</h3>`)
  action(d,done.length+' / 3 complete · View challenges',()=>{d.close();challenges()})
  action(d,'Customise your terrace',()=>{d.close();collection()})
  const date=new Date(day*86400000),month=date.getUTCMonth(),number=date.getUTCDate()
  if((month===11&&number>=24)||(month===0&&number<=7)){
   add(d,'<h3>Festival of lights</h3><p>Complete today’s three challenges to try Festival lights on your homepage. Available 24 December to 7 January.</p>')
   if(done.length===3)action(d,'Preview festival colours',()=>{decorate(3);feature(0);d.close();window.scrollTo(0,0)})
  }
  add(d,'<h3>Personal bests</h3>')
  const target=read('target',null)
  if(target&&scoreGames.includes(target.i)&&valid(target.n)){
   const {i,n,at}=target
   const result=history.find(r=>r.i===i&&r.at>=at&&Number.isSafeInteger(r.score))
   let text='Beat '+score(i,n)
   if(result){
    const won=lower(i)?result.score<n:result.score>n
    text=(won?'Challenge won':'Your round')+' · '+score(i,result.score)+' vs '+score(i,n)
   }
   d.append(mini(i,text,()=>{d.close();play(i)}))
   action(d,'Dismiss challenge',()=>{write('target',null);d.close();progress()})
  }
  for(const i of scoreGames)if(hasScore(i))d.append(mini(i,'Best '+score(i,records[i])+' · Challenge a friend',()=>shareBest(d,i)))
  if(!scoreGames.some(hasScore))add(d,'<p>Finish a scored game to set a personal best.</p>')
  add(d,'<h3>Achievements</h3><div class="ax-awards">'+badges.map(([name,n,max])=>`<div data-earned="${n>=max}">${svg('cup')}<b>${name}</b><small>${Math.min(n,max)} / ${max}</small></div>`).join('')+'</div><h3>Personal leaderboard</h3><p>Your most-played games in this browser</p>')
  if(!rank.length)add(d,'<p>Complete a game to start your leaderboard.</p>')
  rank.forEach((r,k)=>add(d,`<div class="ax-line"><span>${k+1}. ${games[r.i][0]}</span><b>${r.played} played</b></div>`))
  add(d,'<h3>Recent results</h3>')
  if(!history.length)add(d,'<p>Your last 30 results will appear here.</p>')
  history.forEach(r=>add(d,`<div class="ax-line"><span>${games[r.i][0]}<small>${new Date(r.at).toLocaleDateString()}</small></span><strong>${r.outcome}${r.place?' · #'+r.place:''}</strong></div>`))
  d.showModal()
 }
 // A long-lived installed tab can cross midnight while the hub is open.
 daily.onclick=()=>{
  if(Math.floor(Date.now()/86400000)!==day){refresh();get('.ax-daily').click();return}
  challenges()
 }
 const actions={home:()=>{input.value='';category='All';filter();window.scrollTo(0,0)},games:()=>get('.ax-heading').scrollIntoView({block:'start'}),people:social,cup:progress}
 for(const b of all('[data-view]'))b.onclick=()=>actions[b.dataset.view]()
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   visible=entry.isIntersecting
   schedule()
   const atHome=entry.isIntersecting||entry.boundingClientRect.top>0
   for(const id of ['home','games'])get(`[data-view="${id}"]`).setAttribute('aria-current',String(atHome===(id==='home')))
  }
 })
 observer.observe(get('.ax-hero'))
 filter()
 incoming()
 return ()=>{observer.disconnect();clearTimeout(timer);document.removeEventListener("visibilitychange",schedule);reduced.removeEventListener("change",schedule);delete root.dataset.terrace}
}
