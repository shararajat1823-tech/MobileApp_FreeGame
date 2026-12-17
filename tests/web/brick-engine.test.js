// Focused tests for the Brick Breaker engine in web/index.html (collision, scoring, lives, levels, power-ups).
// Run from the repository root: node tests/web/brick-engine.test.js
const fs=require('fs'),path=require('path'),assert=require('assert')
const src=fs.readFileSync(process.argv[2]||path.join(__dirname,'../../web/index.html'),'utf8')
const code=src.slice(src.indexOf('// BRICK-ENGINE-START'),src.indexOf('// BRICK-ENGINE-END'))
const {BRICK_CFG:C,brickLevel,brickEngine,brickSpeed}=new Function(code+';return {BRICK_CFG,brickLevel,brickEngine,brickSpeed}')()
let pass=0,fail=0
function t(name,fn){try{fn();pass++;console.log('  ok  '+name)}catch(e){fail++;console.log('  FAIL '+name+'\n       '+e.message)}}
const seq=vals=>{let i=0;return()=>vals[i++%vals.length]}
function engine(level=1,r=seq([.5])){const g=brickEngine(r);g.startLevel(level,0,3,0);g.events=[];return g}
function solo(g,brick){g.bricks=[Object.assign({w:38.5,h:16,hp:1,alive:true,row:0,col:0},brick)];return g.bricks[0]}
function aim(g,x,y,vx,vy){g.balls=[{x,y,vx,vy,stuck:false,trail:[]}];g.state='playing'}
function run(g,ms,step=16){for(let t=0;t<ms;t+=step)g.step(step)}

