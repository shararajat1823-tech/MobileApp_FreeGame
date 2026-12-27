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
const black=paint('Carbon',0x151922,.42,.31),lacquer=paint('Graphite',0x222a35,.7,.19),accent=paint('Paint',0xff5906,.49,.205),trim=paint('Decal',0xeef4ff,.34,.26),alloy=paint('Titanium',0xabb5c2,.91,.28),gold=paint('Fork',0xd79039,.88,.26),dark=paint('Anodized',0x41464d,.88,.32),motor=paint('Engine',0x666771,.82,.47),brass=paint('Ceramic',0x956749,.8,.34),glass=paint('Visor',0x19344e,.82,.095),seat=paint('Leather',0x10131b,.07,.55),rim=paint('Rim',0xff7208,.65,.25),pipe=paint('Pipe',0x8792a3,.84,.3),rubber=paint('Rubber',0x141416,.02,.66),red=paint('LED',0xff1425,0,.19),white=paint('Lamp',0xd1faff,0,.2),suit=paint('Suit',0xff6300,.18,.41)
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
 g.setIndex(idx);g.computeVertexNormals();add(mat,g)
}
// Smooth transverse stations, including camber and variable section exponent.
function loft(mat,rows,axis='z',ex=.78){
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
 const w=rear?.115:.074,n=detail?60:32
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
    arc(seat,pts,.0023,4)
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
 for(let i=0;i<6;i++){
  const a=i*pi/3
  for(const k of [-1,1])tube(lacquer,[k*.046,.044*Math.cos(a),.044*Math.sin(a)],[k*w*.65,.22*Math.cos(a+.17*k),.22*Math.sin(a+.17*k)],.018,.009)
 }
}
function chassis(){
 loft(lacquer,[[-.64,.87,.025,.03],[-.52,.88,.175,.118],[-.36,.91,.222,.147],[-.21,.922,.231,.158],[-.075,.91,.21,.139],[.025,.854,.181,.106],[.114,.812,.112,.047],[.16,.806,.03,.014]])
 loft(seat,[[.03,.812,.085,.015],[.1,.817,.133,.029],[.25,.836,.149,.037],[.39,.877,.15,.052],[.5,.933,.13,.055],[.56,.97,.12,.025]])
 loft(black,[[.17,.742,.063,.02],[.34,.805,.15,.065],[.56,.89,.192,.082],[.72,.951,.161,.062],[.91,1.007,.13,.034],[.955,1.03,.061,.006]])
 loft(lacquer,[[.405,.921,.13,.024],[.565,.975,.164,.055],[.731,1.005,.157,.045],[.94,1.037,.102,.009]])
 loft(black,[[-1.015,.895,.066,.009],[-.965,.898,.157,.031],[-.87,.917,.218,.075],[-.755,.94,.26,.112],[-.61,.91,.28,.121],[-.475,.822,.245,.132],[-.361,.777,.121,.065]])
 loft(glass,[[-.98,.924,.066,.005],[-.864,.997,.139,.026],[-.753,1.072,.14,.035],[-.624,1.136,.121,.024],[-.532,1.17,.106,.004]])
 loft(black,[[-.55,.363,.09,.03],[-.425,.369,.198,.14],[-.225,.384,.225,.18],[.13,.323,.21,.106],[.33,.304,.125,.055],[.39,.33,.03,.012]])
 loft(motor,[[-.377,.583,.195,.128],[-.26,.59,.218,.181],[-.02,.554,.189,.158],[.105,.535,.142,.1]])
 for(const k of [-1,1]){
  // Upper bodywork, split intake blades, belly pan and rear cowl.
  blade(accent,k,[[.047,.903,-1.015,.105,.882,-.99],[.162,.951,-.938,.178,.876,-.956],[.216,.982,-.837,.24,.863,-.86],[.224,1.021,-.68,.282,.815,-.684],[.227,.975,-.508,.305,.767,-.538],[.243,.883,-.334,.312,.725,-.39],[.274,.732,-.238,.297,.71,-.276]])
  blade(lacquer,k,[[.172,.858,-.93,.16,.849,-.92],[.237,.864,-.827,.213,.808,-.838],[.281,.824,-.671,.258,.749,-.678],[.301,.767,-.527,.281,.687,-.537],[.309,.731,-.377,.292,.694,-.385]])
  blade(black,k,[[.224,.805,-.792,.201,.779,-.762],[.266,.75,-.692,.194,.708,-.561],[.29,.723,-.548,.204,.376,-.421],[.308,.708,-.383,.229,.278,-.32],[.281,.738,-.213,.223,.258,-.118],[.219,.611,-.131,.224,.345,.115]])
  blade(lacquer,k,[[.288,.738,-.606,.27,.711,-.571],[.31,.711,-.497,.229,.372,-.393],[.314,.718,-.389,.229,.286,-.26],[.287,.692,-.27,.252,.532,-.24],[.27,.67,-.193,.262,.626,-.172]])
  arc(accent,[[k*.304,.722,-.558],[k*.316,.678,-.411],[k*.276,.52,-.348],[k*.24,.362,-.292]],.009)
  for(let i=0;i<4;i++)arc(black,[[k*.305,.714-i*.026,-.5],[k*.313,.704-i*.026,-.46],[k*.304,.685-i*.026,-.383]],.008)
  blade(trim,k,[[.287,.855,-.662,.286,.847,-.67],[.31,.823,-.505,.31,.801,-.51],[.318,.758,-.371,.317,.74,-.38],[.29,.728,-.275,.298,.718,-.28]])
  blade(lacquer,k,[[.247,.532,-.402,.248,.494,-.407],[.287,.607,-.36,.257,.553,-.381],[.299,.657,-.265,.292,.63,-.279],[.268,.68,-.166,.271,.673,-.17]])
  blade(accent,k,[[.222,.349,-.44,.193,.294,-.402],[.252,.426,-.331,.225,.227,-.306],[.236,.32,-.082,.212,.223,.027],[.214,.315,.145,.199,.245,.16],[.163,.347,.275,.146,.327,.31]])
  blade(accent,k,[[.134,.835,.256,.137,.809,.25],[.174,.905,.405,.155,.831,.411],[.199,.957,.58,.188,.888,.625],[.174,1.009,.76,.162,.965,.785],[.119,1.042,.946,.119,1.025,.95]])
  blade(lacquer,k,[[.16,.924,.508,.161,.91,.511],[.169,.999,.6,.2,.938,.62],[.146,1.043,.745,.183,.977,.777],[.107,1.049,.942,.145,1.018,.919]])
  arc(red,[[k*.009,.991,.939],[k*.08,1.001,.957],[k*.147,1.043,.92],[k*.184,1.037,.755]],.012)
  arc(red,[[k*.01,.972,.941],[k*.092,.982,.952],[k*.155,1.018,.925]],.005)
  arc(white,[[k*.063,.893,-1.017],[k*.142,.914,-.998],[k*.211,.946,-.937],[k*.242,.99,-.822]],.011)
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
  tube(black,[k*.216,1.004,-.72],[k*.321,1.104,-.762],.012,.019)
  tube(lacquer,[k*.321,1.104,-.762],[k*.422,1.122,-.788],.048,.033)
  arc(brass,[[k*.135,.483,-.315],[k*.129,.252,-.262],[k*.172,.251,.04],[k*.224,.359,.375],[k*.239,.42,.484]],.033)
  tube(pipe,[k*.231,.395,.401],[k*.246,.603,.821],.052,.078,16)
  tube(dark,[k*.246,.603,.821],[k*.246,.631,.876],.079,.069,16)
  tube(alloy,[k*.246,.631,.876],[k*.246,.635,.886],.071,.071,16)
  tube(seat,[k*.246,.635,.886],[k*.246,.637,.892],.057,.057,16)
  for(let j=0;j<2;j++)tube(dark,[k*.236,.46+j*.109,.535+j*.213],[k*.237,.469+j*.109,.554+j*.213],.065+j*.009,.066+j*.009)
 }
 tube(motor,[0,1.07,-.22],[0,1.085,-.22],.064)
 tube(dark,[0,1.085,-.22],[0,1.088,-.22],.045)
}

