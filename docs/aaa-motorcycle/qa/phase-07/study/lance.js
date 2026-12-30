// Review accessories for the original Lance. The stock GLB is never written.
function prepareLance(T,rig,hero) {
 const V=(...xyz)=>new T.Vector3(...xyz),tau=2*Math.PI
 const get=n=>rig.mount.getObjectByName(n)
 function finish(c,m,r,extra={}){return new T.MeshPhysicalMaterial({color:c,metalness:m,roughness:r,...extra})}
 function place(parent,geometry,material,x,y,z){
  const obj=new T.Mesh(geometry,material)
  obj.position.set(x,y,z);obj.castShadow=true;obj.receiveShadow=true
  parent.add(obj)
  return obj
 }
 function ellipsoid(parent,mat,x,y,z,a,b,c){
  const obj=place(parent,new T.SphereGeometry(1,36,20),mat,x,y,z)
  obj.scale.set(a,b,c)
  return obj
 }
 function rod(group,material,a,b,r1,r2=r1,n=20){
  const obj=place(group,new T.CylinderGeometry(r2,r1,a.distanceTo(b),n),material,...a.clone().lerp(b,.5))
  obj.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
  return obj
 }
 // Aliasing-resistant grooves in tyre space. The pattern turns with the hub.
 function rubber(name,halfWidth,hub) {
  const tyre=get(name),mat=finish(0x242329,.02,.57)
  const origin=hub.position
  tyre.material=mat
  mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 wheelPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    wheelPoint=position-vec3(0.,${origin.y},${origin.z});
   `)
   s.fragmentShader='varying vec3 wheelPoint;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    float w=wheelPoint.x/${halfWidth},ax=abs(w);
    float a=atan(wheelPoint.y,wheelPoint.z)/6.283185307;
    float arc=a*17.+.47*step(0.,w)+ax*ax*.36+.18*ax;
    float f=abs(fract(arc)-.5);
    float groove=min(f+.8*max(0.,.18-ax),abs(fract(arc+.39-ax*.1)-.5)+max(0.,.51-ax));
    float width=.006+.021*smoothstep(.13,.44,ax);
    float aa=clamp(fwidth(groove)*.45,.001,.065);
    float fade=(1.-smoothstep(.8,.935,ax))*(1.-smoothstep(.18,.55,fwidth(arc)));
    float mask=(1.-smoothstep(width-aa,width+aa,groove))*fade;
    float grain=fract(sin(dot(floor(wheelPoint*1180.),vec3(13.21,14.92,17.37)))*17937.);
    float shoulder=1.-smoothstep(.001,.0022,abs(length(wheelPoint.yz)-(.228+.002*ax)));
    diffuseColor.rgb*=.971+grain*.058+shoulder*.22;
    float lip=(1.-smoothstep(.0,aa+.008,abs(groove-width-.003)))*fade;
    float rad=length(wheelPoint.yz);
    float side=1.-smoothstep(.0,.00095,abs(rad-${name[0]==='F'?'.252':'.266'}));
    diffuseColor.rgb*=.87+.21*smoothstep(.18,.86,ax)-mask*.77+lip*.45+side*.13;
    roughnessFactor=clamp(.49+.19*mask-.13*lip+.13*smoothstep(.65,1.,ax),.23,1.);
    vec3 u=normalize(dFdx(vViewPosition)+vec3(.0000001));
    vec3 v=normalize(dFdy(vViewPosition)+vec3(.0000001));
    normal=normalize(normal+.33*(u*dFdx(mask)+v*dFdy(mask)));
   `)
  }
  mat.customProgramCacheKey=()=>name
 }
 rubber('Front_Grip',.06,rig.wheels[0]);rubber('Rear_Grip',.10,rig.wheels[1])
 const paint=finish(0xbbed09,.26,.205,{clearcoat:1,clearcoatRoughness:.115})
 const welt=finish(0x696e77,.53,.29,{clearcoat:.35})
 const cockpit={value:0}
 const fabric=rig.pivot.getObjectByProperty('isSkinnedMesh',true).material
 const trimSuit=fabric.onBeforeCompile
 fabric.onBeforeCompile=shader=>{
  trimSuit(shader)
  shader.uniforms.isCockpit=cockpit
  shader.fragmentShader='uniform float isCockpit;\n'+shader.fragmentShader
   .replace('float x=abs(bindPoint.x), y=bindPoint.y;',`
    float x=abs(bindPoint.x), y=bindPoint.y;
    if(isCockpit>.5 && x<27. && y>126.)discard;
    float visor=smoothstep(151.,155.,y)*(1.-smoothstep(.025,.16,max(diffuseColor.r,diffuseColor.g)));
   `)
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    float forearm=smoothstep(25.,28.,x)*(1.-smoothstep(36.,39.,x));
    float glovePanel=smoothstep(38.,39.,x)*(1.-smoothstep(44.,46.,x));
    float helmet=smoothstep(153.,157.,y);
    float slider=1.-smoothstep(5.,6.,abs(y-53.));
    float stripeLeg=step(7.,x)*smoothstep(20.,31.,y)*(1.-smoothstep(74.,80.,y));
    float inset=1.-smoothstep(1.25,1.55,abs(x-11.+(y-74.)*.04));
    float collar=1.-smoothstep(2.8,3.3,abs(x-4.));
    float seam=1.-smoothstep(.43,.56,abs(x-12.));
    vec3 trimInk=mix(vec3(.012,.017,.024),suit,.91)*fibre;
    diffuseColor.rgb=mix(diffuseColor.rgb,trimInk,.84*max(max(forearm*.46,glovePanel),max((1.-visor)*helmet*collar,stripeLeg*inset)));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.026,.032),slider*.84);
    diffuseColor.rgb=mix(diffuseColor.rgb,pin,.67*max(stripeLeg*seam*(1.-slider),step(33.5,x)*(1.-step(34.5,x))));
    diffuseColor.rgb=mix(diffuseColor.rgb,suit*.85,slider*(1.-smoothstep(2.8,3.2,abs(y-53.))));
    float knit=cos(32.*y)*cos(28.*bindPoint.z);
    diffuseColor.rgb*=1.+.072*knit*(1.-helmet)*(1.-smoothstep(.06,.22,fwidth(y)));
   `)
   .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,.097,visor);
    roughnessFactor=mix(roughnessFactor,.245,smoothstep(153.,160.,y)*(1.-visor));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.036,.046,.063),visor);
   `)
   .replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    metalnessFactor=mix(metalnessFactor,.75,visor);
   `)
 }
 fabric.customProgramCacheKey=()=>'cockpit-1'
 // The export batch combines the white graphic, frame hardware and intake liner.
 // Keep these finishes distinct on the review clone.
 const panels=get('Body_Trim')
 panels.geometry=panels.geometry.clone()
 const ac=panels.geometry.attributes.color
 for(let i=0;i<ac.count;i++)if(ac.getX(i)>.75&&ac.getY(i)>.75)ac.setXYZ(i,.15,.185,.205)
 panels.material=finish(0xffffff,.45,.34,{vertexColors:true,clearcoat:.24})
 const cap=get('Slide_Trim')
 cap.geometry=cap.geometry.clone()
 const ca=cap.geometry.attributes.color,cp=cap.geometry.attributes.position
 const fender=[]
 for(let i=0;i<ca.count;i++)if(cp.getY(i)>.54&&cp.getZ(i)>.512&&Math.abs(cp.getX(i))<.09)fender.push(i)
 const trim=finish(0x171b20,.36,.29,{clearcoat:.5})
 const mirror=finish(0xdceaf8,1,.064)
 const alloy=finish(0xcad3da,.85,.23)
 const gold=finish(0xf9ac34,.71,.22)
 const lamp=finish(0xf4ffff,.12,.13,{emissive:0xc9f3ff,emissiveIntensity:3.3})
 const lens=finish(0x4d6880,.23,.093,{transparent:true,opacity:.39,depthWrite:false,clearcoat:1,side:T.FrontSide})
 const red=finish(0xff2214,.15,.18,{emissive:0xff0301,emissiveIntensity:1.5})
 // Separate paint from the red undertray and light guide. Keep the existing mark.
 paint.onBeforeCompile=get('Body_Paint').material.onBeforeCompile
 get('Body_Paint').material=paint
 get('Body_Welt').material=welt
 get('Body_Brake').material=red
 get('Body_Lamp').material=lamp
 get('Body_Glass').material=lens
 get('Body_Glass').castShadow=false
 get('Body_Ti').material=finish(0x999392,.82,.28)
 get('Body_Seat').material=finish(0x262226,.01,.57,{sheen:.15,sheenColor:0x988d88})
 for(const n of ['Steer_Lip','Slide_Lip'])if(get(n))get(n).material=paint
 const rim=finish(0xf5ffb0,.5,.24,{clearcoat:.7})
 for(const prefix of ['Front','Rear']){
  get(prefix+'_Lip').material=rim
  get(prefix+'_Forged').material=finish(0x353238,.74,.235,{clearcoat:.6})
 }
 // Distinct finishes even where the exporter has batched vertex colours.
 rig.mount.traverse(m=>{
  if(!m.isMesh||!m.geometry.attributes.color||!m.name.endsWith('_Metal'))return
  const g=m.geometry.clone(),a=g.attributes.color,p=g.attributes.position
  m.geometry=g
  for(let i=0;i<a.count;i++){
   const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i)
   if(a.getX(i)>a.getZ(i)*2.1&&a.getX(i)>.6)a.setXYZ(i,.96,.405,.035)
   if(m.name==='Slide_Metal'&&x>.075&&x<.103&&z<.64&&y<.44&&y>.30){
    a.setXYZ(i,.91,.43,.063)
   }
  }
  m.material=finish(0xffffff,.76,.278,{vertexColors:true})
 })
 for(const s of [-1,1]){
  const x=n=>s*n
  // Forged mirror stays and a separate recessed reflective optic.
  const mirrorPod=new T.Group()
  mirrorPod.position.set(x(.347),1.107,.479)
  mirrorPod.rotation.y=-s*.305
  mirrorPod.rotation.z=s*.235
  rig.sprung.add(mirrorPod)
  ellipsoid(rig.sprung,trim,x(.161),1.008,.533,.034,.024,.048)
  rod(rig.sprung,trim,V(x(.157),1.007,.532),V(x(.309),1.088,.484),.014,.008)
  rod(rig.sprung,alloy,V(x(.171),1.022,.532),V(x(.303),1.092,.483),.0045,.003)
  ellipsoid(mirrorPod,trim,0,0,0,.083,.044,.037)
  ellipsoid(mirrorPod,mirror,0,0,-.023,.071,.034,.013).name=s>0?'mirrorLeft':'mirrorRight'
  // Recessed LED projectors mounted inside the original angular lamp apertures.
  const shell=new T.Group()
  shell.position.set(x(.119),.786,.757)
  shell.rotation.y=s*.61
  shell.rotation.z=s*.32
  rig.sprung.add(shell)
  ellipsoid(shell,trim,0,0,0,.067,.023,.027)
  ellipsoid(shell,alloy,0,.001,.013,.058,.018,.019)
  for(const dx of [-.024,0,.024]){
   ellipsoid(shell,lamp,dx,0,.024,.012,.011,.013)
  }
  if(!hero)continue
  // Rotor rivets, hub recesses and anti-lock encoder. Wheel space, never on the fork.
  const wheel=rig.wheels[0]
  const score=finish(0x8d939b,.79,.36)
  for(const radius of [.131,.135,.154,.161]){
   const etched=place(wheel,new T.RingGeometry(radius-.00026,radius+.00026,180),score,x(.06888),0,0)
   etched.rotation.y=s*Math.PI/2
  }
  const field=new T.InstancedMesh(new T.CylinderGeometry(.0039,.0039,.0016,12),trim,10)
  const bolt=new T.InstancedMesh(new T.CylinderGeometry(.0018,.0018,.0024,6),alloy,10)
  const sensor=new T.InstancedMesh(new T.BoxGeometry(.002,.006,.0035),alloy,48)
  const o=new T.Object3D()
  for(let j=0;j<10;j++){
   const a=tau*j/10+.24
   o.position.set(x(.071),.128*Math.sin(a),.128*Math.cos(a))
   o.rotation.set(0,0,Math.PI/2);o.updateMatrix()
   field.setMatrixAt(j,o.matrix);bolt.setMatrixAt(j,o.matrix)
  }
  for(let j=0;j<48;j++){
   const a=tau*j/48
   o.position.set(x(.071),.056*Math.sin(a),.056*Math.cos(a))
   o.rotation.set(-a,0,0);o.updateMatrix()
   sensor.setMatrixAt(j,o.matrix)
  }
  wheel.add(field,bolt,sensor)
  const ring=place(wheel,new T.RingGeometry(.049,.062,96),trim,x(.070),0,0)
  ring.rotation.y=s*Math.PI/2
  const fork=get('Vela_Steer')
  for(const y of [.532,.691,.711]){
   const a=V(x(.111),y,.8225-y*Math.tan(Math.PI*24/180)).sub(fork.position)
   rod(fork,y===.691?trim:gold,a,a.clone().add(V(0,.003,-.00134)),.0288)
  }
 }
 const stand=new T.Group()
 rig.mount.add(stand)
 const standMetal=finish(0x3a4048,.76,.27)
 rod(stand,standMetal,V(.177,.313,-.202),V(.364,.017,-.339),.014,.009)
 rod(stand,alloy,V(.205,.281,-.225),V(.302,.116,-.284),.005,.005)
 ellipsoid(stand,trim,.364,.012,-.339,.035,.012,.047)
 const chain=hero?driveChain(T,rig,get,alloy,gold):null
 const pale=new T.Color(0xffffff)
 let previousColor
 function color(value){
  if(value===previousColor)return
  previousColor=value
  paint.color.set(value);rim.color.copy(paint.color)
  if(cap.userData.colour!==value){
   cap.userData.colour=value
   for(const i of fender)ca.setXYZ(i,paint.color.r,paint.color.g,paint.color.b)
   ca.needsUpdate=true
  }
  rig.suit.value.copy(paint.color);rig.piping.value.copy(paint.color).lerp(pale,.3)
  rig.kit.value=hero?1:3
  rig.identify(hero?7:21,1)
 }
 function animate(distance,brake,night){
  red.emissiveIntensity=.8+brake*5
  lamp.emissiveIntensity=night?5.6:3
  rim.emissive.copy(rim.color);rim.emissiveIntensity=night?.86:.08
  chain?.(distance)
 }
 return {color,animate,cockpit,stand}
}

// Replace the baked roller strip on this clone with a closed, constant-pitch chain.
// Coordinates are relative to the rear axle in the YZ plane.
function driveChain(T,rig,get,alloy,gold){
 const R=.123,r=.054,z=.65,y=.108,phi=Math.atan2(y,z)
 const a=Math.acos((R-r)/Math.hypot(z,y)),b=2*Math.PI-2*a
 const run=Math.sqrt(z*z+y*y-(R-r)**2),total=b*R+2*run+2*a*r
 const count=114,pitch=total/count
 const C=new T.Vector3(),D=new T.Vector3()
 function point(u,v){
  u=(u%total+total)%total
  let t,cy=0,cz=0,rad=R
  if(u<b*R)t=phi+a+u/R
  else if((u-=b*R)<run){t=phi-a;cy=y*u/run;cz=z*u/run;rad=R+(r-R)*u/run}
  else if((u-=run)<2*a*r){t=phi-a+u/r;cy=y;cz=z;rad=r}
  else{u=(u-2*a*r)/run;t=phi+a;cy=y*(1-u);cz=z*(1-u);rad=r+(R-r)*u}
  v.set(.12,.329+cy+rad*Math.sin(t),-.7225+cz+rad*Math.cos(t))
 }
 const points=[]
 for(let i=0;i<2*count;i++){const p=new T.Vector3();point(i*pitch/2,p);points.push(p)}
 const mesh=get('Body_Metal'),geo=mesh.geometry,vertices=geo.attributes.position
 const hidden=[]
 for(let i=0;i<vertices.count;i++){
  C.fromBufferAttribute(vertices,i)
  hidden[i]=Math.abs(C.x-.12)<.0126&&points.some(p=>Math.hypot(p.y-C.y,p.z-C.z)<.0079)
 }
 const idx=geo.index.array,keep=[]
 for(let i=0;i<idx.length;i+=3){
  if(!hidden[idx[i]]||!hidden[idx[i+1]]||!hidden[idx[i+2]])keep.push(idx[i],idx[i+1],idx[i+2])
 }
 geo.setIndex(keep)
 const roller=new T.InstancedMesh(new T.CylinderGeometry(.0056,.0056,.016,12),alloy,count)
 const pin=new T.InstancedMesh(new T.CylinderGeometry(.0029,.0029,.023,10),alloy,count)
 const link=new T.InstancedMesh(new T.BoxGeometry(.0021,.0073,pitch+.002),gold,count*2)
 for(const batch of [pin,roller,link]){
  batch.frustumCulled=false
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  rig.lean.add(batch)
 }
 const o=new T.Object3D()
 function move(distance){
  const offset=-distance/.329*R
  point(offset,C)
  for(let i=0;i<count;i++){
   point(offset+(i+1)*pitch,D)
   o.position.copy(C);o.rotation.set(0,0,Math.PI/2);o.updateMatrix()
   roller.setMatrixAt(i,o.matrix);pin.setMatrixAt(i,o.matrix)
   o.rotation.set(-Math.atan2(D.y-C.y,D.z-C.z),0,0)
   o.position.copy(C).lerp(D,.5)
   for(let j=0;j<2;j++){
    o.position.x=.12+(j?1:-1)*(.0074+.002*(i%2))
    o.updateMatrix();link.setMatrixAt(2*i+j,o.matrix)
   }
   C.copy(D)
  }
  pin.instanceMatrix.needsUpdate=roller.instanceMatrix.needsUpdate=link.instanceMatrix.needsUpdate=true
 }
 move(0)
 return move
}