t('layouts 1-150: inside arena, no overlaps, at least one breakable, steel never touches steel',()=>{
 for(let L=1;L<=150;L++){
  const b=brickLevel(L)
  assert(b.some(k=>k.type!=='steel'),'no breakable on '+L)
  b.forEach(k=>{assert(k.x>=C.margin-.01&&k.x+k.w<=C.W-C.margin+.01,'x out of bounds L'+L);assert(k.y>=C.top&&k.y+k.h<C.paddleY-100,'y L'+L)})
  for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++){const p=b[i],q=b[j];assert(!(p.x<q.x+q.w&&q.x<p.x+p.w&&p.y<q.y+q.h&&q.y<p.y+p.h),'overlap L'+L)}
  const st=b.filter(k=>k.type==='steel')
  st.forEach(s=>{assert(s.row>0,'steel in top row');st.forEach(o=>{if(o!==s)assert(Math.abs(o.row-s.row)>1||Math.abs(o.col-s.col)>1,'steel adjacent L'+L)})})
  if(L<=10)assert(b.every(k=>['purple','mint','gold','pink'].includes(k.type)),'special brick before 11')
  if(L<=20)assert(!b.some(k=>k.group!=null),'moving before 21')
 }
 assert(brickLevel(25).some(k=>k.group!=null),'no moving bricks at 25')
 assert(brickLevel(15).some(k=>k.type==='metal'||k.type==='explosive'),'no metal/explosive at 15')
 assert.deepStrictEqual(brickLevel(33),brickLevel(33),'layout not deterministic')
})
t('ball speed rises with level and is capped',()=>{
 assert(brickSpeed(1)<brickSpeed(8)&&brickSpeed(8)<brickSpeed(40));for(let L=1;L<500;L++)assert(brickSpeed(L)<=520)
})
t('new run: 3 lives, score 0, level 1, ball resting on paddle',()=>{
 const g=brickEngine();g.newRun();assert.equal(g.lives,3);assert.equal(g.score,0);assert.equal(g.level,1);assert.equal(g.state,'ready');assert(g.balls[0].stuck)
 g.setPaddle(50);assert.equal(g.balls[0].x,g.paddle.x);assert(g.launch());assert.equal(g.state,'playing');assert(g.balls[0].vy<0)
})
t('paddle is clamped inside the arena',()=>{const g=engine();g.setPaddle(-100);assert.equal(g.paddle.x,g.paddle.w/2);g.setPaddle(9999);assert.equal(g.paddle.x,C.W-g.paddle.w/2)})
t('brick points and combo multiplier (x1, x2, x3, capped at x5)',()=>{
 const g=engine();g.bricks=[];const types=['purple','mint','gold','pink','purple','purple','purple']
 types.forEach((ty,i)=>g.bricks.push({x:12+i*44,y:200,w:38.5,h:16,type:ty,hp:1,alive:true,row:0,col:i}))
 g.bricks.push({x:12,y:100,w:38,h:16,type:'purple',hp:1,alive:true}) // keeps the level open
 let expect=0
 types.forEach((ty,i)=>{aim(g,12+i*44+19,230,0,-300);run(g,200);expect+=C.points[ty]*Math.min(5,i+1)})
 assert.equal(g.score,expect);assert.equal(g.combo,5);assert.equal(g.bestCombo,5)
})
t('combo resets when the ball touches the paddle',()=>{
 const g=engine();g.combo=3;aim(g,g.paddle.x,g.paddle.y-30,0,300);run(g,150);assert.equal(g.combo,0);assert(g.balls[0].vy<0)
})
t('paddle contact angle depends on where the ball lands',()=>{
 const g=engine();aim(g,g.paddle.x+g.paddle.w*.4,g.paddle.y-30,0,300);run(g,150);assert(g.balls[0].vx>0)
 aim(g,g.paddle.x-g.paddle.w*.4,g.paddle.y-30,0,300);run(g,150);assert(g.balls[0].vx<0)
})
t('metal needs three hits and scores 50 once',()=>{
 const g=engine();const m=solo(g,{x:150,y:200,type:'metal',hp:3});g.bricks.push({x:12,y:90,w:38,h:16,type:'purple',hp:1,alive:true})
 for(let k=0;k<3;k++){aim(g,169,230,0,-300);run(g,150);g.combo=0}
 assert(!m.alive);assert.equal(g.score,50)
})
t('explosive scores 100 and destroys neighbours, each scored once',()=>{
 const g=engine();g.bricks=[]
 const mk=(x,y,type)=>{const b={x,y,w:38.5,h:16,type,hp:type==='metal'?3:1,alive:true};g.bricks.push(b);return b}
 const e=mk(150,200,'explosive'),l=mk(107.5,200,'purple'),rr=mk(192.5,200,'purple'),up=mk(150,180,'gold'),far=mk(12,100,'pink'),st=mk(192.5,180,'steel'),me=mk(107.5,180,'metal')
 aim(g,169,230,0,-300);run(g,120)
 assert(!e.alive&&!l.alive&&!rr.alive&&!up.alive&&!me.alive,'neighbour survived');assert(far.alive&&st.alive)
 const pts=g.events.filter(v=>v.type==='points').map(v=>v.pts)
 assert.equal(pts.length,5,'each brick scored once');assert.equal(g.score,pts.reduce((a,b)=>a+b,0))
})
t('simultaneous contact with two bricks scores each once',()=>{
 const g=engine();g.bricks=[];const a={x:140,y:200,w:38.5,h:16,type:'purple',hp:1,alive:true},b={x:182.5,y:200,w:38.5,h:16,type:'purple',hp:1,alive:true}
 g.bricks.push(a,b,{x:12,y:90,w:38,h:16,type:'purple',hp:1,alive:true})
 aim(g,180.5,230,0,-300);run(g,150)
 assert(!a.alive&&!b.alive);assert.equal(g.score,10+20);assert.equal(g.destroyed,2)
})
t('no tunnelling at top speed with long frames',()=>{
 const g=engine(60);g.bricks=[];const k={x:150,y:200,w:38.5,h:16,type:'purple',hp:1,alive:true};g.bricks.push(k,{x:12,y:90,w:38,h:16,type:'purple',hp:1,alive:true})
 aim(g,169,400,0,-brickSpeed(60));for(let i=0;i<8;i++)g.step(50);assert(!k.alive)
})
t('near-horizontal motion is corrected after a bounce',()=>{
 const g=engine();g.bricks.push({x:12,y:60,w:1,h:1,type:'steel',alive:true});aim(g,30,300,-300,-1);run(g,200)
 const b=g.balls[0];assert(Math.abs(b.vy)>=.3*brickSpeed(1)-1e-6)
})
t('steel bounces the ball and never needs breaking',()=>{
 const g=engine();g.bricks=[{x:150,y:200,w:38.5,h:16,type:'steel',hp:1,alive:true},{x:12,y:90,w:38,h:16,type:'purple',hp:1,alive:true}]
 aim(g,169,230,0,-300);run(g,120);assert(g.bricks[0].alive);assert(g.balls[0].vy>0);assert.equal(g.score,0)
 g.bricks[1].alive=false;g.step(16);assert.equal(g.state,'done','level not complete with only steel left')
})
t('life lost only when the last ball falls; then ready again',()=>{
 const g=engine();g.balls=[{x:100,y:470,vx:0,vy:300,stuck:false},{x:200,y:200,vx:0,vy:-300,stuck:false}];g.state='playing'
 run(g,100);assert.equal(g.lives,3,'lost a life with a ball still in play')
 g.balls=[{x:100,y:470,vx:0,vy:300,stuck:false}];run(g,100);assert.equal(g.lives,2);assert.equal(g.state,'lost');assert.equal(g.streak,0)
 run(g,C.lifeLostMs+50);assert.equal(g.state,'ready');assert(g.balls[0].stuck)
})
t('game over at zero lives',()=>{const g=engine();g.lives=1;aim(g,100,470,0,300);run(g,100);assert.equal(g.state,'over');assert.equal(g.lives,0)})
t('level complete: streak grows, next level starts with an entry snapshot',()=>{
 const g=engine(3);g.score=500;g.streak=2;g.bricks=[{x:150,y:200,w:38.5,h:16,type:'purple',hp:1,alive:true}];aim(g,169,230,0,-300);run(g,100)
 assert.equal(g.state,'done');assert.equal(g.streak,3);run(g,C.levelDoneMs+50);assert.equal(g.level,4);assert.equal(g.state,'ready')
 assert.equal(g.entry.score,g.score);assert.equal(g.entry.lives,g.lives)
})
t('losing a life during a level means no streak for clearing it',()=>{
 const g=engine();g.streak=4;g.lostThisLevel=true;g.streak=0;g.bricks=[{x:150,y:200,w:38.5,h:16,type:'purple',hp:1,alive:true}];aim(g,169,230,0,-300);run(g,100);assert.equal(g.streak,0)
})
t('retry restores the level entry score, lives and bricks',()=>{
 const g=engine(5);g.entry={score:120,lives:3,streak:1};g.score=400;g.lives=1;g.bricks[0].alive=false;g.retry()
 assert.equal(g.score,120);assert.equal(g.lives,3);assert.equal(g.level,5);assert(g.bricks.every(b=>b.alive));assert.equal(g.state,'ready')
})
t('snapshot and restore keep progress and damaged bricks',()=>{
 const g=engine(14);g.score=777;g.lives=2;g.bricks[0].alive=false;g.bricks[0].hp=0;const snap=JSON.parse(JSON.stringify(g.snapshot()))
 const h=brickEngine();h.restore(snap);assert.equal(h.level,14);assert.equal(h.score,777);assert.equal(h.lives,2);assert(!h.bricks[0].alive);assert.equal(h.state,'ready')
})
function power(type){const g=engine();g.bricks.push({x:12,y:90,w:38,h:16,type:'purple',hp:1,alive:true});g.state='playing';g.balls=[{x:180,y:300,vx:0,vy:-300,stuck:false}];g.drops=[{type,x:g.paddle.x,y:g.paddle.y-4}];g.step(16);return g}
t('power-up: wide paddle is 50% wider for 15 s, clamped, then restores',()=>{
 const g=power('wide'),w0=78;assert.equal(Math.round(g.paddle.w),Math.round(w0*1.5));g.setPaddle(0);assert(g.paddle.x-g.paddle.w/2>=0)
 g.balls=[{x:180,y:100,vx:0,vy:-300,stuck:false}];for(let t=0;t<15100;t+=16){g.balls[0].y=200;g.step(16)}assert.equal(Math.round(g.paddle.w),w0)
})
t('power-up: slow motion moves the ball 30% slower for 10 s',()=>{
 const g=power('slow');assert(g.fx.slow>0);g.bricks=[{x:12,y:60,w:38,h:16,type:'purple',hp:1,alive:true}];aim(g,180,300,0,-300);g.step(50);assert(Math.abs((300-g.balls[0].y)-300*.7*.05)<.5)
})
t('power-up: extra life adds one, capped at 5',()=>{const g=power('life');assert.equal(g.lives,4);g.lives=5;g.drops=[{type:'life',x:g.paddle.x,y:g.paddle.y-4}];g.step(16);assert.equal(g.lives,5)})
t('power-up: multi ball makes three balls',()=>{const g=power('multi');assert.equal(g.balls.length,3)})
t('power-up: fire ball passes through breakable bricks but bounces off steel',()=>{
 const g=power('fire');g.bricks=[{x:150,y:250,w:38.5,h:16,type:'metal',hp:3,alive:true},{x:150,y:200,w:38.5,h:16,type:'purple',hp:1,alive:true},{x:150,y:120,w:38.5,h:16,type:'steel',hp:1,alive:true},{x:12,y:72,w:38,h:16,type:'purple',hp:1,alive:true}]
 aim(g,169,300,0,-300);run(g,700);assert(!g.bricks[0].alive&&!g.bricks[1].alive);assert(g.bricks[2].alive);assert(g.balls[0].vy>0)
})
t('power-up: safety shield saves one falling ball and is used up',()=>{
 const g=power('shield');assert(g.shield);aim(g,100,470,0,300);run(g,100);assert.equal(g.lives,3);assert(!g.shield);assert(g.balls[0].vy<0)
})
t('power-up: laser fires and breaks bricks',()=>{
 const g=power('laser');g.bricks=[{x:g.paddle.x-50,y:120,w:100,h:16,type:'purple',hp:1,alive:true},{x:12,y:72,w:38,h:16,type:'purple',hp:1,alive:true}]
 g.balls=[{x:30,y:300,vx:0,vy:-1e-9,stuck:true}];run(g,1500);assert(!g.bricks[0].alive)
})
t('power-up: double score doubles points including combo',()=>{
 const g=power('double');g.bricks=[{x:150,y:200,w:38.5,h:16,type:'gold',hp:1,alive:true},{x:12,y:72,w:38,h:16,type:'purple',hp:1,alive:true}];g.combo=1;aim(g,169,230,0,-300);run(g,100)
 assert.equal(g.score,30*2*2)
})
t('effects are cleared on life loss and duplicate pickups refresh instead of stacking',()=>{
 const g=power('wide');g.fx.wide=1000;g.drops=[{type:'wide',x:g.paddle.x,y:g.paddle.y-4}];g.step(16);assert.equal(g.fx.wide,15000)
 g.shield=false;aim(g,100,470,0,300);run(g,100);assert.deepStrictEqual(g.fx,{});assert.equal(g.drops.length,0)
})
t('pause freezes everything including effect timers',()=>{
 const g=power('slow');const left=g.fx.slow,y=g.balls[0].y;g.pause();run(g,2000);assert.equal(g.fx.slow,left);assert.equal(g.balls[0].y,y);g.resume();assert.equal(g.state,'playing')
})
t('autopilot clears levels 1-60 (every layout is clearable)',()=>{
 let rr=7;const rand=()=>{rr=(rr*16807)%2147483647;return rr/2147483647}
 const stuck=[],times=[]
 for(let L=1;L<=60;L++){
  const g=brickEngine(rand);g.startLevel(L,0,99,0);g.launch()
  let t=0,off=0
  while(g.state!=='done'&&t<20*60*1000){
   const b=g.balls.filter(x=>!x.stuck).sort((a,c)=>c.y-a.y)[0]
   if(g.events.some(e=>e.type==='paddle'))off=(rand()-.5)*.8
   g.events=[]
   if(b)g.setPaddle(b.x-off*g.paddle.w/2)
   if(g.state==='ready')g.launch()
   g.step(16);t+=16
  }
  if(g.state!=='done')stuck.push(L+' ('+g.breakableLeft()+' left)');else times.push(t/60000)
 }
 console.log('       minutes per level: avg '+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(1)+', max '+Math.max(...times).toFixed(1))
 assert(!stuck.length,'not cleared: '+stuck.join(', '))
})
console.log(pass+' passed, '+fail+' failed');process.exit(fail?1:0)
