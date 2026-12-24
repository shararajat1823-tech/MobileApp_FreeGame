'use strict'
// Browser-only hub. The game engine owns navigation and reports completed rounds.
/**
 * @typedef {{played:number,wins:number,losses:number,run:number,best:number}} Round
 * @typedef {{i:number,at:number,place:number,size:number,outcome:string,score?:number}} MatchEntry
 * @typedef {{rounds:Round[],history:MatchEntry[],recent:number[],day:number,quest:number,bonus:number,lastDay:number,days:number,bestDays:number}} HubStats
 * @param {{root:HTMLElement,games:[string,unknown,string,...unknown[]][],profile:HubStats,play:(id:number)=>void,room:(id:number)=>void,records:Record<number,number>,savedMatch:(save:unknown)=>unknown,local:boolean,refresh:()=>void,prefs:{theme:()=>string|undefined,toggleTheme:()=>void},icon:(id:string)=>string}} options
 */
function mountArcade({root,games,profile,play,room,records,savedMatch,local,refresh,prefs,icon}){
 const get=s=>/** @type {HTMLElement} */(root.querySelector(s)), all=s=>/** @type {NodeListOf<HTMLElement>} */(root.querySelectorAll(s))
 const key=local?'gwp.test.arcade.':'gwp.arcade.'
 const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(key+k))??f}catch{return f}}
 const write=(k,v)=>{try{localStorage.setItem(key+k,JSON.stringify(v))}catch{}}
 const paths={
  home:'M3 10 12 3l9 7v10H15V14H9v6H3Z',
  games:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  people:'M14 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M8 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M16 4a3 3 0 0 1 0 6M17 14q5 0 5 6',
  cup:'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v6m-5 0h10',
  compass:'M12 3a9 9 0 1 0 .1 0M15.500 8.500l-2 5-5 2 2-5Z',
  medal:'M8 3l4 7 4-7M12 10a5.500 5.500 0 1 0 .1 0M12 13v5',
  user:'M12 3a4 4 0 1 0 .1 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2Z',
  expand:'M9 4H4v5M15 4h5v5M4 15v5h5m11-5v5h-5',
  search:'M10 3a7 7 0 1 0 .1 0M15 15l6 6', play:'M6 4 20 12 6 20Z',
  spark:'M12 2q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10Z',
  bolt:'M14 2 4 14h7l-1 8 10-13h-7Z', next:'m9 5 7 7-7 7',close:'M5 5l14 14M5 19 19 5',
  clock:'M12 3a9 9 0 1 0 .1 0M12 7v5l4 2'
 }
 // Icons that the games use too come from the page's own table.
 const svg=id=>!paths[id]?icon(id):`<svg viewBox="0 0 24 24" aria-hidden="true" fill="${id==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`
 const titles=['Race all four pawns home.','Chase apples. Dodge your tail.','Merge tiles to reach 2048.','Find every matching pair.','Clear the wall with precision.','Line up three to win.','Flag the mines. Clear the board.','Tap the moment it turns green.','Slide the tiles into order.','Hit targets and build a combo.','Climb to 100 before your rivals.','Clear a path for each arrow.']
 const {rounds,history,recent,bonus,day,quest,days,bestDays}=profile
 const total=rounds.reduce((n,r)=>n+r.played,0)
 const wins=rounds.reduce((n,r)=>n+r.wins,0)
 const xp=total*10+wins*15+bonus, level=1+Math.floor(xp/100)
 const earned=profile.lastDay===day
 const tried=rounds.filter(r=>r.played).length
 /** @type {[string,number,number,string,string][]} */
 const badges=[
  ['First finish',total,1,'flag','Complete a game'],['Explorer',tried,5,'compass','Play 5 different games'],
  ['Hat trick',wins,3,'cup','Win 3 games'],['On a roll',Math.max(...rounds.map(r=>r.best)),5,'flame','Win 5 in a row in one game'],
  ['Regular',total,25,'medal','Complete 25 games'],['Daily hero',bonus/30,5,'bolt','Finish 5 daily challenges'],
  ['Full week',bestDays,7,'calendar','Play 7 days in a row'],['All-rounder',tried,games.length,'games','Play every game'],
  ['Century',total,100,'crown','Complete 100 games']]
 // What a record counts, in the order of the games.
 const units=['','points','points','points','points','','points','ms','moves','points','','levels']
 const number=n=>n.toLocaleString('en-US')
 const amount=(i,n)=>units[i]==='levels'?'Level '+number(n):number(n)+' '+units[i]
 const record=i=>amount(i,records[i]).replace(' points','')
 const top=i=>(units[i]==='levels'?'':'Best ')+record(i)
 const plural=(n,word)=>number(n)+' '+word+(n===1?'':'s')
 // The daily challenge changes at midnight UTC.
 const left=()=>{const m=Math.max(1,Math.ceil(((day+1)*86400000-Date.now())/60000));return m<60?m+' min':Math.floor(m/60)+' h'}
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
 <section class="ax-tiles" aria-label="Today">
  <button class="ax-daily">${cover(quest)}<span><small>${svg(earned?'check':'bolt')}${earned?'Daily challenge done':'Daily challenge'}</small><b>${games[quest][0]}</b><i>${earned?'Next one':'+30 XP · ends'} in ${left()}</i></span>${svg('next')}</button>
  <button class="ax-together">${svg('people')}<span><b>Play with friends</b><i>Create a room or enter a code</i></span>${svg('next')}</button>
 </section>
 <section class="ax-heading"><h2 aria-live="polite">All games</h2></section>
 <div class="ax-filters" role="group" aria-label="Filter games"></div><div class="ax-empty" role="status" hidden>No games found. Try another name or category.</div>`)
 const previous=read('badges',null)
 const earnedNames=badges.filter(([,n,max])=>n>=max).map(([name])=>name)
 if(Array.isArray(previous)){
  const newBadges=earnedNames.filter(name=>!previous.includes(name))
  if(newBadges.length){
   const notice=document.createElement('div')
   notice.className='ax-unlock';notice.setAttribute('role','status')
   const names=newBadges.length>2?newBadges.slice(0,2).join(', ')+' and '+(newBadges.length-2)+' more':newBadges.join(' and ')
   notice.innerHTML=svg('cup')+`<span><small>${newBadges.length>1?'Achievements':'Achievement'} unlocked</small><b>${names}</b></span>`
   header.after(notice)
   setTimeout(()=>notice.remove(),5200)
  }
 }
 write('badges',earnedNames)
 const theme=get('.ax-theme')
 function showTheme(){
  const dark=prefs.theme()==='dark'
  theme.innerHTML=svg(dark?'sun':'moon')
  theme.title=dark?'Use light theme':'Use dark theme'
  theme.setAttribute('aria-label',theme.title)
 }
 showTheme()
 addEventListener('gwp-theme',showTheme)
 theme.onclick=()=>prefs.toggleTheme()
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
  const logo=i===11?b.querySelector('svg'):null
  b.innerHTML=`${cover(i)}<span class="ax-title">${name}</span><span class="ax-caption">${type}${Number.isFinite(records[i])?' · '+top(i):''}</span><span class="ax-card-note">${titles[i]}</span><span class="ax-play">${svg('play')}</span>`
  if(logo)b.append(logo)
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
  for(const e of all('.ax-rail,.ax-resume,.ax-tiles'))e.hidden=!!search||category!=='All'
 }
 for(const b of all('.ax-filters button'))b.onclick=()=>{category=b.textContent;filter()}
 input.oninput=filter
 input.onkeydown=e=>{if(e.key==='Enter'&&cards.filter(b=>!b.hidden).length===1)cards.find(b=>!b.hidden).click()}
 // Saved matches, with where the player left off.
 /** @type {[number,string][]} */
 const saved=[]
 const item=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
 try{
  const ludo=item('ludo.match.v1'),climb=/** @type {{players:{at:number}[]}|null} */(savedMatch(item('gameweplay.ladders.v1'))),merge=item('miniplay.2048.v1'),brick=item('miniplay.brick.v1')?.snap,arrows=item('gameweplay.arrow-escape.v1')
  if(ludo?.pieces)saved.push([0,plural(ludo.pieces[0].filter(n=>n===56).length,'pawn')+' home'])
  if(climb)saved.push([10,'On square '+climb.players[0].at])
  if(merge?.cells?.length===16&&merge.score>0)saved.push([2,number(merge.score)+' points'])
  if(brick)saved.push([4,'Level '+brick.level+' · '+number(brick.score)+' points'])
  const run=Object.entries(arrows?.runs||{}).find(([,r])=>r?.removed?.length)
  if(run)saved.push([11,'Level '+run[0]])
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
 const resume=new Map(saved.slice(0,3))
 rail('Continue playing',[...resume.keys()],i=>resume.get(i),get('.ax-resume'))
 // No game appears in two rows.
 const again=recent.filter(i=>!resume.has(i)).slice(0,3)
 rail('Recently played',again,i=>Number.isFinite(records[i])?top(i):games[i][2])
 const favourites=rank.map(r=>r.i).filter(i=>!resume.has(i)&&!again.includes(i)).slice(0,3)
 rail('Your most played',favourites,i=>plural(rounds[i].played,'game')+' completed')
 const recommended=games.map((_,i)=>i).filter(i=>!resume.has(i)&&!again.includes(i)&&!favourites.includes(i)).sort((a,b)=>Number(games[b][2]===games[rank[0]?.i]?.[2])-Number(games[a][2]===games[rank[0]?.i]?.[2])||rounds[a].played-rounds[b].played)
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
  const matches=history.filter(r=>r.size)
  if(!matches.length)add(d,'<p>Finish a private match to see your placing here.</p>')
  matches.slice(0,8).forEach(r=>add(d,`<div class="ax-line">${games[r.i][0]}<strong>${r.place?'#'+r.place+' of '+r.size:r.outcome+' · '+r.size+' players'}</strong></div>`))
  d.showModal()
 }
 function progress(){
  const d=panel('Your progress')
  add(d,`<div class="ax-level"><span class="ax-ring" role="progressbar" aria-label="Level progress" aria-valuenow="${xp%100}" style="--p:${xp%100}"><b>${level}</b></span><div><strong>Level ${level}</strong><small>${number(xp)} XP · ${100-xp%100} XP to level ${level+1}</small></div></div>
   <p>10 XP for every completed game, 15 more for a win, 30 for the daily challenge.</p>
   <dl class="ax-numbers"><div><dt>Completed</dt><dd>${number(total)}</dd></div><div><dt>Wins</dt><dd>${number(wins)}</dd></div><div><dt>Day streak</dt><dd>${days}</dd></div><div><dt>Longest</dt><dd>${bestDays}</dd></div></dl>
   <h3>Daily challenge</h3><p>Complete one round of ${games[quest][0]} today. Resets at midnight UTC.</p>`)
  d.append(mini(quest,earned?'Completed · 30 XP earned':'Play for 30 bonus XP',()=>{d.close();play(quest)}))
  add(d,'<h3>Achievements</h3><div class="ax-awards">'+badges.map(([name,n,max,id,task])=>`<div data-earned="${n>=max}">${svg(n>=max?id:'lock')}<b>${name}</b><small>${n>=max?task:Math.min(n,max)+' / '+max+'<br>'+task}</small></div>`).join('')+'</div>')
  const best=games.map((_,i)=>i).filter(i=>Number.isFinite(records[i]))
  add(d,'<h3>Personal records</h3>'+(best.length?'':'<p>Set a score to see it here.</p>'))
  best.forEach(i=>add(d,`<div class="ax-line"><span>${games[i][0]}</span><strong>${amount(i,records[i])}</strong></div>`))
  add(d,'<h3>Most played</h3>'+(rank.length?'':'<p>Complete a game to start this list.</p>'))
  rank.forEach((r,k)=>add(d,`<div class="ax-line"><span>${k+1}. ${games[r.i][0]}${r.best>1?`<small>Best run: ${r.best} wins in a row</small>`:''}</span><b>${r.played} played</b></div>`))
  add(d,'<h3>Recent results</h3>')
  if(!history.length)add(d,'<p>Your last 30 results will appear here.</p>')
  history.forEach(r=>add(d,`<div class="ax-line"><span>${games[r.i][0]}<small>${new Date(r.at).toLocaleDateString()}${r.score&&units[r.i]?' · '+amount(r.i,r.score):''}</small></span><strong data-outcome="${r.outcome}">${r.place?'#'+r.place+' of '+r.size:r.outcome}</strong></div>`))
  add(d,'<p>Everything here is saved in this browser only.</p>')
  d.showModal()
 }
 // A long-lived installed tab can cross midnight while the hub is open.
 get('.ax-together').onclick=social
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
 return ()=>{observer.disconnect();removeEventListener('gwp-theme',showTheme)}
}