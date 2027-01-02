// A shared, in-memory stand-in for the Firebase SDK, for browser tests of friend rooms
// that can't reach Firebase. Pages load fake firebase-app/auth/database modules (routed
// from gstatic) that talk to this server: writes and listener registrations over HTTP,
// in order per page, and listener events over Server-Sent Events, in order per page.
// Security rules aren't modelled. stats counts the room messages, like Firebase downloads.
const PREFIX='/__fakefb/'

const appModule=`const apps=[]
export const getApps=()=>apps
export function initializeApp(options,name){const app={name,options};apps.push(app);return app}`

const authModule=`export const inMemoryPersistence={type:'NONE'}
const auths=new Map()
export function initializeAuth(app){const auth={app,currentUser:null};auths.set(app,auth);return auth}
export const getAuth=app=>auths.get(app)||initializeAuth(app)
export async function signInAnonymously(auth){
 auth.currentUser={uid:'u'+crypto.getRandomValues(new Uint32Array(2)).join('')}
 return {user:auth.currentUser}
}`

const databaseModule=`const base=location.origin+'${PREFIX}',client=crypto.getRandomValues(new Uint32Array(2)).join('-')
const listeners=new Map(),connected=new Set()
let source,online=false,next=0,serial=0,writing=false
const pending=[]
const ref=(db,path='')=>({path,key:path.split('/').at(-1)||null,toString(){return path}})
const snap=(path,val)=>({key:path.split('/').at(-1),ref:ref(null,path),val:()=>val,exists:()=>val!=null})
function op(body){
 return new Promise((resolve,reject)=>{
  pending.push({body,resolve,reject})
  if(!writing){writing=true;queueMicrotask(flush)}
 })
}
// The real SDK multiplexes writes on one connection. Preserve all operations,
// their order and individual replies without a round trip per listener event.
async function flush(){
 while(pending.length){
  const batch=pending.splice(0,32)
  try{
   const response=await fetch(base+'op',{method:'POST',body:JSON.stringify({client,batch:batch.map(item=>item.body)})})
   const results=await response.json()
   if(!response.ok||results.length!==batch.length)throw Error('Incomplete Firebase test reply')
   results.forEach((reply,i)=>reply.error?batch[i].reject(Error(reply.error)):batch[i].resolve(reply))
  }catch(error){for(const item of batch)item.reject(error)}
 }
 writing=false
}
function start(){
 if(source)return
 source=new EventSource(base+'events?client='+client)
 source.onopen=()=>{online=true;for(const fn of connected)fn(snap('.info/connected',true))}
 source.onmessage=e=>{const m=JSON.parse(e.data),l=listeners.get(m.id);if(l)l(snap(m.path,m.val))}
}
function listen(type,r,fn){
 if(r.path==='.info/connected'){
  connected.add(fn);queueMicrotask(()=>connected.has(fn)&&fn(snap('.info/connected',online)))
  return ()=>connected.delete(fn)
 }
 const id=++next;listeners.set(id,fn);op({op:'listen',type,path:r.path,id}).catch(()=>{})
 return ()=>{if(listeners.delete(id))op({op:'unlisten',id}).catch(()=>{})}
}
export function getDatabase(){start();return {}}
export {ref}
export const child=(r,p)=>ref(null,r.path?r.path+'/'+p:p)
export const onValue=(r,fn)=>listen('value',r,fn)
export const onChildAdded=(r,fn)=>listen('added',r,fn)
export const onChildRemoved=(r,fn)=>listen('removed',r,fn)
export const set=(r,val)=>op({op:'set',path:r.path,val}).then(()=>{})
export const remove=r=>op({op:'remove',path:r.path}).then(()=>{})
export const get=r=>op({op:'get',path:r.path}).then(j=>snap(r.path,j.val))
export const push=r=>child(r,Date.now().toString(36).padStart(9,'0')+(++serial).toString(36).padStart(6,'0')+client)
export const onDisconnect=r=>({remove:()=>op({op:'ondisconnect',path:r.path}).then(()=>{})})`