function ridingGear(){
 // Torso local Y is the spine. The waist is the pivot for braking and tuck.
 loft(seat,[[0,0,.156,.125],[.092,0,.174,.126],[.235,-.008,.16,.112],[.354,-.016,.187,.136],[.463,-.02,.22,.144],[.541,-.018,.231,.126],[.602,-.01,.157,.096],[.637,0,.083,.074]],'y')
 loft(black,[[.145,.113,.066,.015],[.26,.12,.122,.034],[.408,.124,.119,.065],[.504,.113,.107,.062],[.596,.077,.069,.017]],'y')
 for(const k of [-1,1]){
  arc(suit,[[k*.154,.103,.07],[k*.148,.286,.066],[k*.17,.414,.079],[k*.194,.542,.064],[k*.161,.595,.03]],.019)
  arc(trim,[[k*.11,.23,.121],[k*.119,.376,.142],[k*.15,.479,.113],[k*.173,.552,.064]],.006)
 }
 for(let i=0;i<5;i++)arc(lacquer,[[-.079,.27+i*.034,.16+i*.004],[0,.242+i*.034,.156+i*.009],[.079,.27+i*.034,.16+i*.004]],.009)
 finish('Torso')
 loft(lacquer,[[-.17,-.063,.064,.05],[-.133,-.048,.128,.119],[-.066,-.019,.15,.156],[.025,.002,.157,.173],[.096,.027,.145,.144],[.144,.029,.111,.116],[.174,.027,.056,.072],[.181,.027,.003,.008]],'y',.91)
 loft(glass,[[-.065,-.12,.117,.079],[-.028,-.109,.15,.102],[.035,-.095,.161,.106],[.076,-.091,.149,.086],[.085,-.075,.127,.074]],'y',.88)
 for(const k of [-1,1]){
  arc(suit,[[k*.074,.107,-.127],[k*.071,.155,-.066],[k*.058,.172,.056],[k*.072,.12,.153],[k*.08,.047,.179]],.011)
  arc(trim,[[k*.139,-.068,-.083],[k*.155,-.01,.024],[k*.131,.019,.129],[k*.045,-.017,.175]],.006)
  bolt(dark,k*.158,.009,-.056,.027,.004)
 }
 arc(black,[[-.133,.039,.107],[0,.044,.201],[.133,.039,.107]],.013)
 finish('Helmet')
 for(const [name,w,h] of [['Sleeve',.095,.073],['Glove',.081,.052],['Thigh',.134,.096],['Boot',.099,.068]]){
  const d=seat
  loft(d,[[0,0,w*.61,w*.61],[.11,0,w,w],[.32,0,w*.98,w*.91],[.68,0,h*1.12,h*1.1],[.94,0,h,h],[1,0,h*.8,h*.78]],'y')
  for(const k of [-1,1]){
   for(let i=0;i<4;i++){
    const y=.15+i*.048
    arc(black,[[k*w*.87,y,-w*.43],[k*w,y+.037,0],[k*w*.85,y+.025,w*.46]],.005,6)
   }
   arc(suit,[[k*w,.13,0],[k*w*.94,.34,.015],[k*h*1.12,.66,0],[k*h,.95,-.01]],.009)
   arc(trim,[[k*w*.93,.28,.026],[k*h*1.1,.62,.024],[k*h,.88,.025]],.004)
  }
  finish(name)
 }
}
for(detail of [1,0]){
 chassis();finish('Chassis'+detail)
 wheel(false);finish('Front'+detail)
 wheel(true);finish('Rear'+detail)
}
ridingGear()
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

