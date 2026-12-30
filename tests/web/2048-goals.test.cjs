// Execute production helpers directly from web/index.html.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../../web/index.html'),'utf8');
const start=source.indexOf('function gwp2048Move('),end=source.indexOf('function merge(){',start);
assert(start>=0&&end>start);
const {move,milestone,hint}=vm.runInNewContext(source.slice(start,end)+'\n({move:gwp2048Move,milestone:gwp2048Milestone,hint:gwp2048Hint})');
const pad=a=>[...a,...Array(16-a.length).fill(0)];
const array=a=>Array.from(a);
test('merge once per tile in all four directions',()=>{
 assert.deepEqual(array(move(pad([2,2,2,2]),3).next),pad([4,4]));
 assert.deepEqual(array(move(pad([2,2,4]),3).next),pad([4,4]));
 assert.deepEqual(array(move(pad([2,0,2]),1).next),pad([0,0,0,4]));
 assert.deepEqual(array(move(pad([2,0,0,0,2]),0).next),pad([4]));
 assert.deepEqual(array(move(pad([2,0,0,0,2]),2).next),[...Array(12).fill(0),4,0,0,0]);
 assert.equal(move(pad([2,2,4,4]),3).points,12);assert.equal(move(pad([2]),3).changed,false);
});
test('crowns and goals derive from saved board',()=>{
 assert.equal(milestone(pad([1024])).crown,null);
 ['Bronze','Silver','Gold','Platinum','Diamond','Royal Amethyst','Legendary'].forEach((c,i)=>{
  const n=2048*2**i,m=milestone(pad([n]));
  assert.equal(m.crown,c);assert.equal(m.current,n*2);assert.equal(m.next,n*4);
 });
 assert.equal(milestone(pad([262144])).crown,'Legendary');
});
test('hint selects a legal merge without mutation',()=>{
 const cells=pad([2,2]),copy=cells.slice();
 assert.equal(move(cells,hint(cells)).points,4);assert.deepEqual(cells,copy);
 assert.equal(hint([2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2]),null);
});
test('1024 direction/board combinations conserve tiles and points',()=>{
 for(let i=0;i<256;i++){
  const cells=Array.from({length:16},(_,j)=>((i*37+j*17)%7===0)?0:2**(1+(i*13+j*7+j*j)%6));
  for(let d=0;d<4;d++){
   const p=move(cells,d);
   assert.equal(p.next.reduce((a,b)=>a+b,0),cells.reduce((a,b)=>a+b,0));
   assert.equal(p.merged.reduce((a,j)=>a+p.next[j],0),p.points);
  }
 }
});
