// Original Velocity X chassis and riding gear. Run node tools/vx-model.cjs.
// Profile sections are in metres, +Y up, front toward -Z. Generate one
// standard glTF binary, gzip wrapped for offline file:// WebView loading.
const fs=require('node:fs'),zlib=require('node:zlib'),T=require('../web/three-160.min.js')
const pi=Math.PI,V=(...a)=>new T.Vector3(...a)
const doc={asset:{version:'2.0',generator:'GameWePlay / Velocity X'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[{}]}
const buffers=[]
let bytes=0
function stream(data,n){
 const index=doc.bufferViews.length
 const a={bufferView:index,componentType:data instanceof Uint16Array?5123:5126,count:data.length/n,type:['','SCALAR','VEC2','VEC3'][n]}
 if(n===3){
  a.min=[Infinity,Infinity,Infinity];a.max=[-Infinity,-Infinity,-Infinity]
  data.forEach((x,i)=>{a.min[i%3]=Math.min(a.min[i%3],x);a.max[i%3]=Math.max(a.max[i%3],x)})
 }
 doc.accessors.push(a)
 doc.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:data.byteLength})
 const b=Buffer.alloc(Math.ceil(data.byteLength/4)*4)
 Buffer.from(data.buffer).copy(b);buffers.push(b);bytes+=b.length
 return index
}
function finish(name){
 const primitives=[]
 for(const [material,{p,n,uv,ids}] of parts){
  if(p.length/3>65535||ids.some(i=>i>=p.length/3))throw Error('Invalid GLB index in '+name)
  primitives.push({attributes:{POSITION:stream(new Float32Array(p),3),NORMAL:stream(new Float32Array(n),3),TEXCOORD_0:stream(new Float32Array(uv),2)},indices:stream(new Uint16Array(ids),1),material})
 }
 doc.scenes[0].nodes.push(doc.nodes.length)
 doc.nodes.push({name,mesh:doc.meshes.length})
 doc.meshes.push({name,primitives})
 parts.clear()
}
const parts=new Map()
function paint(name,c,m,r){
 const color=new T.Color(c)
 return doc.materials.push({name,doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[...color.toArray(),1],metallicFactor:m,roughnessFactor:r}})-1
}
const black=paint('Carbon',0x151922,.42,.31),lacquer=paint('Graphite',0x19202b,.61,.237),accent=paint('Paint',0xff5906,.49,.205),trim=paint('Decal',0xeef4ff,.34,.26),alloy=paint('Titanium',0xabb5c2,.91,.28),gold=paint('Fork',0xd79039,.88,.26),dark=paint('Anodized',0x41464d,.88,.32),motor=paint('Engine',0x666771,.82,.47),brass=paint('Ceramic',0x956749,.8,.34),glass=paint('Visor',0x091321,.78,.12),seat=paint('Leather',0x10141c,.04,.61),rim=paint('Rim',0xff7208,.65,.25),pipe=paint('Pipe',0x8792a3,.84,.3),rubber=paint('Rubber',0x0d0e10,.04,.56),red=paint('LED',0xff1425,0,.19),white=paint('Lamp',0xd1faff,0,.2),suit=paint('Suit',0xff6300,.18,.41)
const hide=paint('Stretch leather',0x1b2028,.06,.62),armor=paint('Armor',0x151922,.17,.43)
const panel=paint('Panel',0xce3612,.06,.48),yoke=paint('Yoke',0xf16913,.09,.42),lid=paint('Shell',0xe9410f,.32,.196)
const edge=paint('Binding',0x393d42,.13,.48),inlet=paint('Inlet',0x030407,.01,.93)
let detail=1
function add(mat,g){
 if(!parts.has(mat))parts.set(mat,{p:[],n:[],uv:[],ids:[]})
 const {p,n,uv,ids}=parts.get(mat),offset=p.length/3
 if(!g.index)throw Error('Missing index')
 for(const i of g.index.array)ids.push(i+offset)
 for(const [arr,attr,res] of [[p,'position',10000],[n,'normal',1000],[uv,'uv',1000]])for(const v of g.attributes[attr].array)arr.push(Math.round(v*res)/res)
}
function tube(mat,a,b,r,r2=r,n=10){
 const start=V(...a),end=V(...b),g=new T.CylinderGeometry(r2,r,start.distanceTo(end),n)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),end.clone().sub(start).normalize()))
 add(mat,g.translate(...start.lerp(end,.5).toArray()))
}
function bolt(mat,x,y,z,r,w=.01){tube(mat,[x-w,y,z],[x+w,y,z],r,r,8)}
function arc(mat,pts,r,n=12){add(mat,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,6))}
function torus(mat,x,y,z,r,b){add(mat,new T.TorusGeometry(r,b,6,detail?40:20).rotateY(pi/2).translate(x,y,z))}
function surface(mat,rows,cols,fn,flip=false){
 const p=[],idx=[],uv=[]
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  p.push(...fn(i,j));uv.push(j/cols,i/rows)
  if(i<rows&&j<cols){
   const a=i*(cols+1)+j,b=a+cols+1
   idx.push(...(flip?[a,b,a+1,b,b+1,a+1]:[a,a+1,b,b,a+1,b+1]))
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 // Weld the normal at the UV seam without joining hard panel edges.
 if(cols>3){
  const normals=g.attributes.normal
  for(let i=0;i<=rows;i++){
   const a=i*(cols+1),b=a+cols
   const n=V().fromBufferAttribute(normals,a).add(V().fromBufferAttribute(normals,b)).normalize()
   for(const j of [a,b])normals.setXYZ(j,n.x,n.y,n.z)
  }
 }
 add(mat,g)
}
// Smooth transverse stations, including camber and variable section exponent.
function loft(mat,rows,axis='z',ex=.78){
 // Smooth cross sections while preserving each panel's end points.
 if(detail)rows=rows.flatMap((a,i)=>{
  if(!i)return [a]
  const b=rows[i-1],c=rows[Math.max(0,i-2)],d=rows[Math.min(rows.length-1,i+1)]
  const mid=a.map((v,j)=>j?(9*(v+b[j])-c[j]-d[j])/16:(v+b[j])*.5)
  return [mid,a]
 })
 const n=detail?24:12
 const pow=x=>Math.sign(x)*Math.pow(Math.abs(x),ex)
 surface(mat,rows.length-1,n,(i,j)=>{
  const [s,c,w,h,x=0]=rows[i],a=2*pi*j/n
  return axis==='z'?[x+pow(Math.cos(a))*w,c+pow(Math.sin(a))*h,s]:[x+pow(Math.cos(a))*w,s,c+pow(Math.sin(a))*h]
 },axis==='y')
}
function blade(mat,k,rows){
 // Each row runs across the panel from an inner seam to its outer edge.
 surface(mat,rows.length-1,2,(i,j)=>{
  const [x,y,z,X,Y,Z]=rows[i],t=j/2
  return [k*(x+(X-x)*t+(j===1?.006:0)),y+(Y-y)*t,z+(Z-z)*t]
 },k<0)
}
function wheel(rear){
 const w=rear?.125:.079,n=detail?60:32
 const profile=[[-.64,.22],[-.93,.237],[-1,.27],[-.97,.307],[-.77,.334],[-.48,.35],[0,.356],[.48,.35],[.77,.334],[.97,.307],[1,.27],[.93,.237],[.64,.22]]
 surface(rubber,profile.length-1,n,(i,j)=>{
  const [x,r]=profile[i],a=j*2*pi/n;return [w*x,r*Math.cos(a),r*Math.sin(a)]
 },true)
 for(const k of [-1,1]){
  torus(dark,k*w*.82,0,0,.226,.014)
  torus(rim,k*(w*.82+.008),0,0,.231,.006)
  if(detail){
   torus(rubber,k*w,0,0,.267,.0025)
   torus(rubber,k*w,0,0,.282,.0018)
   for(let i=0;i<24;i++){
    const a=i*pi/12
    const pts=[[.92,.319,0],[.76,.337,.045],[.48,.352,.09],[.17,.357,.11]].map(([x,r,t])=>[k*w*x,Math.cos(a+t)*r,Math.sin(a+t)*r])
    arc(inlet,pts,.0022,4)
   }
  }
  const radius=rear?.106:.148,x=k*(rear?.103:.081)
  if(!rear||k===1){
   torus(alloy,x,0,0,radius,.009)
   torus(motor,x,0,0,radius-.015,.009)
   for(let i=0;i<8;i++){
    const a=pi*i/4
    tube(brass,[x,Math.cos(a)*.035,Math.sin(a)*.035],[x,Math.cos(a+.2)*(radius-.019),Math.sin(a+.2)*(radius-.019)],.009)
    if(detail){
     bolt(gold,x,Math.cos(a+.2)*(radius-.02),Math.sin(a+.2)*(radius-.02),.008)
     for(let j=0;j<4;j++)bolt(black,x,Math.cos(a+j*.19)*radius,Math.sin(a+j*.19)*radius,.0037)
    }
   }
  }
 }
 bolt(motor,0,0,0,.045,.105)
}
// Cowl modules share headstock, pegs and axle datums with the frame.
// Keep each silhouette at both detail levels so a distance swap preserves it.
function nose(kind){
 const round=kind===1||kind===3,street=kind===2,proto=kind===4,tour=kind===5
 if(round){
  // Cafe headlamp or twin endurance projectors inside a rounded half-fairing.
  if(kind===3){
   loft(accent,[[-1.06,.91,.186,.093],[-1.002,.922,.241,.144],[-.87,.918,.272,.19],[-.69,.9,.307,.19],[-.48,.818,.282,.207],[-.32,.766,.221,.141]])
   loft(glass,[[-1.032,1.01,.16,.007],[-.954,1.076,.186,.028],[-.775,1.155,.181,.038],[-.608,1.197,.155,.006]])
  }
  const count=kind===1?1:2
  for(let i=0;i<count;i++){
   const x=(i-(count-1)/2)*.197,z=count===1?-.87:-1.042,r=count===1?.145:.089
   tube(black,[x,.921,z+.18],[x,.921,z],r*.66,r,24)
   tube(alloy,[x,.921,z],[x,.921,z-.023],r,r*.96,32)
   tube(glass,[x,.921,z-.025],[x,.921,z-.029],r*.87,r*.87,24)
   add(white,new T.TorusGeometry(r*.724,.007,6,32).translate(x,.921,z-.035))
   tube(white,[x-r*.66,.921,z-.042],[x+r*.66,.921,z-.042],.009)
  }
 }else if(street){
  loft(black,[[-.926,.874,.061,.032],[-.875,.882,.148,.087],[-.784,.935,.187,.124],[-.631,.928,.13,.095]])
  loft(accent,[[-.928,.93,.048,.011],[-.84,.999,.157,.04],[-.711,1.076,.128,.008]])
  for(const k of [-1,1]){
   arc(white,[[k*.026,.867,-.939],[k*.093,.89,-.92],[k*.172,.951,-.834]],.013)
   tube(gold,[k*.122,.466,-.704],[k*.122,.997,-.52],.033)
  }
 }else{
  const z=proto?-1.121:tour?-1.003:-1.06,h=proto?.864:tour?.934:.90
  loft(accent,[[z,h,.092,.014],[z+.052,h+.014,.184,.059],[-.893,.922,.238,.113],[-.739,.91,.281,.151],[-.581,.849,.302,.183],[-.452,.806,.282,.175],[-.357,.788,.241,.076]],'z',proto?.62:.87)
  loft(glass,[[z+.048,h+.062,.069,.006],[-.916,1.013,.143,.03],[-.793,1.081,.157,.045],[-.661,tour?1.23:1.142,.146,.029],[-.569,tour?1.315:1.182,.136,.006]])
  for(const k of [-1,1]){
   const pts=[[k*.036,h-.009,z-.008],[k*.117,h+.022,z+.006],[k*.193,h+.057,z+.059],[k*.233,h+.085,-.92]]
   arc(inlet,pts,.036)
   arc(white,pts.map(([x,y,z])=>[x,y,z-.035]),proto?.008:.014)
   if(tour)arc(white,[[k*.134,.908,-1.025],[k*.196,.937,-.99],[k*.234,.987,-.931]],.015)
   blade(trim,k,[[.014,h+.025,z-.005,.066,h+.038,z+.009],[.149,1.011,-.916,.188,1.01,-.91],[.178,1.067,-.743,.218,1.038,-.714]])
   if(proto)for(const y of [.72,.8]){
    blade(black,k,[[.266,y,-.811,.405,y+.008,-.784],[.269,y-.008,-.747,.414,y+.023,-.699],[.273,y+.026,-.636,.398,y+.061,-.652]])
    tube(accent,[k*.406,y,-.783],[k*.405,y+.05,-.65],.011)
   }
  }
 }
 for(const k of [-1,1]){
  const bare=kind===1||street
  // Exposed triangulated engine cradle on naked bikes.
  if(bare){
   for(const [a,b,c,d] of [[.93,-.46,.654,-.25],[.654,-.25,.786,.09],[.786,.09,.864,-.16],[.864,-.16,.654,-.25],[.864,-.16,.93,-.46]]){
    tube(street?accent:alloy,[k*.233,a,b],[k*.23,c,d],.021)
   }
   for(let j=0;j<2;j++)arc(brass,[[k*(.08+j*.072),.641,-.348],[k*(.087+j*.065),.482,-.49],[k*(.111+j*.031),.224,-.344],[k*.136,.216,.069]],.025)
   if(street)blade(accent,k,[[.22,.96,-.42,.279,.86,-.521],[.272,.913,-.319,.281,.639,-.543],[.232,.858,-.12,.264,.81,-.305]])
   else{
    loft(accent,[[-.07,.757,.021,.03,k*.203],[.08,.729,.036,.095,k*.197],[.242,.738,.02,.057,k*.19]])
    for(let i=0;i<3;i++)tube(inlet,[k*.236,.746-i*.025,.044],[k*.236,.765-i*.025,.124],.006)
   }
  }else{
   // Contrasting upper sweep and replaceable lower aero skirt.
   arc(black,[[k*.231,.816,-.824],[k*.291,.785,-.689],[k*.319,.798,-.562],[k*.294,.79,-.469]],.011)
   arc(trim,[[k*.243,.825,-.817],[k*.303,.798,-.68],[k*.318,.81,-.558]],.006)
   blade(black,k,[[.201,.261,-.408,.176,.245,-.378],[.252,.268,-.308,.23,.212,-.279],[.255,.234,-.149,.227,.205,-.16],[.221,.244,.078,.19,.221,.086],[.191,.261,.2,.171,.255,.208]])
   for(const [x,y,z] of [[.319,.712,-.552],[.305,.617,-.347],[.266,.411,-.2],[.251,.291,-.118]])bolt(alloy,k*x,y,z,.006,.004)
   // Convex, closed side pods with inset vent shutters and belly pans.
   const end=tour?.258:proto?.114:.023
   loft(accent,[[-.847,.847,.024,.04,k*.22],[-.736,.808,.059,.108,k*.229],[-.577,.746,.079,.146,k*.236],[-.47,.607,.087,.231,k*.222],[-.329,.493,.073,.262,k*.213],[-.108,.414,.063,.191,k*.193],[end,.334,.042,.085,k*.186]],'z',kind===3?.99:.74)
   if(k<0)loft(kind===3?trim:accent,[[-.436,.348,.122,.021],[-.36,.336,.224,.109],[-.181,.315,.246,.112],[.144,.301,.22,.085],[.322,.31,.135,.027]],'z')
   blade(inlet,k,[[.302,.767,-.692,.311,.717,-.603],[.325,.754,-.534,.312,.538,-.449],[.307,.68,-.388,.286,.432,-.278],[.274,.627,-.239,.281,.536,-.241]])
   for(let i=0;i<(tour?3:2);i++){
    const z=-.51+i*.061
    arc(proto?accent:dark,[[k*(.329-.011*i),.727,z],[k*(.322-.011*i),.631,z+.027],[k*(.308-.011*i),.551,z+.096]],.008)
   }
   blade(trim,k,[[.238,.27,-.311,.239,.251,-.301],[.275,.37,-.145,.261,.275,-.154],[.237,.332,.065,.235,.277,.076],[.205,.328,.2,.192,.313,.208]])
  }
  // Mirrors with stalks, convex inserts and handlebar levers.
  const root=bare?-.51:-.698,top=bare?1.156:1.123
  tube(black,[k*(bare?.302:.207),bare?.969:.991,root],[k*.366,top,root-.051],.011,.017)
  loft(black,[[root-.087,top,.035,.023,k*.378],[root-.064,top,.084,.046,k*.387],[root-.024,top,.076,.041,k*.39]])
  loft(alloy,[[root-.023,top,.067,.032,k*.389],[root-.016,top,.06,.031,k*.389],[root-.013,top,.004,.004,k*.389]])
  arc(alloy,[[k*.235,.96,-.532],[k*.281,.966,-.563],[k*.375,.945,-.563]],.006)
 }
}
function tail(kind){
 const long=kind===1,retro=kind===2,short=kind===3
 const end=long?1.119:retro?.936:short?.762:.964,y=long?.921:retro?.905:short?1.06:1.011
 if(retro){
  loft(seat,[[.202,.828,.143,.033],[.433,.847,.179,.071],[.709,.858,.165,.066],[.844,.869,.138,.044]])
  for(let j=0;j<6;j++)arc(hide,[[-.154,.886,.418+j*.042],[0,.918,.418+j*.042],[.154,.886,.418+j*.042]],.006)
  loft(accent,[[.647,.908,.166,.076],[.707,.921,.171,.115],[.836,.91,.157,.101],[.915,.887,.119,.069]])
 }else{
  loft(accent,[[.41,.921,.129,.018],[.51,.939,.172,.068],[.639,.967,.19,.076],[end-.045,y,.149,.048],[end,y,.098,.019]])
  if(long)loft(seat,[[.395,.918,.133,.028],[.525,.974,.171,.06],[.83,.992,.19,.044],[1.026,.973,.165,.036]])
 }
 for(const k of [-1,1]){
  tube(dark,[k*.142,.776,.252],[k*.13,y-.04,end-.045],.019,.012)
  if(long){
   loft(accent,[[.432,.714,.046,.096,k*.25],[.596,.717,.12,.157,k*.255],[.927,.718,.129,.164,k*.255],[1.046,.72,.093,.14,k*.252],[1.074,.72,.027,.06,k*.253]],'z',.49)
   tube(black,[k*.377,.739,.561],[k*.388,.739,.928],.022)
   arc(trim,[[k*.377,.761,.609],[k*.391,.765,.826],[k*.381,.771,.975]],.007)
   tube(red,[k*.212,.791,1.063],[k*.326,.791,1.054],.012)
  }
  if(retro){
   tube(black,[k*.077,y,end-.08],[k*.077,y,end+.016],.054,.05,20)
   tube(red,[k*.077,y,end+.016],[k*.077,y,end+.025],.041,.041,20)
  }else{
   arc(black,[[k*.005,y-.018,end],[k*.067,y,end+.014],[k*.149,y+.01,end-.046],[k*.189,.954,.623]],.028)
   arc(red,[[k*.012,y-.014,end+.029],[k*.078,y+.003,end+.036],[k*.155,y+.018,end-.018],[k*.193,.967,.632]],.012)
   if(!short)arc(trim,[[k*.182,.919,.505],[k*.197,.962,.639],[k*.165,y+.021,end-.062]],.008)
  }
 }
 if(retro||long){
  tube(black,[0,y-.044,end-.062],[0,y-.205,end+.099],.021)
  add(dark,new T.BoxGeometry(.213,.118,.017).rotateX(-.37).translate(0,y-.181,end+.105))
 }
}
function silencer(kind){
 const length=kind===1?.577:kind===2?.922:kind===3?.946:.782
 const height=kind===1?.347:kind===2?.839:kind===3?.393:.592
 for(const k of kind===0||kind===2?[-1,1]:[1]){
  const under=kind===2
  const path=t=>[k*(under?.11:.227+.034*t),height-(1-t)*(under?.028:kind===1?.137:.232),length-(1-t)*(under?.277:kind===1?.267:.537)]
  const radius=under?.062:kind===1?.086:kind===3?.073:.078
  arc(brass,[[k*.139,.45,-.231],[k*.15,.226,-.101],[k*.194,.231,.173],path(0)],.026)
  tube(pipe,path(0),path(.19),.03,radius,18)
  tube(kind===1?black:pipe,path(.19),path(.872),radius,radius,kind===1?6:20)
  for(const t of [.24,.73])tube(dark,path(t),path(t+.04),radius+.004,radius+.004,18)
  tube(alloy,path(.871),path(.95),radius,radius*.81,18)
  tube(black,path(.95),path(1),radius*.81,radius*.76,18)
  tube(inlet,path(1),path(1.007),radius*.61,radius*.61,18)
  if(!under)tube(dark,path(.709),[k*.136,.765,.404],.015)
 }
}
function spokes(kind,rear){
 const count=[6,3,10,5][kind],w=rear?.102:.066
 for(let i=0;i<count;i++){
  const a=i*2*pi/count
  for(const k of [-1,1]){
   const pos=(r,t)=>[k*(r<.1?.031:w*.73),r*Math.cos(a+t),r*Math.sin(a+t)]
   if(kind===2)tube(alloy,pos(.036,0),pos(.224,k*.35),.008,.004,6)
   else if(kind===1){
    for(let j=-1;j<2;j++)tube(rim,pos(.034,j*.3),pos(.22,.38+j*.119),.024,.021,8)
   }else if(kind===3){
    tube(rim,pos(.042,0),pos(.141,.024),.021,.012)
    for(let j of [-1,1])tube(rim,pos(.123,.024),pos(.22,j*.21),.014,.009)
   }else tube(rim,pos(.044,0),pos(.22,.21),.017,.01)
  }
 }
}
function chassis(){
 loft(accent,[[-.64,.87,.025,.03],[-.52,.88,.175,.118],[-.36,.91,.222,.147],[-.21,.922,.231,.158],[-.075,.91,.21,.139],[.025,.854,.181,.106],[.114,.812,.112,.047],[.16,.806,.03,.014]])
 loft(seat,[[.03,.812,.085,.015],[.1,.817,.133,.029],[.25,.836,.149,.037],[.39,.877,.15,.052],[.5,.933,.13,.055],[.56,.97,.12,.025]])
 loft(black,[[-.55,.363,.09,.03],[-.425,.369,.198,.14],[-.225,.384,.225,.18],[.13,.323,.21,.106],[.33,.304,.125,.055],[.39,.33,.03,.012]])
 loft(motor,[[-.377,.583,.195,.128],[-.26,.59,.218,.181],[-.02,.554,.189,.158],[.105,.535,.142,.1]])
 for(const k of [-1,1]){
  arc(trim,[[k*.217,.932,-.365],[k*.23,.98,-.267],[k*.21,.999,-.112],[k*.176,.935,.016]],.006)
  tube(dark,[k*.156,.802,.24],[k*.196,.728,-.314],.042,.065)
  tube(black,[k*.169,.746,.158],[k*.183,.499,.074],.05)
  tube(black,[k*.145,.811,.239],[k*.172,.903,.572],.027)
  tube(dark,[k*.154,.505,.047],[k*.212,.411,.228],.015)
  tube(alloy,[k*.18,.418,.239],[k*.298,.418,.239],.014)
  bolt(brass,k*.193,.518,-.069,.106,.024)
  bolt(motor,k*.219,.518,-.069,.073,.007)
  bolt(dark,k*.229,.518,-.069,.046,.006)
  bolt(alloy,k*.205,.512,.107,.035,.016)
  for(let i=0;i<8&&detail;i++){
   bolt(alloy,k*.221,.518+Math.sin(i*pi/4)*.092,-.069+Math.cos(i*pi/4)*.092,.007)
   tube(motor,[k*.187,.61+i*.017,-.37],[k*.209,.605+i*.017,-.117],.008)
  }
  tube(black,[k*.148,.974,-.52],[k*.352,.94,-.507],.019)
  tube(seat,[k*.229,.946,-.51],[k*.36,.945,-.51],.025)
 }
 loft(black,[[-.516,.634,.149,.025],[-.435,.624,.181,.153],[-.352,.665,.181,.135],[-.271,.65,.125,.12]])
 loft(dark,[[-.131,.649,.139,.094],[.045,.619,.161,.151],[.146,.635,.155,.134],[.207,.718,.112,.056]])
 for(const k of [-1,1]){
  tube(dark,[k*.116,.786,-.449],[k*.116,1.004,-.554],.035)
  tube(black,[k*.118,.942,-.546],[k*.084,.927,-.776],.022)
  tube(black,[k*.13,.955,-.597],[k*.079,.847,-.754],.016)
  tube(dark,[k*.16,.801,.201],[k*.139,.527,.084],.045)
  tube(motor,[k*.144,.674,.121],[k*.199,.451,.238],.026)
  tube(black,[k*.179,.581,.162],[k*.127,.754,.397],.029)
  bolt(black,k*.185,.559,.129,.079,.029)
  bolt(alloy,k*.215,.56,.129,.03,.005)
  bolt(inlet,k*.229,.516,-.07,.039,.008)
  bolt(gold,k*.237,.516,-.07,.018,.006)
  for(let i=0;i<(detail?9:4);i++){
   const y=.574+i*.017
   tube(dark,[k*.19,y,.165],[k*.19,y+.016,-.035],.006,.006,6)
   tube(motor,[k*.179,y,-.44],[k*.18,y+.011,-.361],.006,.006,6)
  }
  arc(black,[[k*.202,.723,-.149],[k*.211,.672,.087],[k*.17,.694,.175],[k*.179,.767,.221]],.009)
  arc(hide,[[k*.158,.796,.11],[k*.168,.781,.255],[k*.154,.865,.472]],.019)
 }
 // Shock body, pivot and rear hugger.
 tube(motor,[0,.432,.344],[0,.749,.208],.031,.026,14)
 tube(dark,[0,.416,.35],[0,.45,.336],.056,.056,14)
 tube(dark,[0,.727,.218],[0,.777,.198],.051,.051,14)
 loft(black,[[.29,.545,.107,.036],[.445,.645,.132,.022],[.612,.708,.119,.018],[.778,.732,.103,.011],[.851,.72,.08,.006]])
 tube(motor,[0,1.07,-.22],[0,1.085,-.22],.064)
 tube(dark,[0,1.085,-.22],[0,1.088,-.22],.045)
}

function ridingGear(){
 detail=1
 // Torso local Y is the spine. The waist is the pivot for braking and tuck.
 loft(panel,[[0,0,.156,.125],[.092,0,.174,.126],[.235,-.008,.16,.112],[.354,-.016,.187,.136],[.463,-.02,.22,.144],[.541,-.018,.231,.126],[.602,-.01,.157,.096],[.637,0,.083,.074]],'y')
 loft(yoke,[[.145,.113,.066,.015],[.26,.12,.122,.034],[.408,.124,.119,.065],[.504,.113,.107,.062],[.596,.077,.069,.017]],'y')
 for(const k of [-1,1]){
  // Tailored leather panels, rear piping and shoulder sliders.
  arc(suit,[[k*.14,.073,.081],[k*.147,.24,.062],[k*.151,.346,.091],[k*.204,.442,.066],[k*.217,.519,.054]],.008)
  arc(edge,[[k*.118,.097,.104],[k*.094,.224,.106],[k*.158,.31,.067],[k*.179,.443,.071]],.004)
  loft(armor,[[.433,-.004,.048,.065,k*.183],[.489,0,.088,.099,k*.198],[.549,-.006,.091,.104,k*.196],[.592,0,.08,.084,k*.18],[.622,.013,.036,.046,k*.155]],'y')
  arc(suit,[[k*.127,.614,.046],[k*.188,.588,.072],[k*.234,.558,.086],[k*.265,.527,.068],[k*.26,.482,.026]],.009)
  arc(edge,[[k*.127,.583,.077],[k*.206,.564,.091],[k*.248,.51,.094],[k*.272,.468,.033]],.004)
  arc(trim,[[k*.11,.23,.121],[k*.119,.376,.142],[k*.15,.479,.113],[k*.173,.552,.064]],.006)
 }
 for(const k of [-1,1]){
  arc(hide,[[k*.122,.093,-.08],[k*.126,.239,-.083],[k*.182,.404,-.078],[k*.164,.533,-.11]],.01)
  arc(armor,[[k*.171,.54,-.099],[k*.11,.49,-.149],[0,.453,-.181]],.019)
  arc(trim,[[k*.188,.529,-.097],[k*.124,.474,-.145],[0,.437,-.181]],.006)
  for(let j=0;j<4;j++){
   const y=.22+j*.028
   arc(hide,[[k*.174,y,.022],[k*.162,y-.011,-.045],[k*.136,y+.001,-.081]],.004,6)
  }
 }
 for(let i=0;i<6;i++){
  const y=.065+i*.018
  arc(hide,[[-.14,y,.081],[0,y-.014,.128],[.14,y,.081]],.007)
 }
 for(const k of [-1,1]){
  arc(suit,[[k*.004,.306,.161],[k*.036,.32,.166],[k*.089,.393,.164],[k*.121,.431,.124]],.005)
  arc(armor,[[k*.007,.252,.143],[k*.053,.31,.157],[k*.114,.412,.14]],.009)
 }
 for(const k of [-1,1]){
  for(let i=0;i<4;i++)arc(edge,[[k*.126,.17+i*.023,.064],[k*.152,.161+i*.024,.028],[k*.149,.184+i*.023,-.028]],.004,6)
  // Ribbed expansion gussets and contrasting shoulder yoke.
  arc(trim,[[k*.109,.322,.158],[k*.043,.302,.182],[0,.3,.184]],.009)
 }
 finish('Torso')
 loft(lid,[[-.17,-.063,.064,.05],[-.133,-.048,.128,.119],[-.066,-.019,.15,.156],[.025,.002,.157,.173],[.096,.027,.145,.144],[.144,.029,.111,.116],[.174,.027,.056,.072],[.181,.027,.003,.008]],'y',.91)
 loft(glass,[[-.065,-.12,.117,.079],[-.028,-.109,.15,.102],[.035,-.095,.161,.106],[.076,-.091,.149,.086],[.085,-.075,.127,.074]],'y',.88)
 for(const k of [-1,1]){
  arc(suit,[[k*.074,.107,-.127],[k*.071,.155,-.066],[k*.058,.172,.056],[k*.072,.12,.153],[k*.08,.047,.179]],.011)
  arc(trim,[[k*.139,-.068,-.083],[k*.155,-.01,.024],[k*.131,.019,.129],[k*.045,-.017,.175]],.006)
  bolt(dark,k*.158,.009,-.056,.027,.004)
 }
 arc(black,[[-.133,.039,.107],[0,.044,.201],[.133,.039,.107]],.013)
 for(const k of [-1,1]){
  arc(edge,[[k*.015,.09,-.179],[k*.114,.081,-.152],[k*.153,.05,-.081]],.005)
  arc(black,[[k*.03,-.072,-.194],[k*.117,-.052,-.16],[k*.154,-.028,-.089]],.009)
  arc(hide,[[k*.045,-.139,-.154],[k*.106,-.131,-.109],[k*.131,-.111,-.054]],.007)
  arc(suit,[[k*.028,.1,.17],[k*.068,.077,.184],[k*.138,.018,.094],[k*.153,-.02,.009]],.005)
 }
 arc(inlet,[[-.092,.113,-.115],[0,.109,-.13],[.092,.113,-.115]],.007)
 for(const k of [-1,1]){
  arc(yoke,[[k*.051,.136,-.069],[k*.091,.138,.065],[k*.12,.096,.119],[k*.125,.059,.154]],.013)
  arc(inlet,[[k*.097,-.11,-.129],[k*.059,-.113,-.166],[k*.016,-.108,-.181]],.008)
 }
 finish('Helmet')
 for(const [name,w,h] of [['Sleeve',.095,.073],['Glove',.081,.052],['Thigh',.134,.096],['Boot',.099,.068]]){
  const leg=name==='Thigh'||name==='Boot',bent=name==='Sleeve'||name==='Boot'
  const profile=[[0,.83],[.087,.97],[.14,1],[.3,.98],[.38,.95],[.44,.973],[.48,.936],[.52,.957],[.62,1.01],[.79,1.038],[.88,1],[.96,1.025],[1,.89]]
  loft(leg?seat:name==='Sleeve'?panel:yoke,profile.map(([y,r])=>{
   const size=(w*(1-y)+h*y)*r
   return [y,(bent?-.009:.012)*Math.sin(y*pi),size,size*(leg?1.09:.97)]
  }),'y',.9)
  for(let i=0;i<4;i++){
   const y=.34+i*.047,r=(w*(1-y)+h*y)*.97
   arc(hide,[[-.86*r,y,.53*r],[0,y-.026,.99*r],[.86*r,y,.53*r]],.005,6)
  }
  for(const k of [-1,1]){
   for(let i=0;i<4;i++){
    const y=.15+i*.048
    arc(black,[[k*w*.87,y,-w*.43],[k*w,y+.037,0],[k*w*.85,y+.025,w*.46]],.005,6)
   }
   arc(suit,[[k*w,.13,0],[k*w*.94,.34,.015],[k*h*1.12,.66,0],[k*h,.95,-.01]],.005)
   arc(trim,[[k*w*.93,.28,.026],[k*h*1.1,.62,.024],[k*h,.88,.025]],.0025)
  }
  finish(name)
 }
}
// Below about 65 screen pixels the rider's separate fingers and articulated
// equipment are subpixel. Bake the racing crouch as one low-detail assembly.
function distantRider(){
 detail=0
 loft(panel,[[-.53,1.27,.123,.083],[-.2,1.22,.22,.15],[.01,1.12,.19,.14],[.24,.945,.18,.135],[.375,.922,.095,.06]])
 loft(lid,[[-.599,1.34,.046,.045],[-.502,1.389,.145,.124],[-.403,1.4,.154,.168],[-.284,1.385,.113,.138],[-.245,1.361,.006,.078]])
 for(const k of [-1,1]){
  const shoulder=[k*.199,1.236,-.165],elbow=[k*.339,1.02,-.248]
  const knee=[k*.256,.651,-.132],hip=[k*.1,.933,.264]
  tube(seat,hip,knee,.117,.098,8)
  tube(black,knee,[k*.215,.445,.235],.098,.064,8)
  tube(armor,shoulder,elbow,.099,.074,8)
  tube(armor,elbow,[k*.294,.951,-.505],.077,.059,8)
  arc(suit,[[k*.069,1.523,-.495],[k*.076,1.53,-.364],[k*.081,1.43,-.258]],.012,4)
  arc(suit,[[k*.249,1.283,-.16],[k*.183,1.264,-.025],[k*.121,1.189,.126],[k*.121,1.035,.29]],.015,5)
 }
 finish('Crouch')
}
for(detail of [1,0]){
 chassis();finish('Chassis'+detail)
 wheel(false);finish('Front'+detail)
 wheel(true);finish('Rear'+detail)
 for(let i=0;i<6;i++){
  nose(i);finish('Nose'+i+'-'+detail)
  if(i<4){tail(i);finish('Tail'+i+'-'+detail)}
 }
}
detail=1
for(let i=0;i<4;i++){
 silencer(i);finish('Pipe'+i)
 for(const rear of [true,false]){
  spokes(i,rear);finish((rear?'Back':'Spoke')+i)
 }
}
ridingGear()
distantRider()
// Lossless packed surface texture embedded in the GLB. R and G encode grain
// slopes, G modulates roughness, and B holds the larger wet/dry variations.
function packedSurface(size){
 const uint=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
 const chunk=(name,data)=>{
  const contents=Buffer.concat([Buffer.from(name),data])
  return Buffer.concat([uint(data.length),contents,uint(zlib.crc32(contents))])
 }
 const header=Buffer.concat([uint(size),uint(size),Buffer.from([8,2,0,0,0])])
 let seed=5309
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const pixels=Buffer.alloc(size*(size*3+1))
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*(size*3+1)+3*x+1,g=rand()
  const pattern=Math.sin(2*pi*x/size*7+Math.sin(y*4*pi/size))
  pixels[i]=104+rand()*48
  pixels[i+1]=76+g*105
  pixels[i+2]=Math.min(255,95+67*pattern+g*95)
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))])
}
const packed=packedSurface(256)
doc.images=[{mimeType:'image/png',bufferView:doc.bufferViews.length,name:'Surface'}]
doc.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:packed.length})
const image=Buffer.alloc(Math.ceil(packed.length/4)*4)
packed.copy(image);buffers.push(image);bytes+=image.length
doc.buffers[0].byteLength=bytes
const json=Buffer.from(JSON.stringify(doc)),padded=Buffer.alloc(Math.ceil(json.length/4)*4,32)
json.copy(padded)
const glb=Buffer.concat([Buffer.alloc(20),padded,Buffer.alloc(8),...buffers])
for(const [i,v] of [0x46546c67,2,glb.length,padded.length,0x4e4f534a].entries())glb.writeUInt32LE(v,i*4)
glb.writeUInt32LE(bytes,20+padded.length);glb.writeUInt32LE(0x004e4942,24+padded.length)
if(process.argv[2])fs.writeFileSync(process.argv[2],glb)
fs.writeFileSync('web/velocity-glb.js','// Velocity X • gzip-compressed glTF 2.0 binary. Generated by tools/vx-model.cjs\nwindow.vxBinary="'+zlib.gzipSync(glb,{level:9}).toString('base64')+'";\n')
const rev=require('node:crypto').createHash('sha256').update(fs.readFileSync('web/velocity-glb.js')).digest('hex').slice(0,12)
console.log('Use ?v='+rev+' for the motorcycle pack in web/index.html')

