// node --test tests/web/arrow-engine.test.js
const {test}=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const html=fs.readFileSync(path.join(__dirname,'../../web/index.html'),'utf8')
const calendarSource=html.slice(html.indexOf('function arrowDay('),html.indexOf('function arrowEscape('))
const {arrowStreak,arrowLanguages,arrowLabels,arrowText}=new Function(calendarSource+';return {arrowStreak,arrowLanguages,arrowLabels,arrowText}')()
test('playing again today preserves the daily streak and skipping a day breaks it',()=>{
 assert.equal(arrowStreak([7,8,9,10,10],10),4)
 assert.equal(arrowStreak([7,8,9,10],11),4)
 assert.equal(arrowStreak([7,8,9,10],12),0)
 assert.equal(arrowStreak([7,8,9,10,12],12),1)
})
test('each Arrow Escape language has labels and keeps level and progress numbers',()=>{
 const languages=Object.keys(arrowLanguages)
 assert.equal(languages.length,10)
 for(const [key,labels] of Object.entries(arrowLabels)){
  assert.equal(labels.length,languages.length-1,key)
  for(const code of languages){
   const label=arrowText(code,key,37)
   assert(label.trim())
   assert.equal(label.includes('37'),key.includes('#'),code+' '+key)
  }
 }
})
const source=html.slice(html.indexOf('// ARROW-ENGINE-START'),html.indexOf('// ARROW-ENGINE-END'))
const {arrowBoard,arrowDuelBoard,arrowBlocker,arrowRemove,arrowHint}=new Function(source+';return {arrowBoard,arrowDuelBoard,arrowBlocker,arrowRemove,arrowHint}')()

test('both duel colours have equal targets and can finish independently on every level',()=>{
 for(let level=1;level<=200;level++){
  const solo=arrowBoard(level),original=arrowDuelBoard(level,id=>id%2)
  const target=Math.floor(solo.paths.length/2)
  assert.equal(original.paths.length,2*target)
  assert.equal(original.remaining,2*target)
  for(const cell of original.cells)assert(cell<=original.paths.length)
  for(const seat of [0,1]){
   const b={...original,cells:original.cells.slice()}
   for(let id=seat;id<b.paths.length;id+=2)assert(arrowRemove(b,id),'Level '+level+' arrow '+id)
   assert.equal(b.remaining,target)
   for(let id=1-seat;id<b.paths.length;id+=2)for(const cell of b.paths[id])assert.equal(b.cells[cell],id+1)
  }
 }
})

test('200 unique, repeatable levels with the requested difficulty ranges and continuous paths',()=>{
 const seen=new Set(),shapes=new Set()
 let longest=0
 for(let l=1;l<=200;l++){
  const b=arrowBoard(l),occupied=new Set()
  const [,lo,hi]=[[10,6,15],[30,16,35],[60,36,80],[100,82,160],[140,163,280],[170,284,400],[190,410,600],[200,640,1000]].find(([end])=>l<=end)
  if(l<=10){
   assert.equal(b.difficulty,'Easy')
   assert.equal(b.paths.length,l+5)
   assert(b.paths.every(path=>path.length<=12))
  }
  assert(b.paths.length>=lo&&b.paths.length<=hi)
  assert.deepEqual(arrowBoard(l).paths,b.paths)
  const signature=JSON.stringify(b.paths)
  assert(!seen.has(signature));seen.add(signature);shapes.add(b.shape)
  for(const [i,p] of b.paths.entries()){
   assert(p.length>=2)
   let bends=0
   for(const [j,pos] of p.entries()){
    assert(!occupied.has(pos),'Overlapping paths at level '+l)
    occupied.add(pos);assert.equal(b.cells[pos],i+1)
    const x=pos%b.pitch,y=Math.floor(pos/b.pitch)
    assert(x>=1&&x<=b.width&&y>=1&&y<=b.height)
    if(j)assert.equal(Math.abs(x-p[j-1]%b.pitch)+Math.abs(y-Math.floor(p[j-1]/b.pitch)),1)
    if(j>=2&&pos-p[j-1]!==p[j-1]-p[j-2])bends++
   }
   longest=Math.max(longest,bends)
  }
 }
 assert(longest>=18)
 for(const shape of ['rectangle','cat','heart','rabbit','butterfly','star','mushroom'])assert(shapes.has(shape))
 for(const invalid of [0,-1,201,1.5,'1'])assert.throws(()=>arrowBoard(invalid),RangeError)
})

test('independent line-of-sight solver clears all boards and verifies every opening',()=>{
 let total=0
 for(let level=1;level<=200;level++){
  const b=arrowBoard(level),{paths,pitch,width,height}=b
  // Convert to a 2D grid. Record all arrows in front of every tip before
  // removing anything, then solve in dependency order without using hints.
  const grid=Array.from({length:height+1},()=>[])
  paths.forEach((p,i)=>p.forEach(pos=>{grid[Math.floor(pos/pitch)][pos%pitch]=i}))
  const deps=paths.map(([head,next],id)=>{
   let x=head%pitch,y=Math.floor(head/pitch)
   const dx=x-next%pitch,dy=y-Math.floor(next/pitch),blocks=new Set()
   for(x+=dx,y+=dy;x>0&&x<=width&&y>0&&y<=height;x+=dx,y+=dy){
    if(grid[y][x]!=null)blocks.add(grid[y][x])
   }
   assert.equal(arrowBlocker(b,id),blocks.values().next().value??-1)
   return blocks
  })
  const free=deps.filter(set=>!set.size).length
  assert.equal(free,level<=10?4:level<=30?3:level<=100?2:1,'Opening count on level '+level)
  const blocked=deps.findIndex(set=>set.size)
  assert(!arrowRemove(b,blocked));assert.equal(b.remaining,paths.length)
  const remaining=new Set(paths.keys())
  while(remaining.size){
   const ready=[]
   for(const id of remaining)if(![...deps[id]].some(d=>remaining.has(d)))ready.push(id)
   assert(ready.length,'Stuck on level '+level)
   assert(ready.includes(arrowHint(b)))
   for(const id of ready.reverse()){
    assert(arrowRemove(b,id));assert(!arrowRemove(b,id))
    remaining.delete(id);total++
   }
  }
  assert.equal(arrowHint(b),-1);assert.equal(b.remaining,0);assert(!b.cells.some(Boolean))
 }
 assert.equal(total,44615)
})
