// Run: node --test tests/web/climb-engine.test.js
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{test}=require('node:test')
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../../web/index.html'),'utf8')
const source=html.slice(html.indexOf('// CLIMB-ENGINE-START'),html.indexOf('// CLIMB-ENGINE-END'))
const {climbDie,climbOutcome,climbCommit,climbNext,climbReadSave,climbBoardRoutes,ladderPosition}=new Function(source+';return {climbDie,climbOutcome,climbCommit,climbNext,climbReadSave,climbBoardRoutes,ladderPosition}')()
const ladders=[[2,38],[6,27],[9,31],[36,56],[41,80],[54,88],[64,95]],snakes=[[96,77],[92,51],[79,59],[55,26],[53,34],[48,13],[42,21],[24,4],[99,43]],expected=new Map([...ladders,...snakes])
const mk=(n=2,cpu=false)=>({cpu,turn:0,die:0,ms:0,players:Array.from({length:n},(_,i)=>({name:'Player '+(i+1),color:i,at:0,up:0,down:0,rolls:0}))})
test('only snake rolls get a 40% chance of one extra draw before display',()=>{
 for(const [values,expectedRoll] of [[[0,.399,.5],4],[[0,.4],1],[[0,.1,0],1],[[.5],4]]){
  assert.equal(climbDie(23,()=>values.shift()),expectedRoll)
  assert.equal(values.length,0)
 }
})
test('all 600 valid square/die combinations obey exact finish, routes, overshoot and bonus rules',()=>{
 for(let start=0;start<100;start++)for(let roll=1;roll<=6;roll++){
  const target=start+roll,at=target>100?start:(expected.get(target)??target),m=climbOutcome(start,roll)
  assert.deepEqual(m,{target,at,overshoot:target>100,route:target>100||at===target?null:at>target?'up':'down',extra:target<=100&&roll===6&&at!==100,won:at===100},start+' + '+roll)
 }
})
test('all seven ladders climb, all nine snakes slide, with matching geometry endpoints and finite path samples',()=>{
 const routes=climbBoardRoutes()
 assert.equal(routes.size,expected.size)
 for(const [from,to] of expected){
  const r=routes.get(from),a=ladderPosition(from),b=ladderPosition(to)
  assert.equal(r.to,to);assert.deepEqual({x:r.x,y:r.y},a)
  if(to>from){assert.deepEqual({x:r.u,y:r.v},b);assert(r.steps>=1)}
  else {assert(r.len>0);assert.deepEqual(r.curve.getPointAtLength(0),a);assert.deepEqual(r.curve.getPointAtLength(r.len),b)
   for(let i=0;i<=100;i++){const p=r.curve.getPointAtLength(r.len*i/100);assert(Number.isFinite(p.x)&&Number.isFinite(p.y))}
  }
 }
 assert.equal(new Set([...expected].flat()).size,expected.size*2)
 assert.equal(climbOutcome(98,1).at,43)
 const board=Array.from({length:100},(_,i)=>ladderPosition(i+1))
 assert.equal(new Set(board.map(p=>p.x+','+p.y)).size,100)
 assert.deepEqual(board[0],{x:65,y:1709});assert.deepEqual(board[99],{x:65,y:107})
})
test('snakes and ladders leave clearance between routes',()=>{
 const paths=[]
 for(const [from,r] of climbBoardRoutes()){
  const points=Array.from({length:121},(_,i)=>{
   const t=i/120
   return r.curve?r.curve.getPointAtLength(t*r.len):{x:r.x+t*(r.u-r.x),y:r.y+t*(r.v-r.y)}
  })
  for(const other of paths){
   const clear=points.every(p=>other.points.every(q=>(p.x-q.x)**2+(p.y-q.y)**2>48**2))
   assert(clear,'routes '+from+' and '+other.from+' are too close')
  }
  paths.push({from,points})
 }
})
test('each snake keeps its own design and only the 99 to 43 route uses the Ruby Emperor',()=>{
 const routes=climbBoardRoutes(),heads=[96,55,79,99,92,53,24,42,48]
 assert.equal(new Set(heads.map(n=>routes.get(n).base)).size,snakes.length)
 heads.forEach((from,skin)=>{
  const r=routes.get(from)
  assert.equal(r.skin,skin,'Wrong design on '+from)
  assert.equal(r.ruby,from===99)
 })
})
test('five removed snake heads are ordinary squares, including resumed pending rolls',()=>{
 for(const at of [89,86,43,32,15]){
  for(let roll=1;roll<=6;roll++){
   const move=climbOutcome(at-roll,roll)
   assert.equal(move.at,at);assert.equal(move.route,null);assert.equal(move.extra,roll===6)
  }
  const s=mk();s.players[0].at=at-1;s.die=1
  const restored=climbReadSave(JSON.parse(JSON.stringify(s)))
  assert.equal(climbCommit(restored,0,1,0).at,at)
  assert.equal(restored.players[0].down,0)
  assert.equal(restored.players[0].rolls,1)
 }
})
test('pending rolls commit one time, including duplicate callbacks and consecutive sixes',()=>{
 const s=mk();s.die=6
 assert.equal(climbCommit(s,0,6,0).at,27)
 assert.equal(s.players[0].up,1);assert.equal(s.players[0].rolls,1);assert.equal(s.turn,0)
 assert.equal(climbCommit(s,0,6,0),null)
 s.die=6;assert.equal(climbCommit(s,0,6,0),null,'stale callback from earlier six')
 assert.equal(climbCommit(s,0,6,1).at,33)
 assert.equal(s.players[0].rolls,2);assert.equal(s.die,0)
})
test('2/3/4-player rounds and CPU rounds cycle correctly; overshoot passes even on six',()=>{
 for(const [n,cpu] of [[2,true],[2,false],[3,false],[4,false]]){
  const s=mk(n,cpu)
  for(let i=0;i<n*3;i++){const t=s.turn;s.die=1;climbCommit(s,t,1,s.players[t].rolls);assert.equal(s.turn,(t+1)%n)}
  for(const p of s.players)assert.equal(p.rolls,3)
  s.players[s.turn].at=98;s.die=6;const t=s.turn,m=climbCommit(s,t,6,s.players[t].rolls)
  assert.equal(m.at,98);assert.equal(m.extra,false);assert.equal(s.turn,(t+1)%n)
 }
})
test('turns skip friends who left the room, whoever had the turn',()=>{
 const s=mk(4);s.players[1].left=true;s.players[2].left=true
 const order=[];for(let i=0;i<4;i++){const t=s.turn;s.die=1;climbCommit(s,t,1,s.players[t].rolls);order.push(s.turn)}
 assert.deepEqual(order,[3,0,3,0])
 assert.equal(s.players[1].rolls+s.players[2].rolls,0,'Nobody plays for a friend who left')
 // The player who left had the turn: it goes to the next player still in the game.
 assert.equal(climbNext(s,1),3);assert.equal(climbNext(s,2),3);assert.equal(climbNext(s,3),0)
 // With everyone else gone, the turn stays with the last player.
 s.players[3].left=true;assert.equal(climbNext(s,0),0)
})
test('exact 100 wins for each participant and does not change the winner or award an extra roll',()=>{
 for(let n=2;n<=4;n++)for(let i=0;i<n;i++){
  const s=mk(n);s.turn=i;s.die=6;s.players[i].at=94
  const m=climbCommit(s,i,6,0);assert(m.won);assert(!m.extra);assert.equal(s.turn,i);assert.equal(s.players[i].at,100)
 }
})
test('shared squares, snake counts, ladder counts and resumed pending rolls preserve stats',()=>{
 const s=mk(4);s.players[0].at=23;s.players[1].at=4;s.die=1
 const reloaded=climbReadSave(JSON.parse(JSON.stringify(s)));assert.deepEqual(reloaded,s)
 assert.equal(climbCommit(reloaded,0,1,0).at,4);assert.equal(reloaded.players[0].down,1);assert.equal(reloaded.players[1].at,4)
 assert.equal(reloaded.turn,1);assert.equal(reloaded.die,0);assert.equal(reloaded.players[0].rolls,1)
})
test('malformed saves are rejected safely; valid older saves and literal player names are retained',()=>{
 const clean=mk(2,true);clean.players[0].name='<player>';clean.die=4;clean.ms=17
 assert.deepEqual(climbReadSave(clean),clean)
 for(const corrupt of [null,[],{}, {...clean,die:7},{...clean,turn:2},{...clean,ms:Infinity},{...clean,players:[null,clean.players[1]]},{...clean,players:[clean.players[0],{...clean.players[1],color:0}]},{...clean,players:[{...clean.players[0],at:100},clean.players[1]]},{...clean,players:[{...clean.players[0],rolls:-1},clean.players[1]]},{...clean,cpu:true,players:mk(4).players}]){
  assert.equal(climbReadSave(corrupt),null)
 }
 assert.throws(()=>climbOutcome(100,1),RangeError);assert.throws(()=>climbOutcome(0,0),RangeError)
})
test('seeded full games for CPU/local 2/3/4-player modes always reach a legal winner',()=>{
 let seed=20261220;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(const [n,cpu] of [[2,true],[2,false],[3,false],[4,false]])for(let trial=0;trial<25;trial++){
  const s=mk(n,cpu);let winner=-1
  for(let k=0;k<10000;k++){let t=s.turn;s.die=1+Math.floor(random()*6);const m=climbCommit(s,t,s.die,s.players[t].rolls);if(m.won){winner=t;break}}
  assert(winner>=0);assert.equal(s.players[winner].at,100);assert(s.players.filter(p=>p.at===100).length===1)
  s.players.forEach(p=>assert(p.at>=0&&p.at<=100&&p.up+p.down<=p.rolls))
 }
})
