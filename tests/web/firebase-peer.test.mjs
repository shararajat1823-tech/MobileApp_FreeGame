import test from 'node:test'
import assert from 'node:assert/strict'
import {makeFirebasePeer} from '../../web/firebase-peer.js'

// Small deterministic database event simulator. It exercises the adapter's
// observable contract; Firebase security rules still need integration tests.
function mock(){
 const data=new Map(),listeners=new Set(),disconnects=new Map()
 let serial=0
 const ref=(db,path)=>({db,path,toString(){return this.path}})
 const child=(r,p)=>ref(r.db,r.path+'/'+p)
 const value=r=>{
  if(r.path==='.info/connected')return r.db.online
  if(data.has(r.path))return data.get(r.path)
  const keys=[...data.keys()].filter(k=>k.startsWith(r.path+'/'))
  return keys.length?{}:null
 }
 const snapshot=r=>({key:r.path.split('/').at(-1),ref:r,val:()=>value(r),exists:()=>value(r)!=null})
 const kids=r=>new Set([...data.keys()].filter(k=>k.startsWith(r.path+'/')).map(k=>k.slice(r.path.length+1).split('/')[0]))
 const emit=(l,r)=>queueMicrotask(()=>{if(listeners.has(l))l.fn(snapshot(r))})
 const listen=(type,r,fn)=>{
  const l={type,r,fn,kids:kids(r)};listeners.add(l)
  if(type==='value')emit(l,r)
  if(type==='added')for(const k of l.kids)emit(l,child(r,k))
  return ()=>listeners.delete(l)
 }
 const notify=changed=>{
  for(const l of listeners){
   if(l.type==='value'){
    if(l.r.path===changed||l.r.path.startsWith(changed+'/')||changed.startsWith(l.r.path+'/'))emit(l,l.r)
   }else{
    const next=kids(l.r)
    if(l.type==='added')for(const k of next)if(!l.kids.has(k))emit(l,child(l.r,k))
    if(l.type==='removed')for(const k of l.kids)if(!next.has(k))emit(l,child(l.r,k))
    l.kids=next
   }
  }
 }
 const remove=async r=>{for(const k of data.keys())if(k===r.path||k.startsWith(r.path+'/'))data.delete(k);notify(r.path)}
 const sdk={
  ref, child, get:async r=>snapshot(r),
  onValue:(r,fn)=>listen('value',r,fn),
  onChildAdded:(r,fn)=>listen('added',r,fn),
  onChildRemoved:(r,fn)=>listen('removed',r,fn),
  set:async(r,v)=>{data.set(r.path,v);notify(r.path)},
  remove,push:r=>child(r,String(++serial).padStart(8,'0')),
  onDisconnect:r=>({remove:async()=>{const list=disconnects.get(r.db)||[];list.push(r);disconnects.set(r.db,list)}})
 }
 const client=uid=>{const db={online:true};return {db,Peer:makeFirebasePeer(sdk,db,uid)}}
 const network=async(db,online)=>{
  db.online=online
  if(!online){for(const r of disconnects.get(db)||[])await remove(r);disconnects.delete(db)}
  for(const l of listeners)if(l.r.db===db&&l.r.path==='.info/connected')emit(l,l.r)
 }
 return {data,client,network,sdk}
}
const drain=()=>new Promise(r=>setImmediate(r))
const id='gwp1-'+'a'.repeat(32)
test('host and two independent guests exchange ordered game data, then close',async()=>{
 const m=mock(),h=m.client('host'),a=m.client('aaa'),b=m.client('bbb')
 const host=new h.Peer(id),guestA=new a.Peer('gwp-guest-a'),guestB=new b.Peer('gwp-guest-b')
 await drain()
 assert.ok(host.open&&guestA.open&&guestB.open)
 const got=[],hostChannels=[]
 host.on('connection',c=>{hostChannels.push(c);c.on('data',msg=>{got.push(msg);c.send({t:'step',value:msg.value})})})
 const receivedA=[],receivedB=[]
 const ca=guestA.connect(id),cb=guestB.connect(id)
 ca.on('open',()=>{ca.send({t:'input',value:6});ca.send({t:'input',value:1})})
 cb.on('open',()=>cb.send({t:'input',value:4}))
 ca.on('data',x=>receivedA.push(x.value));cb.on('data',x=>receivedB.push(x.value))
 await drain();await drain()
 assert.equal(hostChannels.length,2)
 assert.deepEqual(receivedA,[6,1]);assert.deepEqual(receivedB,[4]);assert.equal(got.length,3)
 assert.equal([...m.data.keys()].filter(k=>/\/(g2h|h2g)\//.test(k)).length,0)
 ca.close();await drain();assert.equal(hostChannels.filter(x=>x.open).length,1)
 host.destroy();await drain();assert.equal(cb.open,false);assert.equal(m.data.size,0)
 guestA.destroy();guestB.destroy()
})
test('missing room is rejected and a guest can retry after network loss',async()=>{
 const m=mock(),h=m.client('host'),g=m.client('guest'),guest=new g.Peer('gwp-guest-test')
 await drain()
 const missing=guest.connect(id);let failed=false;missing.on('error',()=>failed=true)
 await drain();assert.ok(failed)
 const host=new h.Peer(id);await drain();let accepted=0
 host.on('connection',()=>accepted++)
 const first=guest.connect(id);await drain();assert.ok(first.open)
 await m.network(g.db,false);await drain();assert.equal(first.open,false)
 await m.network(g.db,true);await drain();assert.ok(guest.open)
 const second=guest.connect(id);await drain();assert.ok(second.open);assert.equal(accepted,2)
 guest.destroy();host.destroy()
})
test('host reconnect can recreate its room and accept fresh channels',async()=>{
 const m=mock(),h=m.client('host'),g=m.client('guest'),host=new h.Peer(id),guest=new g.Peer('gwp-guest-test')
 await drain()
 const first=guest.connect(id);await drain();assert.ok(first.open)
 await m.network(h.db,false);await drain();assert.equal(first.open,false)
 await m.network(h.db,true);await drain();assert.ok(host.open)
 const second=guest.connect(id);await drain();assert.ok(second.open)
 host.destroy();guest.destroy()
})

test('a guest can send the join while the channel creation receipt is in flight',async()=>{
 const m=mock(),h=m.client('host'),host=new h.Peer(id),messages=[]
 host.on('connection',c=>c.on('data',msg=>messages.push(msg.t)))
 let release
 const receipt=new Promise(resolve=>{release=resolve}),write=m.sdk.set
 m.sdk.set=async(r,v)=>{
  await write(r,v)
  if(r.path.endsWith('/created'))await receipt
 }
 const g=m.client('guest'),guest=new g.Peer('gwp-guest-pending')
 await drain()
 const c=guest.connect(id)
 c.on('open',()=>c.send({t:'join'}))
 await drain()
 assert.deepEqual(messages,['join'])
 release()
 await drain()
 assert.deepEqual(messages,['join'])
 guest.destroy();host.destroy()
})