function createFakeFirebase(){
 const data=new Map(),clients=new Map()
 const stats={messages:0,chars:0,byType:{}}
 const getClient=id=>{
  if(!clients.has(id))clients.set(id,{id,res:null,queue:[],listeners:new Map(),disconnects:[]})
  return clients.get(id)
 }
 const within=(path,root)=>path===root||path.startsWith(root+'/')
 const value=path=>data.has(path)?data.get(path):[...data.keys()].some(k=>k.startsWith(path+'/'))?{}:null
 const kids=path=>new Set([...data.keys()].filter(k=>k.startsWith(path+'/')).map(k=>k.slice(path.length+1).split('/')[0]).sort())
 function emit(client,id,path,val){
  const line='data: '+JSON.stringify({id,path,val})+'\n\n'
  if(client.res)client.res.write(line);else client.queue.push(line)
 }
 function notify(changed){
  for(const client of clients.values())for(const [id,l] of client.listeners){
   if(l.type==='value'){
    if(within(l.path,changed)||within(changed,l.path))emit(client,id,l.path,value(l.path))
    continue
   }
   const now=kids(l.path)
   if(l.type==='added')for(const k of now)if(!l.kids.has(k))emit(client,id,l.path+'/'+k,value(l.path+'/'+k))
   if(l.type==='removed')for(const k of l.kids)if(!now.has(k))emit(client,id,l.path+'/'+k,null)
   l.kids=now
  }
 }
 function erase(path){
  for(const k of [...data.keys()])if(within(k,path))data.delete(k)
 }
 function count(path,val){
  if(!/\/(g2h|h2g)\/[^/]+$/.test(path)||typeof val!=='string')return
  stats.messages++;stats.chars+=val.length
  let t='?';try{const m=JSON.parse(val);t=m.t==='v'?'v:'+m.k:m.t}catch{}
  stats.byType[t]=(stats.byType[t]||0)+1
 }
 const ops={
  listen(c,{type,path,id}){
   const l={type,path,kids:kids(path)};c.listeners.set(id,l)
   if(type==='value')emit(c,id,path,value(path))
   if(type==='added')for(const k of l.kids)emit(c,id,path+'/'+k,value(path+'/'+k))
  },
  unlisten(c,{id}){c.listeners.delete(id)},
  set(c,{path,val}){erase(path);if(val!=null)data.set(path,val);count(path,val);notify(path)},
  remove(c,{path}){erase(path);notify(path)},
  get(c,{path}){return {val:value(path)}},
  ondisconnect(c,{path}){c.disconnects.push(path)}
 }
 function handle(req,res){
  const url=new URL(req.url,'http://localhost')
  if(!url.pathname.startsWith(PREFIX))return false
  if(url.pathname===PREFIX+'events'){
   const client=getClient(url.searchParams.get('client'))
   res.writeHead(200,{'content-type':'text/event-stream','cache-control':'no-store',connection:'keep-alive'})
   res.write(': open\n\n');client.res=res
   for(const line of client.queue.splice(0))res.write(line)
   req.on('close',()=>{
    if(client.res!==res)return
    clients.delete(client.id)
    for(const path of client.disconnects){erase(path);notify(path)}
   })
   return true
  }
  if(url.pathname===PREFIX+'op'&&req.method==='POST'){
   let body=''
   req.on('data',d=>body+=d)
   req.on('end',()=>{
    let reply
    try{
     const m=JSON.parse(body),client=getClient(m.client)
     const apply=item=>{
      try{return ops[item.op](client,item)||{}}catch(e){return {error:String(e.message||e)}}
     }
     reply=Array.isArray(m.batch)?m.batch.map(apply):apply(m)
    }catch(e){reply={error:String(e.message||e)}}
    res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify(reply))
   })
   return true
  }
  res.writeHead(404).end()
  return true
 }
 const modules={'firebase-app.js':appModule,'firebase-auth.js':authModule,'firebase-database.js':databaseModule}
 function route(context){
  return context.route('https://www.gstatic.com/firebasejs/**',r=>{
   const name=new URL(r.request().url()).pathname.split('/').pop()
   if(!modules[name])return r.abort()
   r.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:modules[name]})
  })
 }
 return {handle,route,data,stats}
}
module.exports={createFakeFirebase}
