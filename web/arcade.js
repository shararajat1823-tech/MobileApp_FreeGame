'use strict'
// Browser-only hub. The game engine owns navigation and reports completed rounds.
/**
 * @typedef {{played:number,wins:number,losses:number}} Round
 * @typedef {{i:number,at:number,place:number,size:number,outcome:string}} MatchEntry
 * @typedef {{rounds:Round[],history:MatchEntry[],recent:number[],day:number,quest:number,bonus:number,lastDay:number}} HubStats
 * @param {{root:HTMLElement,games:[string,unknown,string,...unknown[]][],profile:HubStats,play:(id:number)=>void,room:(id:number)=>void,records:Record<number,number>,savedMatch:(save:unknown)=>unknown,local:boolean,refresh:()=>void}} options
 */
function mountArcade({root,games,profile,play,room,records,savedMatch,local,refresh}){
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
  bolt:'M14 2 4 14h7l-1 8 10-13h-7Z', next:'m9 5 7 7-7 7',close:'M5 5l14 14M5 19 19 5',
  clock:'M12 3a9 9 0 1 0 .1 0M12 7v5l4 2'
 }
 const svg=id=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="${id==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`
 const titles=['Race all four pawns home.','Chase apples. Dodge your tail.','Merge tiles to reach 2048.','Find every matching pair.','Clear the wall with precision.','Line up three to win.','Flag the mines. Clear the board.','Tap the moment it turns green.','Slide the tiles into order.','Hit targets and build a combo.','Climb to 100 before your rivals.','Clear a path for each arrow.']
 const {rounds,history,recent,bonus,day,quest}=profile
 const total=rounds.reduce((n,r)=>n+r.played,0)
 const wins=rounds.reduce((n,r)=>n+r.wins,0)
 const xp=total*10+wins*15+bonus, level=1+Math.floor(xp/100)
 const earned=profile.lastDay===day
 /** @type {[string,number,number][]} */
 const badges=[['First finish',total,1],['Explorer',rounds.filter(r=>r.played).length,5],['Hat trick',wins,3],['Regular',total,25],['All-rounder',rounds.filter(r=>r.played).length,games.length],['Daily hero',bonus/30,5]]
 const cover=i=>`<span aria-hidden="true" class="ax-cover" style="--x:${i%3*50}%;--y:${Math.floor(i/3)*100/3}%"></span>`
 const nav=[['home','Discover'],['games','Games'],['people','Friends'],['cup','Progress'],['user','Profile']]
 const header=get('header'),card=get('.player-card'),list=get('.list')
 header.classList.add('ax-header')
 header.querySelector('small').remove()
 header.insertAdjacentHTML('beforeend',`<label class="ax-find">${svg('search')}<input type="search" autocomplete="off" placeholder="Search games" aria-label="Search games"></label><button class="ax-theme"></button>${document.fullscreenEnabled?`<button class="ax-full" aria-label="Toggle fullscreen" title="Toggle fullscreen">${svg('expand')}</button>`:''}`)
 card.querySelector('em').textContent='Lv. '+level
 header.append(card)
 const mount=get('[data-gwp-install]')
 const first=mount.previousElementSibling?.matches('.gwp-old-app')?mount.previousElementSibling:mount
 root.insertBefore(first,list)
 header.insertAdjacentHTML('afterend',`<nav class="ax-nav" aria-label="Game hub">${nav.map(([id,title])=>`<button data-view="${id}">${svg(id)}${title}</button>`).join('')}</nav>
 <section class="ax-hero" aria-label="Featured game">
  <div class="ax-visual"></div><div class="ax-copy">
  <span class="ax-label">${svg('spark')}Featured game</span><h2>Ludo</h2>
  <span class="ax-desc"></span>
  <div class="ax-actions"><button class="ax-primary">${svg('play')} Play now</button><button class="ax-friend" aria-label="Play with friends">${svg('people')}<span>Play with friends</span></button></div></div>
  <div class="ax-dots">${[0,10,11].map((i,k)=>`<button aria-label="Feature ${games[i][0]}" data-feature="${k}"></button>`).join('')}</div>
 </section>
 <section class="ax-resume"></section>
 <section class="ax-heading"><h2>All games</h2><button class="ax-daily">${svg('bolt')}${earned?'Daily complete':'Daily challenge'} ${svg('next')}</button></section>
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
 applyTheme(read('theme','dark')==='light'?'light':'dark')
 theme.onclick=()=>{const v=document.documentElement.dataset.hubTheme==='dark'?'light':'dark';write('theme',v);applyTheme(v)}
 if(get('.ax-full'))get('.ax-full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{get('.ax-full').hidden=true}
 }
 let featured=0
 function feature(k){
  featured=[0,10,11][k]
  const i=featured
  get('.ax-hero h2').textContent=games[i][0]
  get('.ax-hero').dataset.featured=String(i)
  get('.ax-desc').textContent=i===0?'Roll the dice and race your friends home.':titles[i]
  get('.ax-visual').innerHTML=i?cover(i):'<img alt="" fetchpriority="high" src="./banner.webp">'
  get('.ax-friend').hidden=i===11
  for(const b of all('[data-feature]'))b.setAttribute('aria-pressed',String(+b.dataset.feature===k))
 }
 feature(0)
 for(const b of all('[data-feature]'))b.onclick=()=>feature(+b.dataset.feature)
 get('.ax-primary').onclick=()=>play(featured)
 get('.ax-friend').onclick=()=>room(featured)
 const cards=[...all('.list .card')]
 for(const b of cards){
  const i=+b.dataset.game
  const [name,,type]=games[i]
  const icon=i===11?b.querySelector('svg'):null
  b.innerHTML=`${cover(i)}<span class="ax-title">${name}</span><span class="ax-caption">${type}${Number.isFinite(records[i])?' · Best '+records[i]:''}</span><span class="ax-card-note">${titles[i]}</span><span class="ax-play">${svg('play')}</span>`
  if(icon)b.append(icon)
  b.title=titles[i]+' Play now'
  b.setAttribute('aria-label',name+' · '+titles[i]+' Play now')
 }
 const input=/** @type {HTMLInputElement} */(get('.ax-find input'))
 let category='All'
 const filters=get('.ax-filters')
 const groups=['All','Board','Puzzle','Arcade','Strategy','Reflex','Memory']
 filters.innerHTML=groups.map(group=>`<button>${group}</button>`).join('')
 function filter(){
  const search=input.value.trim().toLowerCase()
  let found=0
  for(const b of cards){
   const [title,,type]=games[+b.dataset.game]
   b.hidden=!((category==='All'||category===type)&&title.toLowerCase().includes(search))
   if(!b.hidden)found++
  }
  for(const b of all('.ax-filters button'))b.setAttribute('aria-pressed',String(category===b.textContent))
  list.classList.toggle('ax-filtered',category!=='All'||!!search)
  get('.ax-empty').hidden=found>0
  get('.ax-heading h2').textContent=search?found+' results':category==='All'?'All games':category+' games'
  get('.ax-hero').hidden=!!search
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
 }catch{}
 const rank=rounds.map((r,i)=>({...r,i})).filter(r=>r.played).sort((a,b)=>b.played-a.played)
 function mini(i,label,action){
  const b=document.createElement('button')
  b.className='ax-mini'
  b.innerHTML=`${cover(i)}<span>${games[i][0]}<small>${label}</small></span>${svg('next')}`
  b.onclick=action
  return b
 }
 function rail(title,ids,verb,where){
  if(!ids.length)return
  const row=document.createElement('section')
  row.className='ax-rail'
  row.innerHTML=`<h2>${title}</h2><div></div>`
  ids.forEach(i=>row.lastElementChild.append(mini(i,verb(i),()=>play(i))))
  if(where)where.append(row);else root.insertBefore(row,first)
 }
 rail('Continue playing',saved.slice(0,3),()=> 'Saved game',get('.ax-resume'))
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
 function social(){
  const d=panel('Play with friends')
  add(d,'<p>Create a private room or join with a code. Invite friends using a link. Connected players appear in the lobby.</p>')
  for(const i of [0,10])d.append(mini(i,'Create or join room',()=>{d.close();room(i)}))
  add(d,'<h3>Room results</h3>')
  const matches=history.filter(r=>r.place)
  if(!matches.length)add(d,'<p>Finish a private match to see your placing here.</p>')
  matches.slice(0,8).forEach(r=>add(d,`<div class="ax-line">${games[r.i][0]}<strong>#${r.place} of ${r.size}</strong></div>`))
  d.showModal()
 }
 function progress(){
  const d=panel('Your progress')
  add(d,`<div class="ax-line"><strong>Level ${level}</strong>${xp} XP</div><progress aria-label="Level progress" max="100" value="${xp%100}"></progress>
   <p>10 XP per completed round, plus 15 for a win. ${100-xp%100} XP to the next level.</p>
   <h3>Daily challenge</h3><p>Complete one round of ${games[quest][0]} today. Resets at midnight UTC.</p>`)
  d.append(mini(quest,earned?'Completed · 30 XP earned':'Play for 30 bonus XP',()=>{d.close();play(quest)}))
  add(d,'<h3>Achievements</h3><div class="ax-awards">'+badges.map(([name,n,max])=>`<div data-earned="${n>=max}">${svg('cup')}<b>${name}</b><small>${Math.min(n,max)} / ${max}</small></div>`).join('')+'</div><h3>Personal leaderboard</h3><p>Your most-played games in this browser</p>')
  if(!rank.length)add(d,'<p>Complete a game to start your leaderboard.</p>')
  rank.forEach((r,k)=>add(d,`<div class="ax-line"><span>${k+1}. ${games[r.i][0]}</span><b>${r.played} played</b></div>`))
  add(d,'<h3>Recent results</h3>')
  if(!history.length)add(d,'<p>Your last 30 results will appear here.</p>')
  history.forEach(r=>add(d,`<div class="ax-line"><span>${games[r.i][0]}<small>${new Date(r.at).toLocaleDateString()}</small></span><strong>${r.outcome}${r.place?' · #'+r.place:''}</strong></div>`))
  d.showModal()
 }
 // A long-lived installed tab can cross midnight while the hub is open.
 get('.ax-daily').onclick=()=>{
  if(Math.floor(Date.now()/86400000)!==day){refresh();return}
  progress()
 }
 const actions={home:()=>{input.value='';category='All';filter();window.scrollTo(0,0)},games:()=>get('.ax-heading').scrollIntoView({block:'start'}),people:social,cup:progress,user:()=>card.click()}
 for(const b of all('[data-view]'))b.onclick=()=>actions[b.dataset.view]()
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   const atHome=entry.isIntersecting||entry.boundingClientRect.top>0
   for(const id of ['home','games'])get(`[data-view="${id}"]`).setAttribute('aria-current',String(atHome===(id==='home')))
  }
 })
 observer.observe(get('.ax-hero'))
 filter()
 return ()=>observer.disconnect()
}