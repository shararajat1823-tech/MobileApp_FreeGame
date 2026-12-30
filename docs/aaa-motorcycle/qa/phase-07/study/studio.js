// Local visual review. No site boot, stored settings, accounts or traffic.
async function study(T){
 const $=id=>document.getElementById(id),canvas=$('screen'),pi=Math.PI
 const V=(...p)=>new T.Vector3(...p),{sin,cos}=Math,{clamp}=T.MathUtils
 const manual=location.hash==='#capture'
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:manual})
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 const world=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.018,190)
 const mirror=new T.PerspectiveCamera(),look=V(),size=new T.Vector2()
 const reflected=new T.WebGLRenderTarget(512,256,{generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter})
 const small=matchMedia('(pointer:coarse)').matches
 const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight(),rim=new T.DirectionalLight()
 sun.castShadow=true
 sun.shadow.mapSize.setScalar(small?1024:2048)
 Object.assign(sun.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.25,far:18})
 sun.shadow.normalBias=.002
 sun.shadow.bias=-.00012
 world.add(hemi,sun,rim)
 const bay=buildGarage(T,world)
 bay.rotation.y=-pi/2+.09
 const painters=[]
 for(const [x,z] of [[-3.9,3.3],[3.7,-4.2],[4,3.8],[-4,-3.5]]){
  const bulb=new T.PointLight(0xffc185,11,8,2)
  bulb.position.set(x,2.95,z)
  world.add(bulb)
  painters.push(bulb)
 }
 const env=new T.PMREMGenerator(renderer),maps=[]
 function lighting(mode){
  if(maps[mode])return maps[mode]
  const box=new T.Scene(),night=mode===2
  box.background=new T.Color([0x938782,0xb0c5df,0x111632][mode])
  function panel(x,y,z,w,h,c,k){
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}))
   m.material.color.multiplyScalar(k)
   m.position.set(x,y,z);m.lookAt(0,0,0)
   box.add(m)
  }
  panel(0,-4,0,28,28,0x7a736f,night?.15:.52)
  for(let i=0;i<8;i++){
   const a=i*pi/4+.14,x=sin(a)*5,z=cos(a)*5
   panel(x,0,z,4.14,3.6,night?0x142552:0x2d2425,1)
   panel(x,2.1,z,3.9,.29,night?0x42deff:0xffead6,night?6:3)
   if(i%2===0)panel(x,1.15,z,1.68,2.1,night?0x427eff:0xcbebff,mode===1?3.2:1.4)
  }
  for(const x of [-2.7,-.7,.7,2.7]){
   panel(x,4.5,.01,.58,7,night?(x>0?0x4acbff:0xff695a):0xfff6ef,night?7:10)
  }
  panel(-4,1.1,2.6,.47,3,0xe6f9ff,9)
  panel(4.3,2.6,-2,2,3,night?0x458cff:0xffe7c4,6)
  const result=env.fromScene(box,.015,.1,30)
  box.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  maps[mode]=result.texture
  return maps[mode]
 }
 const sky=new T.Mesh(new T.SphereGeometry(137,48,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{night:{value:0}},
  vertexShader:`varying vec3 d;
   void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 d;uniform float night;void main(){
   vec3 dir=normalize(d);
   float h=pow(clamp(dir.y*1.4,0.,1.),.52);
   vec3 a=mix(vec3(.68,1.24,1.84),vec3(.038,.31,.98),h);
   vec3 b=mix(vec3(.059,.102,.32),vec3(.002,.005,.048),h);
   vec3 c=mix(a,b,night)+pow(max(0.,dot(dir,normalize(vec3(-.68,.34,.58)))),35.)*vec3(2.,1.5,1.)*(1.-night);
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}))
 world.add(sky)
 const uniforms={reflection:{value:reflected.texture},pixels:{value:size},travel:{value:0},place:{value:0}}
 const groundMat=new T.MeshStandardMaterial({roughness:.68,color:0xffffff})
 groundMat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='varying vec2 planeUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   planeUV=position.xy;
  `)
  s.fragmentShader=`varying vec2 planeUV;
   uniform sampler2D reflection;uniform vec2 pixels;uniform float travel,place;
   float hash(vec2 p){
    vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
   }
   float noise2(vec2 p){
    vec2 ip=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(hash(ip),hash(ip+vec2(1.,0.)),u.x),mix(hash(ip+vec2(0.,1.)),hash(ip+1.),u.x),u.y);
   }
   `+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 st=planeUV-vec2(0.,travel);
    float grain=0.;
    float base=noise2(st*2.6)*.45+noise2(st*9.)*.32+noise2(st*18.)*.23;
    float factor=1.-smoothstep(.002,.012,length(fwidth(st)));
    grain=mix(.5,noise2(st*292.),factor);
    float details=noise2(st*63.);
    float speck=grain*.68+details*.32;
    float grout=1.-smoothstep(.001,.004,min(abs(fract(st.x*.5+.26)-.5),abs(fract(st.y*.5+.17)-.5)));
    vec3 tint=vec3(.18,.146,.125)*(.61+.54*base+.35*(speck-.5)-grout*.20);
    if(place>.5){
     tint=vec3(.075,.070,.08)*(.45+.43*base+.65*speck+.35*pow(grain,5.));
     tint*=1.-.14*smoothstep(.67,.997,cos(st.x*2.8+base*.23));
     if(place>1.5){
      float beam=smoothstep(.6,1.35,-planeUV.y)*(1.-smoothstep(2.,10.,-planeUV.y));
      tint*=.56;
      tint+=vec3(.14,.22,.30)*beam*(1.-smoothstep(.2,.68-planeUV.y*.20,abs(planeUV.x)));
     }
    }
    diffuseColor.rgb=tint;
   `).replace('#include <opaque_fragment>',`
    vec2 uv=vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);
    float wet=step(1.5,place);
    vec2 warp=(vec2(base-.5,speck-.5))*(.007+.011*wet);
    vec3 bounce=texture2D(reflection,uv+warp,1.+(1.-wet)*2.).rgb;
    float amount=place<.5?.135:mix(0.,.26+.17*base,wet);
    outgoingLight+=bounce*amount;
    #include <opaque_fragment>
   `)
 }
 const floor=new T.Mesh(new T.PlaneGeometry(230,230),groundMat)
 floor.rotation.x=-pi/2;floor.receiveShadow=true
 world.add(floor)
 function artwork(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h)
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return tx
 }
 const contact=artwork(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'black');g.addColorStop(.35,'#000b');g.addColorStop(.68,'#0003');g.addColorStop(1,'#0000')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const {model,unpack}=vxDecoders(T),assets=window.vxQuayData
 const [bike,rider]=await Promise.all([unpack(assets.vela).then(model),unpack(assets.suit).then(model)])
 bike.userData.vela=true
 const bikes=[]
 const colors=[0x9ef604,0x00daca,0xff7705,0xea1b17,0x1151ff]
 function addBike(index){
  const rig=vxRig(T,vxClone(bike),vxClone(rider),artwork,index+7)
  const details=prepareLance(T,rig,index===0)
  details.color(colors[index])
  if(index)rig.mount.traverse(o=>{if(o.isMesh)o.castShadow=false})
  for(const [w,l,z,alpha] of [[1.41,2.97,0,.48],[.78,1.98,-.03,.47],[.246,.376,.7225,.96],[.335,.392,-.7225,.97]]){
   const mat=new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false,opacity:alpha})
   const pad=new T.Mesh(new T.PlaneGeometry(w,l),mat)
   pad.rotation.x=-pi/2;pad.position.set(0,.003,z)
   rig.mount.add(pad)
  }
  world.add(rig.mount)
  bikes.push({rig,...details})
 }
 addBike(0);addBike(1);addBike(2)
 const rear=window.buildCockpit(T,bikes[0].rig)
 let idle=true
 const state={mode:0,angle:0,paint:0,time:0,ride:false,orbit:false,paused:matchMedia('(prefers-reduced-motion: reduce)').matches,yaw:.801,pitch:.178,zoom:1}
 let road,oldMode=-1,frame=0
 const modes=['Garage','Day run','Night run']
 function scene(){
  const n=state.mode,night=n===2
  if(oldMode===n)return
  oldMode=n
  road?.dispose()
  bay.visible=!n;sky.visible=!!n
  road=n?buildCircuit(T,world,night):null
  for(const light of painters){
   light.visible=n!==1
   light.intensity=night?13:23
   light.color.set(night?(light.position.x>0?0xff4631:0x1367ff):0xffb575)
  }
  sky.material.uniforms.night.value=+night
  world.environment=lighting(n)
  world.background=new T.Color([0xb49887,0xbad5f2,0x172346][n])
  world.fog=new T.FogExp2(world.background,n?(night?.02:.015):.025)
  hemi.color.set([0xfff3e5,0xe1efff,0x99beff][n])
  hemi.groundColor.set([0xe2b699,0xe5c7ae,0x8876ae][n])
  hemi.intensity=[.86,1.16,.56][n]
  sun.position.set(3.65,5.7,3.8)
  sun.intensity=[2.2,3.48,1.65][n]
  sun.color.set([0xffdfbf,0xfff5dc,0xd3ebff][n])
  rim.position.set(-4,3,-3)
  rim.color.set([0xffeca8,0xfafcff,0x22bcff][n])
  rim.intensity=[1.35,1,2.6][n]
  renderer.toneMappingExposure=[.915,.86,.97][n]
  uniforms.place.value=n
  canvas.setAttribute('aria-label',modes[n]+' · Drag to orbit, pinch to zoom. H toggles controls.')
 }
 function resize(){
  const w=innerWidth,h=innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt((small?2304000:8294400)/(w*h)),small?2:2.5))
  renderer.setSize(w,h,false)
  canvas.style.width=w+'px';canvas.style.height=h+'px'
  camera.aspect=w/h
  renderer.getDrawingBufferSize(size)
  reflected.setSize(Math.max(1,Math.floor(size.x*.5)),Math.max(1,Math.floor(size.y*.5)))
  frame=0
 }
 const views=[
  [.801,.178,3.15,.544,.089],
  [1.571,.115,3.79,.588,0],
  [2.47,.127,3.07,.538,-.128],
  [1.01,.128,1.56,.353,.666],
  [1.90,.115,1.46,.357,-.585],
  [pi,.14,1,0,0]
 ]
 function view(n){
  state.angle=n
  state.yaw=state.mode&&n===0?.55:views[n][0]
  state.pitch=state.mode&&n<3?.012:views[n][1]
  state.zoom=1
  state.orbit=false
 }
 function cameraPose(t){
  const {angle,mode,zoom}=state
  const cockpit=angle===5
  if(cockpit){
   const shake=mode?.0035*sin(t*22):0
   camera.position.set(0,1.287+shake,-.146)
   look.set(0,.985,1.10)
   camera.fov=Math.min(126,Math.max(65,2*Math.atan(.78/camera.aspect)*180/pi)*zoom)
  }else{
   const v=views[angle],rider=(state.ride||mode)&&angle<3
   const yaw=state.yaw+(state.orbit?t*.29:idle&&!mode&&!manual?.077*sin(.47*t):0),pitch=state.pitch
   const hh=angle>2?.555:(rider?.758:.65)
   const d=v[2]*zoom*(mode?.962:.94)
   const centre=v[3]+(rider?.154:0)
   look.set(0,centre,v[4])
   camera.position.set(d*sin(yaw)*cos(pitch),Math.max(.084,centre+d*sin(pitch)),v[4]+d*cos(yaw)*cos(pitch))
   camera.fov=2*Math.atan(hh*Math.max(1,(angle>2?1.13:1.108)/camera.aspect)*.5)*180/pi
  }
  camera.lookAt(look)
  camera.updateProjectionMatrix()
 }
 function draw(t){
  scene()
  const {mode,angle}=state
  const velocity=mode?12+4.5*sin(t*1.2):0
  const distance=mode?2+12*t+3.75*(1-cos(t*1.2)):0
  const brake=mode?Math.max(0,-cos(t*1.2)):0,gas=mode?Math.max(0,cos(t*1.2)):0
  const sitting=state.ride||mode||angle===5
  for(let j=0;j<bikes.length;j++){
   const {rig,color,animate}=bikes[j]
   rig.mount.visible=true
   const lateral=j===1?-.79:1.41
   const gap=!j?0:(j===1?-6.28:4.85)+sin(t*.61+j*.9)*1.22
   rig.mount.position.set(j?lateral+.15*sin(t+j):0,0,gap)
   rig.mount.rotation.y=0
   if(j&&!mode){
    rig.mount.position.set(j===1?-1.24:-4.33,0,j===1?-4.38:-1.21)
    rig.mount.rotation.y=j===1?1.16:.05
   }
   rig.pivot.visible=!!sitting&&(!j||!!mode)
   bikes[j].stand.visible=!mode&&!rig.pivot.visible
   if(!j)bikes[j].cockpit.value=+(angle===5)
   const load=mode?.012*brake-.007*gas:0
   rig.sprung.position.y=-.006-(sitting?.011:0)-load*.4
   rig.sprung.rotation.x=load
   rig.follow(mode?.009*sin(t*.93+j):0)
   rig.lean.rotation.z=mode?.038*sin(t*.97+j):0
   rig.roll(mode?distance+gap:0,mode?distance+gap:0)
   rig.pose(rig.lean.rotation.z,mode?.43+.42*gas:.015,brake,t*3.9,0,.12*sin(1.6*t+j),0,rig.lean.rotation.z,gas)
   if(j)color(colors[(state.paint+j)%colors.length])
   animate(mode?distance+gap:0,brake,mode===2)
  }
  road?.(distance)
  uniforms.travel.value=distance
  cameraPose(t)
  rear(renderer,world,angle===5,velocity,mode===2)
  renderer.shadowMap.needsUpdate=true
  if(mode!==1){
   mirror.copy(camera)
   mirror.position.y*=-1
   mirror.lookAt(look.x,-look.y,look.z)
   renderer.setRenderTarget(reflected)
   floor.visible=false
   renderer.render(world,mirror)
   renderer.setRenderTarget(null)
   floor.visible=true
   renderer.shadowMap.needsUpdate=false
  }
  renderer.render(world,camera)
  frame++
  return {velocity,distance,frame,dimensions:[size.x,size.y],calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
 }
 function interfaceState(){
  for(const [group,n] of Object.entries({angle:state.angle,paint:state.paint,scene:state.mode})){
   Array.from($(group).children).forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)))
  }
  $('rider').setAttribute('aria-pressed',String(!!(state.ride||state.mode||state.angle===5)))
  $('rider').disabled=!!(state.mode||state.angle===5)
  $('orbit').disabled=state.angle===5
  $('orbit').setAttribute('aria-pressed',String(state.orbit))
  $('motion').textContent=state.paused?'Play':'Pause'
 }
 function set(changes){
  if('angle' in changes||'orbit' in changes)idle=false
  if('angle' in changes)view(changes.angle)
  if('mode' in changes&&state.angle<3&&changes.mode!==state.mode){
   view(state.angle)
   if(changes.mode){
    state.pitch=.012
    if(!state.angle)state.yaw=.55
   }
  }
  if('paint' in changes)bikes[0].color(colors[changes.paint])
  Object.assign(state,changes)
  interfaceState()
  return draw(state.time)
 }
 function toggleOrbit(){
  if(state.angle===5)return
  if(idle&&!state.mode&&!manual)state.yaw+=.077*sin(.47*state.time)
  state.yaw+=state.time*.29*(state.orbit?1:-1)
  set({orbit:!state.orbit,paused:false})
 }
 Array.from($('scene').children).forEach((b,i)=>b.onclick=()=>set({mode:i,time:0}))
 Array.from($('angle').children).forEach((b,i)=>b.onclick=()=>set({angle:i}))
 Array.from($('paint').children).forEach((b,i)=>b.onclick=()=>set({paint:i}))
 $('rider').onclick=()=>set({ride:!state.ride})
 $('orbit').onclick=toggleOrbit
 $('motion').onclick=()=>set({paused:!state.paused})
 addEventListener('keydown',e=>{
  if(e.code==='Space'){e.preventDefault();$('motion').click()}
  if(e.code==='KeyH')document.body.classList.toggle('clean')
  if(e.code==='Escape')document.body.classList.remove('clean')
 })
 const touches=new Map()
 function spread(){const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 function zoom(f){state.zoom=clamp(state.zoom*f,state.angle===5?.7:.64,state.angle===5?1.15:1.34)}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  if(idle&&!state.mode&&!manual)state.yaw+=.077*sin(.47*state.time)
  idle=false
  if(state.orbit){state.yaw+=state.time*.29;set({orbit:false})}
  touches.set(e.pointerId,e)
 }
 canvas.onpointermove=e=>{
  const last=touches.get(e.pointerId)
  if(!last)return
  if(touches.size===2){
   const span=spread()
   touches.set(e.pointerId,e)
   if(span>0)zoom(span/Math.max(spread(),5))
  }else{
   state.yaw-=(e.x-last.x)*.008
   state.pitch=clamp(state.pitch+(e.y-last.y)*.006,-.11,1.14)
   touches.set(e.pointerId,e)
  }
  draw(state.time)
 }
 canvas.onpointercancel=canvas.onpointerup=e=>touches.delete(e.pointerId)
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.00084));draw(state.time)}
 addEventListener('resize',()=>{resize();draw(state.time)})
 resize();set({paint:0})
 document.body.classList.add('ready')
 window.review={state,set,draw,renderer,bikes,world,camera}
 let previous=performance.now()
 function loop(now){
  const dt=clamp((now-previous)*.001,0,.06)
  previous=now
  if(!state.paused&&!document.hidden){
   state.time+=dt
   if(idle||state.orbit||state.mode||state.ride||state.angle===5)draw(state.time)
  }
  requestAnimationFrame(loop)
 }
 if(!manual)requestAnimationFrame(loop)
}
study(window.THREE).catch(e=>{
 console.error(e.stack)
 document.getElementById('progress').textContent='Unable to open 3D preview. '+e.message
})
