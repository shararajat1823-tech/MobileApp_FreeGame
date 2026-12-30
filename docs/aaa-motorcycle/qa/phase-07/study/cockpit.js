// Removable instruments for the review clone. The strip tracks indicated speed.
function buildCockpit(T,heroRig){
 const canvas=document.createElement('canvas')
 canvas.width=768
 canvas.height=384
 const ctx=canvas.getContext('2d'), texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 const panel=new T.Mesh(new T.PlaneGeometry(.191,.096),new T.MeshBasicMaterial({map:texture,toneMapped:false}))
 panel.name='Lance display'
 // Face of the original instrument panel measured in the sprung GLB frame.
 panel.position.set(0,.9902,.4583)
 panel.rotation.set(Math.atan2(.0566,.0738),Math.PI,0)
 heroRig.sprung.add(panel)
 let last=''
 function instruments(speed,night){
  const kmh=Math.round(Math.max(0,speed)*3.6)
  const id=kmh+'-'+night
  if(id===last)return
  last=id
  const accent=night?'#36dbff':'#bcf043'
  const back=ctx.createLinearGradient(0,0,0,384)
  back.addColorStop(0,'#222e40')
  back.addColorStop(.45,'#101722')
  back.addColorStop(1,'#070b13')
  ctx.fillStyle=back
  ctx.fillRect(0,0,768,384)
  ctx.fillStyle='#556371'
  ctx.fillRect(26,112,716,4)
  ctx.fillRect(26,334,716,3)
  ctx.fillStyle=accent
  ctx.fillRect(26,334,195,6)
  ctx.save()
  ctx.transform(1,0,-.29,1,36,0)
  for(let i=0;i<24;i++){
   ctx.fillStyle=i<Math.round(kmh/2.5)?(i>=21?'#ff643c':accent):'#405066'
   const h=31+1.4*i
   ctx.fillRect(19+i*29.45,92-h,22,h)
  }
  ctx.restore()
  ctx.textAlign='right'
  ctx.fillStyle='#fbfdff'
  ctx.font='italic 900 247px Arial, sans-serif'
  ctx.fillText(String(kmh),501,309,340)
  ctx.fillStyle=accent
  ctx.font='bold 52px Arial, sans-serif'
  ctx.fillText('km/h',692,302)
  ctx.fillStyle='#b6c2cf'
  ctx.font='italic 900 39px Arial, sans-serif'
  ctx.fillText('VELA',687,187)
  texture.needsUpdate=true
 }
 const mirrors=[]
 for(const side of [1,-1]){
  const glass=heroRig.sprung.getObjectByName(side===1?'mirrorLeft':'mirrorRight')
  if(!glass)continue
  const camera=new T.PerspectiveCamera(34,2,0.035,174)
  const target=new T.WebGLRenderTarget(320,160,{type:T.HalfFloatType})
  const coating=new T.ShaderMaterial({
   uniforms:{feed:{value:target.texture},side:{value:side}},
   vertexShader:`varying vec2 face;
    void main(){face=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 face;
    uniform sampler2D feed;uniform float side;
    void main(){
     float r=length(face);
     vec2 uv=.5+vec2(face.x*.45-.04*side*face.y,face.y*.43+.20*side*face.x)*(.92+.08*r*r);
     vec3 view=texture2D(feed,uv).rgb;
     gl_FragColor=vec4(view*vec3(.86,.94,1.)*(1.-.49*smoothstep(.82,1.,r))+.016,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  })
  // Keep the centre of the optic clear of the curved housing.
  glass.position.z=-.029
  mirrors.push({side,glass,camera,target,coating,base:glass.material})
 }
 const aim=new T.Vector3()
 return function update(renderer,world,enabled,speedMetersPerSec,night){
  instruments(speedMetersPerSec,night)
  for(const m of mirrors)m.glass.material=enabled?m.coating:m.base
  if(!enabled||!mirrors.length)return
  const previous=renderer.getRenderTarget(),visible=heroRig.mount.visible
  const auto=renderer.shadowMap.autoUpdate,dirty=renderer.shadowMap.needsUpdate
  try{
   renderer.shadowMap.autoUpdate=false
   renderer.shadowMap.needsUpdate=false
   heroRig.mount.visible=false
   for(const {glass,side,camera,target} of mirrors){
    glass.getWorldPosition(camera.position)
    aim.set(.19*side,-.075,-1).transformDirection(heroRig.sprung.matrixWorld).add(camera.position)
    camera.up.set(0,1,0).transformDirection(heroRig.sprung.matrixWorld)
    camera.lookAt(aim)
    renderer.setRenderTarget(target)
    renderer.render(world,camera)
   }
  }finally{
   heroRig.mount.visible=visible
   renderer.shadowMap.autoUpdate=auto
   renderer.shadowMap.needsUpdate=dirty
   renderer.setRenderTarget(previous)
  }
 }
}
