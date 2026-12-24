// node tests/arrow-preview.cjs
// Execute the web game's real canvas handlers with a manual clock and a recording canvas.
const vm=require('node:vm'),assert=require('node:assert/strict')
const html=require('node:fs').readFileSync(__dirname+'/../web/index.html','utf8')
const src=html.slice(html.indexOf('// ARROW-ENGINE-START'),html.indexOf('const gameSlugs='))
const noop=()=>{},nodes=new Map(),timers=new Map(),styles=[],pens=[]
let now=0,serial=0,raf,blur
const ctx=new Proxy({
 stroke(){styles.push(this.strokeStyle)},save(){pens.push(this.strokeStyle)},restore(){this.strokeStyle=pens.pop()}
},{get:(obj,k)=>obj[k]??noop})
// A stand-in for any element of the page. Its classes are real, because the game asks them which screen is open.
function node(){
 const classes=new Set()
 return {
  clientWidth:380,clientHeight:570,open:false,style:{},getContext:()=>ctx,setPointerCapture:noop,
  getBoundingClientRect:()=>({top:0,left:0}),setAttribute:noop,append:noop,
  classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c),toggle:(c,on=!classes.has(c))=>on?classes.add(c):classes.delete(c)},
  querySelector:find,querySelectorAll:()=>[],get firstElementChild(){return find('first child')},get lastChild(){return find('last child')}
 }
}
function find(key){
 if(!nodes.has(key))nodes.set(key,node())
 return nodes.get(key)
}
function advance(ms){
 now+=ms
 for(const [id,t] of timers)if(t.at<=now){timers.delete(id);t.fn()}
 styles.length=0
 const draw=raf;raf=null;draw?.(now)
}
const root=Object.assign(node(),{isConnected:true})
root.classList.add('ae-menu')
const env={
 main:{firstChild:root},window:{addEventListener:(k,f)=>{if(k==='blur')blur=f},removeEventListener:noop},
 localStorage:{setItem(k,v){this[k]=v}},document:{},navigator:{},devicePixelRatio:2,
 Path2D:class{moveTo(){} lineTo(){} closePath(){} arc(){}},ResizeObserver:class{observe(){} disconnect(){}},
 gameAnalytics:{start:noop,end:noop,ensure:noop},stopMusic:noop,appResult:noop,showGameResult:noop,gwpPrefs:{theme:()=>'light',muted:()=>false,setMuted:noop},boardSounds:()=>({unlock:noop,note:noop}),boardIcon:noop,gwpIcon:noop,gameHead:noop,headButton:noop,range:n=>[...Array(n).keys()],gameMusic:()=>({intro:noop}),
 matchMedia:()=>({matches:true}),// Every theme colour answers with its own name, so a check can say which one was used.
 getComputedStyle:()=>({getPropertyValue:name=>name==='--wide-board'?'':name}),home:noop,
 requestAnimationFrame:fn=>{raf=fn;return 1},cancelAnimationFrame:noop,performance:{now:()=>now},
 setTimeout:(fn,ms)=>{timers.set(++serial,{fn,at:now+ms});return serial},clearTimeout:id=>timers.delete(id)
}
vm.createContext(env)
// Open the start screen as the page does, then press Play.
const hooked=src.replace(/ showMenu\(\)(?=\r?\n const observer)/,` globalThis.inspect=()=>({board,run,preview,unit,x0,y0,fx})
 showMenu()
 find('.ae-play').onclick()`)
assert.notEqual(hooked,src,'The start of the game was found')
vm.runInContext(hooked+'\narrowEscape()',env)
const {arrowBoard,arrowRay,inspect}=env
let checked=0
for(let level=1;level<=100;level++){
 const b=arrowBoard(level)
 for(const [id,path] of b.paths.entries()){
  const dx=path[0]%b.pitch-path[1]%b.pitch,dy=Math.trunc((path[0]-path[1])/b.pitch)
  let x=path[0]%b.pitch,y=Math.floor(path[0]/b.pitch),steps=0,hit=-1
  for(;;){
   x+=dx;y+=dy;steps++
   if(x<1||x>b.width||y<1||y>b.height)break
   if(b.cells[y*b.pitch+x]){hit=b.cells[y*b.pitch+x]-1;break}
  }
  const ray=arrowRay(b,id)
  assert.equal(ray.block,hit)
  assert.equal(ray.distance,hit<0?steps-.5:steps)
  checked++
 }
}
console.log('Verified preview endpoints for',checked,'arrows across all 100 levels')
const c=find('canvas'),{board,run}=inspect()
const clear=board.paths.findIndex((_,i)=>arrowRay(board,i).block<0)
const blocked=board.paths.findIndex((_,i)=>arrowRay(board,i).block>=0)
function pointer(id,pointerId=1){
 const {unit,x0,y0}=inspect(),p=board.paths[id][0]
 return {pointerId,button:0,timeStamp:now,clientX:x0+(p%board.pitch-.5)*unit,clientY:y0+(Math.floor(p/board.pitch)-.5)*unit}
}
const press=e=>c.onpointerdown(e),release=e=>c.onpointerup({...e,timeStamp:now})
const snapshot=()=>JSON.stringify([run,board.remaining,env.localStorage])
const initial=snapshot()
for(const id of [clear,blocked]){
 const e=pointer(id);press(e);advance(399);assert.equal(inspect().preview,null)
 advance(1);assert.equal(inspect().preview.id,id)
 // The way ahead: the accent when it is clear, the warning colour when an arrow stands in it.
 assert(styles.includes('--gwp-text'))
 assert.equal(styles.includes('--gwp-bad'),id===blocked)
 release(e);assert.equal(inspect().preview,null);assert.equal(snapshot(),initial)
}
for(const interrupt of [c.onpointercancel,c.onlostpointercapture,blur,
 e=>c.onpointermove({...e,clientX:e.clientX+12}),
 e=>{const other=pointer(clear,2);press(other);release(other)}]){
 for(const ms of [120,450]){
  const e=pointer(blocked);press(e);advance(ms);interrupt(e);advance(500);release(e)
  assert.equal(inspect().preview,null);assert.equal(snapshot(),initial)
 }
}
const first=pointer(blocked),second=pointer(clear,2),scale=inspect().unit
press(first);advance(420);press(second)
c.onpointermove({...second,clientX:second.clientX*1.4-first.clientX*.4,clientY:second.clientY*1.4-first.clientY*.4})
assert(inspect().unit>scale)
release(second);release(first);advance(450)
assert.equal(inspect().preview,null);assert.equal(snapshot(),initial)
find('.fit').onclick()
const late=pointer(blocked);press(late);now+=430;release(late);advance(500)
assert.equal(snapshot(),initial)
const miss=pointer(blocked);press(miss);advance(80);release(miss)
assert.equal(run.lives,2);advance(420)
const good=pointer(clear);press(good);advance(80);release(good)
assert.deepEqual([...run.removed],[clear]);assert.equal(run.hints,3)
advance(400);press(pointer(blocked));env.leaveGame();advance(500)
assert.equal(inspect().preview,null)
console.log('Hold timing, release, cancellation, drag, multi-touch, blur, late timer, taps and teardown passed')
