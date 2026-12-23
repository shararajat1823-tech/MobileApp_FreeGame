// Firebase transport for the existing host-authoritative friends protocol.
// Both games keep the original Ludo database path. Room IDs include the game slug.
const SDK='https://www.gstatic.com/firebasejs/12.7.0/'
const config={
 apiKey:'AIzaSyAFy3y6ONjoIpZQswNguWZj6dmT_g1miKU',
 authDomain:'gameweplay-631fd.firebaseapp.com',
 databaseURL:'https://gameweplay-631fd-default-rtdb.asia-southeast1.firebasedatabase.app',
 projectId:'gameweplay-631fd',
 appId:'1:350738997583:web:02a2f1c81c9052f530253a'
}
let modules,loading
// Start downloads while the player enters their name. Sign in only on submit.
export function preloadFirebase(){
 modules??=Promise.all([
  import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-database.js')
 ]).catch(e=>{modules=null;throw e})
 return modules
}
export function loadFirebasePeer(){
 if(!loading)loading=(async()=>{
  const [appSDK,authSDK,dbSDK]=await preloadFirebase()
  const existing=appSDK.getApps().find(a=>a.name==='gwp-ludo')
  const app=existing||appSDK.initializeApp(config,'gwp-ludo')
  // A separate identity per tab lets guests on the same device test together,
  // and retains the same identity throughout a network reconnection.
  const auth=existing?authSDK.getAuth(app):authSDK.initializeAuth(app,{persistence:authSDK.inMemoryPersistence})
  // Start opening the database during sign-in, only after the player submits.
  const db=dbSDK.getDatabase(app)
  const stop=dbSDK.onValue(dbSDK.ref(db,'.info/connected'),()=>{})
  try{
   const user=auth.currentUser||(await authSDK.signInAnonymously(auth)).user
   return makeFirebasePeer(dbSDK,db,user.uid)
  }finally{stop()}
 })().catch(e=>{loading=null;throw e})
 return loading
}
class Events{
 constructor(){this.handlers=new Map()}
 on(name,fn){if(!this.handlers.has(name))this.handlers.set(name,[]);this.handlers.get(name).push(fn);return this}
 emit(name,arg){for(const fn of this.handlers.get(name)||[])fn(arg)}
}
export function makeFirebasePeer(sdk,db,uid){
 const {ref,child,onValue,onChildAdded,onChildRemoved,set,remove,get,push,onDisconnect}=sdk
 const rooms=ref(db,'gwpLudoRooms')
 class Channel extends Events{
  constructor(peer,path,host){
   super();this.peer=peer;this.path=path;this.host=host;this.open=false;this.closed=false;this.subs=[]
   this.incoming=child(path,host?'g2h':'h2g');this.outgoing=child(path,host?'h2g':'g2h')
  }
  attach(){
   const receive=snapshot=>{
    if(this.closed)return
    let data
    try{data=JSON.parse(snapshot.val())}catch{}
    if(data&&typeof data==='object')this.emit('data',data)
    remove(snapshot.ref).catch(()=>{})
   }
   this.subs.push(onChildAdded(this.incoming,receive,e=>this.error(e)))
   this.subs.push(onValue(child(this.path,'created'),s=>{if(!s.exists())this.end(false)},e=>this.error(e)))
  }
  ready(){if(!this.closed&&!this.open){this.open=true;this.emit('open')}}
  send(data){
   if(!this.open||this.closed)throw Error('Connection closed')
   const value=JSON.stringify(data)
   if(value.length>4096)throw Error('Message too large')
   set(push(this.outgoing),value).catch(e=>this.error(e))
  }
  error(e){if(!this.closed){this.emit('error',e);this.end(true)}}
  end(deleteRemote){
   if(this.closed)return
   this.closed=true;this.open=false
   for(const stop of this.subs)stop()
   this.subs=[];this.peer.channels.delete(this)
   if(deleteRemote)remove(this.path).catch(()=>{})
   this.emit('close')
  }
  close(){this.end(true)}
 }
 return class FirebasePeer extends Events{
  constructor(id){
   super();this.id=id;this.host=id.startsWith('gwp1-');this.open=false;this.disconnected=false;this.destroyed=false
   this.channels=new Set();this.subs=[];this.epoch=0;this.online=false
   this.room=this.host?child(rooms,id):null
   this.stopConnected=onValue(ref(db,'.info/connected'),s=>{
    const online=s.val()===true
    if(this.destroyed||online===this.online)return
    this.online=online
    if(online)this.activate()
    else this.offline()
   })
  }
  async activate(){
   if(this.destroyed||!this.online||this.activating||this.open)return
   this.activating=true
   const epoch=++this.epoch
   try{
    if(this.host){
     const owner=child(this.room,'owner')
     const snap=await get(owner)
     if(snap.exists()&&snap.val()!==uid)throw Error('Room code already exists')
     if(!snap.exists())await set(owner,uid)
     if(this.destroyed||epoch!==this.epoch)return
     await onDisconnect(this.room).remove()
     if(this.destroyed||epoch!==this.epoch)return
     this.listenHost()
    }
    if(this.destroyed||epoch!==this.epoch)return
    this.open=true;this.disconnected=false;this.emit('open',this.id)
   }catch(e){
    if(!this.destroyed&&epoch===this.epoch){this.disconnected=true;this.emit('error',{type:'network',error:e})}
   }finally{if(epoch===this.epoch)this.activating=false}
  }
  listenHost(){
   const links=child(this.room,'links'),guests=new Map()
   const added=s=>{
    if(guests.has(s.key))return
    const stop=onChildAdded(s.ref,conn=>this.accept(conn.ref),e=>this.emit('error',{type:'network',error:e}))
    guests.set(s.key,stop)
   }
   this.subs.push(onChildAdded(links,added,e=>this.emit('error',{type:'network',error:e})))
   this.subs.push(onChildRemoved(links,s=>{guests.get(s.key)?.();guests.delete(s.key)}))
   this.subs.push(()=>{for(const stop of guests.values())stop();guests.clear()})
  }
  async accept(path){
   if(this.destroyed||!this.online||[...this.channels].some(c=>c.path.toString()===path.toString()))return
   const c=new Channel(this,path,true);this.channels.add(c)
   this.emit('connection',c)
   if(c.closed)return
   c.ready();c.attach()
   try{await set(child(path,'ack'),true)}catch(e){c.error(e)}
  }
  connect(id){
   if(!this.open||this.host)throw Error('Not connected')
   const room=child(rooms,id),path=push(child(child(room,'links'),uid))
   const c=new Channel(this,path,false);this.channels.add(c)
   ;(async()=>{
    try{
     // Register cleanup before publishing the channel, alongside the owner lookup.
     const [owner]=await Promise.all([get(child(room,'owner')),onDisconnect(path).remove()])
     if(c.closed)return
     if(!owner.exists()){c.error(Object.assign(Error('Host not available'),{code:'room-unavailable'}));return}
      // Writes from this client are ordered. Queue the join behind creation
      // without waiting another network round trip. Only a lobby reply admits us.
      const created=set(child(path,'created'),Date.now())
      c.attach()
      c.ready()
      await created
      if(c.closed)await remove(path)
    }catch(e){c.error(e)}
   })()
   return c
  }
  offline(){
   this.epoch++;this.activating=false
   this.open=false;this.disconnected=true
   for(const stop of this.subs)stop()
   this.subs=[]
   for(const c of [...this.channels])c.end(false)
   this.emit('disconnected')
  }
  reconnect(){if(!this.destroyed&&this.online)this.activate()}
  disconnect(){this.offline()}
  destroy(){
   if(this.destroyed)return
   this.destroyed=true;this.epoch++;this.open=false
   this.stopConnected?.()
   for(const stop of this.subs)stop()
   this.subs=[]
   for(const c of [...this.channels])c.close()
   if(this.host)remove(this.room).catch(()=>{})
   this.emit('close')
  }
 }
}
