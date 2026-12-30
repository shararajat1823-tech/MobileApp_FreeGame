// Bay 07, a local Vela lighting and framing study. Metres, Y-up, walls facing in.
function buildGarage(T, scene) {
  const bay = new T.Group()
  bay.name = 'Bay 07'
  const tau = 2*Math.PI, groups = new Map(), obj = new T.Object3D()
  let seed = 817
  function random() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  function textile(w,h,paint) {
    const c=document.createElement('canvas')
    c.width=w
    c.height=h
    paint(c.getContext('2d'),w,h)
    const tx=new T.CanvasTexture(c)
    tx.colorSpace=T.SRGBColorSpace
    tx.anisotropy=4
    return tx
  }
  function finish(metalness,roughness,map=null,extra={}) {
    return new T.MeshStandardMaterial({metalness,roughness,map,...extra})
  }
  const steel=finish(.65,.42), paint=finish(.28,.41), matte=finish(.04,.8)
  const bulb=finish(.22,.22,null,{emissive:0xffdfae,emissiveIntensity:4.4})
  const caseMetal=0x454648, dark=0x232429, red=0xae291f, alloy=0xabb1b2, ochre=0xffa733
  const cube=new T.BoxGeometry(), cyl=new T.CylinderGeometry(1,1,1,16), plane=new T.PlaneGeometry()
  const root = new T.Matrix4()
  function part(geo,mat,col,x,y,d,sx=1,sy=1,sz=1,a=0,b=0,c=0) {
    obj.position.set(x,y,d)
    obj.scale.set(sx,sy,sz)
    obj.rotation.set(a,b,c)
    obj.updateMatrix()
    const key=geo.uuid+mat.uuid
    if(!groups.has(key))groups.set(key,{geo,mat,parts:[]})
    groups.get(key).parts.push([new T.Matrix4().multiplyMatrices(root,obj.matrix),new T.Color(col)])
  }
  const box=(...args)=>part(cube,...args)
  const drum=(...args)=>part(cyl,...args)
  function halo(black,opacity) {
    const map=textile(128,128,ctx=>{
      const fill=ctx.createRadialGradient(64,64,0,64,64,64)
      const rgb=black?'27,14,10':'255,168,89'
      for(const [p,a] of [[0,1],[.22,.77],[.6,.19],[1,0]])fill.addColorStop(p,'rgba('+rgb+','+a+')')
      ctx.fillStyle=fill
      ctx.fillRect(0,0,128,128)
    })
    return new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false,blending:black?T.NormalBlending:T.AdditiveBlending})
  }
  const shade=halo(true,.67), aura=halo(false,.23)
  function shadow(x,d,w,h) {
    part(plane,shade,0xffffff,x,.004,d,w,h,1,-Math.PI/2)
  }
  function label(text,fg,bg,w=512,h=128) {
    return finish(.1,.58,textile(w,h,(ctx)=>{
      ctx.fillStyle=bg
      ctx.fillRect(0,0,w,h)
      ctx.textAlign='center'
      ctx.font='900 '+Math.floor(h*.79)+'px Arial'
      ctx.fillStyle=fg
      ctx.fillText(text,w/2,h*.78,w*.9)
    }))
  }
  const number=label('07','#433e3b','#d2cbc1',384,256)
  const zone=label('PIT   /   SERVICE','#eae6da','#9f2117',768,120)
  const sign=label('TIRE   STORAGE','#e6e4da','#343438',768,104)
  const panels=finish(.02,.85,textile(2048,1024,(ctx,w,h)=>{
    const v=ctx.createLinearGradient(0,0,0,h)
    for(const [p,color] of [[0,'#9d9486'],[.34,'#dfd5c7'],[.705,'#d8cfc0'],[.706,'#b9351d'],[.735,'#b9351d'],[.736,'#655e5c'],[.96,'#524c4c'],[1,'#312c29']])v.addColorStop(p,color)
    ctx.fillStyle=v
    ctx.fillRect(0,0,w,h)
    for(let n=0;n<35500;n++){
      ctx.fillStyle=random()>.5?'rgba(250,250,220,.045)':'rgba(10,8,5,.045)'
      ctx.fillRect(random()*w,random()*h,random()*5,random()*2)
    }
    for(let i=0;i<4;i++){
      const x=256+i*512
      const g=ctx.createRadialGradient(x,540,0,x,540,281)
      g.addColorStop(0,'rgba(255,227,153,.66)')
      g.addColorStop(1,'rgba(255,195,117,0)')
      ctx.fillStyle=g
      ctx.fillRect(x-256,300,512,550)
      const s=ctx.createLinearGradient(512*i-56,0,512*i+56,0)
      s.addColorStop(0,'rgba(0,0,0,0)')
      s.addColorStop(.5,'rgba(0,0,0,.5)')
      s.addColorStop(1,'rgba(0,0,0,0)')
      ctx.fillStyle=s
      ctx.fillRect(i*512-56,0,112,h)
    }
  }))
  const glass=finish(.27,.23,null,{emissive:0x8ba7b6,emissiveIntensity:.89})
  const tread=finish(.02,.87,textile(512,128,(ctx,w,h)=>{
    ctx.fillStyle='#2b2929'
    ctx.fillRect(0,0,w,h)
    for(let x=0;x<w;x+=2) {
      ctx.fillStyle='rgba(0,0,0,'+random()*.16+')'
      ctx.fillRect(x,0,1,h)
    }
    for(let x=0;x<w+64;x+=32) {
      for(const [offset,col] of [[2,'#4a4844'],[0,'#171516']]){
        ctx.strokeStyle=col
        ctx.lineWidth=2.5
        ctx.beginPath()
        ctx.moveTo(x+offset,45)
        ctx.lineTo(x+offset-15,61)
        ctx.moveTo(x+offset-14,67)
        ctx.lineTo(x+offset,83)
        ctx.stroke()
      }
    }
  }))
  const profile=[[.215,-.088],[.229,-.094],[.257,-.098],[.284,-.092],[.31,-.068],[.323,-.034],[.326,0],[.323,.034],[.31,.068],[.284,.092],[.257,.098],[.229,.094],[.215,.088],[.213,.072],[.213,-.072],[.215,-.088]]
  const tire=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40)
  const uv=tire.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setY(i,(i%profile.length)/12)
  function rack(x) {
    shadow(x,.54,3.88,1.74)
    part(plane,shade,0xffffff,x,1.2,.012,4.5,3.6)
    for(const s of [-1,1])for(const d of [.25,.91]){
      box(steel,caseMetal,x+s*1.445,1.205,d,.06,2.41,.065)
      box(steel,alloy,x+s*1.445,.037,d,.115,.072,.11)
    }
    for(let i=0;i<3;i++){
      const y=.17+i*.765
      for(const d of [.34,.81])box(steel,0x646569,x,y,d,2.92,.07,.048)
      for(const s of [-1,1])box(steel,caseMetal,x+s*1.44,y,.57,.074,.089,.745)
      for(let j=0;j<12;j++){
        if((j==4||j==5||j==6)&&i==2)continue
        const px=x-1.28+j*.232+(i===2&&j>6?.1:0)
        part(tire,tread,0xffffff,px,y+.27,.575+random()*.028,1,i===1?.96:1.04,1,random()*3,0,Math.PI/2)
      }
      for(const s of [-1,1])drum(steel,alloy,x+s*1.44,y,.947,.011,.012,.011,Math.PI/2)
    }
    box(steel,caseMetal,x,2.4,.565,2.96,.065,.77)
    part(plane,sign,0xffffff,x,2.389,.955,1.04,.142)
  }
  function stack(x,d,n) {
    shadow(x,d,1.3,1.15)
    for(let i=0;i<n;i++)part(tire,tread,0xffffff,x+random()*.05,.099+i*.192,d,1,1,1,0,random(),0)
  }
  const perforated=finish(.35,.62,textile(1024,512,(ctx,w,h)=>{
    ctx.fillStyle='#474749'
    ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#191817'
    for(let i=8;i<w;i+=16)for(let j=8;j<h;j+=16)ctx.fillRect(i,j,5,5)
  }))
  function bench(x) {
    shadow(x,.55,3.17,1.42)
    box(steel,caseMetal,x,1.435,.1,2.57,1.13,.04)
    part(plane,perforated,0xffffff,x,1.435,.127,2.54,1.11)
    for(let i=0;i<9;i++){
      const px=x-.9+i*.098, l=.41-i*.025
      box(steel,alloy,px,1.81-l/2,.176,.027,l,.015)
      drum(steel,alloy,px,1.81-l,.176,.033,.017,.033,Math.PI/2)
      drum(steel,dark,px,1.81-l,.188,.018,.012,.018,Math.PI/2)
    }
    box(steel,dark,x+.51,1.475,.215,.82,.044,.131)
    for(let i=0;i<7;i++){
      const px=x+.19+i*.104
      drum(steel,alloy,px,1.415,.217,.009,.315,.009)
      drum(paint,i<3?red:ochre,px,1.58,.217,.027,.154,.027)
    }
    for(const s of [-1,1])for(const d of [.21,.80]){
      drum(matte,dark,x+s*1.135,.056,d,.056,.052,.056,Math.PI/2)
      drum(steel,alloy,x+s*1.135,.056,d,.028,.057,.028,Math.PI/2)
    }
    box(steel,caseMetal,x,.482,.52,2.58,.771,.733)
    box(steel,alloy,x,.895,.53,2.69,.074,.866)
    box(paint,0x846147,x,.948,.53,2.7,.038,.869)
    for(let j=0;j<3;j++){
      const px=x-.843+j*.843
      for(let i=0;i<6;i++){
        const y=.18+i*.122
        box(paint,j===1?0x3e4144:red,px,y,.9,.83,.113,.035)
        box(steel,alloy,px,y+.038,.926,.746,.015,.048)
      }
    }
    for(const y of [1.14,2.21]){
      const px=x+(y>2?-.05:-.8)
      if(y>2)box(steel,caseMetal,x,2.042,.3,2.6,.043,.48)
      for(let i=0;i<5;i++){
        const h=.17+random()*.165
        drum(paint,[red,alloy,ochre,caseMetal,alloy][i],px-.297+i*.15,y-.148+h/2,.41,.056,h,.056)
        drum(matte,dark,px-.297+i*.15,y-.141+h,.41,.04,.036,.04)
      }
    }
    box(paint,red,x+.72,1.074,.56,.524,.202,.288)
    box(steel,caseMetal,x+.72,1.146,.56,.539,.027,.309)
    box(steel,alloy,x+.72,1.196,.56,.213,.043,.042)
  }
  function reel(x){
    for(let i=0;i<4;i++)part(ring,matte,0x3b3330,x,1.37,.18+i*.03,.255,.285,.255)
    box(steel,alloy,x,1.655,.225,.12,.057,.249)
    box(matte,dark,x-.246,.95,.26,.027,.824,.027)
    drum(steel,ochre,x-.246,.538,.26,.026,.12,.026)
  }
  const ring=new T.TorusGeometry(1,.063,7,42)
  function shutter(x){
    for(let i=0;i<21;i++){
      box(steel,0x787777,x,.086+i*.17,.092,5.79,.17,.09)
      box(steel,0x4e5053,x,.153+i*.17,.147,5.79,.022,.016)
    }
    for(const s of [-1,1])box(steel,caseMetal,x+s*2.89,1.82,.224,.177,3.64,.24)
    drum(steel,alloy,x,3.68,.21,.214,6,.214,0,0,Math.PI/2)
  }
  for(let i=0;i<4;i++){
    root.makeRotationY(i*Math.PI/2).multiply(new T.Matrix4().makeTranslation(0,0,-6.4))
    part(plane,panels,0xffffff,0,2.75,0,12.8,5.5)
    box(matte,caseMetal,0,.072,.038,12.8,.144,.063)
    box(steel,caseMetal,0,3.7,.092,12.8,.14,.152)
    box(steel,caseMetal,0,4.94,.092,12.8,.14,.152)
    for(let j=0;j<4;j++) {
      const x=-4.8+j*3.2
      for(let k=0;k<4;k++)box(glass,0x8b9ca9,x-1.125+.75*k,4.32,.049,.72,1.04,.04)
      box(steel,caseMetal,x,4.322,.094,3.12,.045,.065)
      if(j!==2||i===1||i===2)box(steel,caseMetal,x-1.6,2.75,.106,.142,5.5,.174)
      if((i===0||i===3)&&j>0&&j<3)continue
      box(steel,caseMetal,x,2.994,.136,1.57,.143,.263)
      for(const y of [2.939,2.992])drum(bulb,0xfff4da,x,y,.273,.022,1.41,.022,0,0,Math.PI/2)
      part(plane,aura,0xffffff,x,2.96,.325,3.14,.72)
    }
    if(i===0||i===3)shutter(0)
    if(i===1){
      bench(-4.01)
      stack(-2.23,.62,4)
      reel(-1.87)
      part(plane,number,0xffffff,-1.14,2.13,.012,1.26,.84)
      part(plane,zone,0xffffff,-1.14,1.64,.018,1.26,.197)
      bench(.96)
      rack(3.88)
    } else if(i===2){
      rack(4.5)
      stack(2.47,.63,3)
      stack(1.67,.54,5)
      reel(.62)
      bench(-1.68)
      part(plane,number,0xffffff,-4.6,2.04,.022,1.66,1.108)
    } else {
      if(!i)bench(-4.38)
      else stack(-4.54,.62,4)
      reel(3.89)
      part(plane,number,0xffffff,5.14,2.04,.02,1.66,1.108)
    }
  }
  root.identity()
  box(matte,0x4d4945,0,5.56,0,12.9,.12,12.9)
  for(let i=-2;i<=2;i++)box(steel,caseMetal,i*3.12,5.21,0,.19,.45,12.86)
  for(const x of [-2,2])for(const d of [-3.73,0,3.73]){
    box(steel,caseMetal,x,4.91,d,.69,.18,3.09)
    box(bulb,0xffefd4,x,4.8,d,.63,.062,3.01)
  }
  for(const {geo,mat,parts} of groups.values()){
    const mesh=new T.InstancedMesh(geo,mat,parts.length)
    parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
    mesh.computeBoundingSphere()
    bay.add(mesh)
  }
  scene.add(bay)
  return bay
}
