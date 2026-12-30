// Original offline pit-straight study. Y up, +Z travel, units in metres.
// Each 24 m bay is built once. Scrolling only changes the bay transforms.
function buildCircuit(T, scene, night) {
  const world = new T.Group()
  world.name = 'Port Meridian • pit straight'
  scene.add(world)
  const bays = [], span = 24, count = 10, length = count * span
  let seed = 734525
  const rnd = () => ((seed = (Math.imul(1664525,seed)+1013904223)>>>0) / 4294967296)
  const pick = a => a[(rnd()*a.length)|0]
  const col = (s,k=1) => new T.Color(s).multiplyScalar(k)
  const lit = new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const steel = new T.MeshStandardMaterial({vertexColors:true,metalness:.52,roughness:.32,side:T.DoubleSide})
  const glass = new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.15,side:T.DoubleSide})
  const glow = new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  function paint(width,height,draw) {
    const c=document.createElement('canvas')
    c.width=width;c.height=height
    draw(c.getContext('2d'),width,height)
    const tx=new T.CanvasTexture(c)
    tx.anisotropy=8;tx.colorSpace=T.SRGBColorSpace
    tx.wrapS=tx.wrapT=T.RepeatWrapping
    return tx
  }
  const ids=[
    ['MOTO APEX','#102239','#f9fbff','#ff3825'],
    ['VELA','#f03922','#ffffff','#3b141a'],
    ['GAMEWEPLAY','#f4f2e8','#142134','#ec3521'],
    ['MERIDIAN GP','#092446','#ffffff','#10d8ff'],
    ['PIT LANE','#fdb326','#101d2a','#fffcfa'],
    ['LAUNCH  //  01','#041025','#f2efe5','#ff3216'],
    ['MOTO APEX','#f32a15','#ffffff','#ffc91f'],
    ['VELA RACING','#fdfcf4','#1d2530','#dc2523']
  ]
  const boards = paint(1024,1024,(c,w,h)=>{
    ids.forEach(([name,bg,ink,streak],i)=>{
      c.save()
      c.translate(0,i*128)
      c.fillStyle=bg;c.fillRect(0,0,w,128)
      c.transform(1,0,-.24,1,18,0)
      c.fillStyle=streak
      for(let j=0;j<4;j++) {
        c.fillRect(34+j*31,23,21,82)
        c.fillRect(871+j*31,23,21,82)
      }
      c.fillStyle=ink
      c.font='900 92px "Arial Black",Arial,sans-serif'
      c.textAlign='center'
      c.fillText(name,508,96,675)
      c.restore()
    })
  })
  const poster = night ? new T.MeshBasicMaterial({map:boards,vertexColors:true,side:T.DoubleSide})
                       : new T.MeshLambertMaterial({map:boards,vertexColors:true,side:T.DoubleSide})
  const mesh=paint(256,256,c=>{
    c.lineWidth=2.55;c.strokeStyle='#343f4b'
    c.beginPath()
    for(let x=-256;x<=512;x+=32){
      c.moveTo(x,0);c.lineTo(x+256,256)
      c.moveTo(x,0);c.lineTo(x-256,256)
    }
    c.stroke()
  })
  const net=new T.MeshBasicMaterial({map:mesh,transparent:true,opacity:night?.49:.68,depthWrite:false,side:T.DoubleSide})
  net.forceSinglePass=true
  const facade=paint(512,1024,(c,w,h)=>{
    c.fillStyle=night?'#121b2e':'#88a0ae';c.fillRect(0,0,w,h)
    for(let i=0;i<32;i++){
      const tone=night ? pick(['#212f46','#141c33','#0c1627']) : pick(['#4e6575','#47617a','#3f5b70','#7891a0'])
      for(let j=0;j<16;j++){
        c.fillStyle=night&&rnd()<.24 ? pick(['#ffcf87','#718bb3','#eaffff','#faa974']) : tone
        c.fillRect(j*32+2,i*32+2,28,24)
        c.fillStyle='rgba(3,16,35,.28)';c.fillRect(j*32+2,i*32+2,28,5+14*rnd())
      }
    }
  })
  const windows=new T.MeshBasicMaterial({map:facade,vertexColors:true,side:T.DoubleSide})
  const halo=paint(128,128,c=>{
    const grad=c.createRadialGradient(64,64,0,64,64,64)
    for(const [t,a] of [[0,.95],[.12,.58],[.24,.19],[.53,.035],[1,0]])grad.addColorStop(t,'rgba(195,223,255,'+a+')')
    c.fillStyle=grad;c.fillRect(0,0,128,128)
  })
  const glare=new T.MeshBasicMaterial({map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.5,vertexColors:true,side:T.DoubleSide})
  glare.forceSinglePass=true
  const lamp=col(0xe3f6ff,night?6:1.55), red=col(0xff3014,night?3.2:1.05), blue=col(0x46ccff,night?4:1.12)
  const gun=col(0x394352), alloy=col(0x98a4b1), navy=col(0x152336), carbon=col(0x222938)
  const concrete=col(0xa5afaf), bone=col(0xedece4), white=col(0xf0ece0), hot=col(0xe52316)
  const jerseys=[0xfa3222,0xb52010,0xda4c29,0xf5a91a,0xea3220,0xb82619,0xdce6ef,0x275392,0x142035,0xe5dedb,0x45778b]
  const skins=[0xefbd8c,0xc69067,0x935f49,0xf2ba97,0x684239]
  const add=(p,q,k=1)=>[p[0]+q[0]*k,p[1]+q[1]*k,p[2]+q[2]*k]
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)}
  const cube=new T.BoxGeometry()
  const ball=new T.IcosahedronGeometry(1,0)
  function moduleAt(n) {
    const group=new T.Group(), batches=new Map()
    group.name='Bay '+n
    world.add(group);bays.push(group)
    function batch(mat){
      if (!batches.has(mat)) batches.set(mat,{p:[],c:[],u:[],i:[]})
      return batches.get(mat)
    }
    function quad(mat,tint,a,b,c,d,reps=1,v0=0,v1=1) {
      const {p,c:colors,u,i}=batch(mat), k=p.length/3
      p.push(...a,...b,...c,...d)
      for(let j=0;j<4;j++)colors.push(tint.r,tint.g,tint.b)
      u.push(0,v0,reps,v0,reps,v1,0,v1)
      i.push(k,k+1,k+2,k,k+2,k+3)
    }
    function panel(mat,tint,x,y,z,w,h,s=1,rep=1,v0=0,v1=1) {
      const l=z-w*s*.5, r=z+w*s*.5
      quad(mat,tint,[x,y,l],[x,y,r],[x,y+h,r],[x,y+h,l],rep,v0,v1)
    }
    function banner(s,x,y,z,w,h,row) {
      panel(poster,col(0xffffff,night?1.42:1),s*x,y,z,w,h,s,1,1-(row+.98)/8,1-(row+.02)/8)
    }
    function deck(tint,x,z,w,d,y=.007){
      quad(lit,tint,[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2])
    }
    // Static indexed boxes, trusses and crowd geometry share a draw per material.
    function box(mat,tint,x,y,z,w,h,d){
      const {p,c,i}=batch(mat),k=p.length/3
      const pos=cube.attributes.position
      for(let j=0;j<24;j++){
        p.push(x+pos.getX(j)*w,y+pos.getY(j)*h,z+pos.getZ(j)*d)
        c.push(tint.r,tint.g,tint.b)
      }
      for(const j of cube.index.array)i.push(k+j)
    }
    function rod(mat,tint,a,b,r) {
      const axis=norm(add(b,a,-1))
      const u=norm(cross(axis,Math.abs(axis[1])>.97?[1,0,0]:[0,1,0]))
      const v=cross(axis,u), corners=[u,v,u.map(t=>-t),v.map(t=>-t)]
      for(let j=0;j<4;j++){
        const x=corners[j],y=corners[(j+1)%4]
        quad(mat,tint,add(a,x,r),add(a,y,r),add(b,y,r),add(b,x,r))
      }
    }
    function oval(tint,x,y,z,w,h,d) {
      const {p,c,i}=batch(lit),pos=ball.attributes.position
      for(let j=0;j<pos.count;j++){
        i.push(p.length/3)
        p.push(x+w*pos.getX(j),y+h*pos.getY(j),z+d*pos.getZ(j))
        c.push(tint.r,tint.g,tint.b)
      }
    }
    // White lane rules, serrated painted kerbs, runoff, pit walls, catch net.
    for(const s of [-1,1]){
      deck(white,s*5.90,0,.155,span)
      deck(col(0x21575d),s*7.2,0,1,span)
      for(let z=-11.5;z<12;z++){
        const tint=(z+.5)%2?hot:white
        const edge=s*6.05, back=s*6.70
        quad(lit,tint,[edge,.009,z-.499],[back,.074,z-.499],[back,.074,z+.499],[edge,.009,z+.499])
        box(lit,tint,s*6.72,.033,z,.04,.075,.999)
      }
      box(lit,carbon,s*7.64,.53,0,.42,1.06,24)
      box(lit,concrete,s*7.61,1.07,0,.46,.16,24)
      box(glow,s<0?red:blue,s*7.365,1.04,0,.04,.055,24)
      for(let i=0;i<4;i++)banner(s,7.423,.13,-9+i*6,5.95,.86,(n+i*3+(s<0?1:0))%8)
      panel(net,bone,s*7.66,1.13,0,24,2.9,s,20,0,2.5)
      for(const y of [1.2,2.52,3.95])box(steel,gun,s*7.63,y,0,.048,.051,24)
      for(let z=-12;z<12;z+=3) {
        box(steel,alloy,s*7.64,2.59,z,.12,3.02,.095)
        rod(steel,alloy,[s*7.64,4.06,z],[s*7.20,4.59,z],.063)
      }
      box(steel,gun,s*7.2,4.59,0,.045,.048,24)
    }
    for(let j=0;j<3;j++){
      const x=(j-1)*3.46,z=j*7.65-7.65
      deck(white,x,z,1.95,.087)
      deck(hot,x,z+.15,.49,.10)
      for(const s of [-1,1])deck(white,x+s*.93,z-.38,.09,.76)
    }
    // North grandstand. Alternating aisles, standing spectators, steel cantilever roof.
    box(lit,gun,-13.63,1,0,8.75,2,24)
    for(let r=0;r<10;r++){
      const x=-9.72-r*.86,y=2+r*.45
      box(lit,gun,x,y-.12,0,.88,.75,24)
      box(lit,alloy,x+.44,y+.19,0,.025,.064,24)
      for(let j=0;j<38;j++){
        const z=-11.59+j*.626+rnd()*.075
        if(j===9||j===28||rnd()<.095)continue
        const stand=rnd()<.22
        const h=y+(stand?1.25:.96)+rnd()*.19
        const tint=col(pick(jerseys),.64+.64*rnd())
        const skin=col(pick(skins),.85+.2*rnd())
        oval(tint,x,h,z,.28,.45,.32)
        oval(skin,x+.055,h+.40,z,.15,.19,.152)
        oval(rnd()<.5?carbon:tint,x+.054,h+.49,z,.168,.107,.16)
        if(stand&&rnd()<.5){
          for(const a of [-1,1])rod(lit,tint,[x,h+.19,z+.19*a],[x+.18,h+.62+rnd()*.37,z+.30*a],.08)
        }
      }
      for(const z of [-5.97,5.94])box(lit,concrete,x,y+.27,z,.86,.07,.60)
    }
    for(let z=-12;z<12;z+=6){
      rod(steel,alloy,[-17,1,z],[-18,9.2,z],.17)
      rod(steel,alloy,[-17.7,6.6,z],[-14,9.29,z],.135)
      rod(steel,alloy,[-17.1,8.64,z],[-8.30,9.96,z],.128)
      rod(steel,alloy,[-8.25,10,z],[-18,9.22,z],.12)
      for(let i=0;i<5;i++){
        const x=-17+i*1.7
        rod(steel,alloy,[x,8.62+i*.26,z],[x+.78,9.34+i*.14,z],.049)
      }
    }
    quad(lit,col(0x616d7f),[-19,9.14,-12],[-19,9.14,12],[-8.16,10.03,12],[-8.16,10.03,-12])
    box(steel,gun,-8.16,10.05,0,.24,.55,24)
    box(glow,red,-8,10.01,0,.072,.13,24)
    for(let z=-10;z<12;z+=4)box(glow,lamp,-8.54,9.92,z,.32,.065,3.52)
    for(const z of [-9,-3,3,9])banner(-1,9.15,1.63,z,5.99,.81,(n+z+12)%8)
    // Eastern pit lane. Garage doors, illuminated teams and skybox windows.
    deck(col(0x515763),11.7,0,8,24,.003)
    deck(col(0xf8bd46),9.82,0,.10,24,.011)
    box(lit,navy,16.74,4.8,0,4,9.6,24)
    for(let i=0;i<4;i++){
      const z=i*6-9
      box(steel,alloy,14.55,1.98,z-2.91,.56,3.96,.28)
      box(lit,carbon,14.71,1.94,z,.09,3.82,5.64)
      const color=[red,blue,lamp,red][(n+i)%4]
      box(glow,color,14.3,3.44,z,.12,.15,5.75)
      box(glow,lamp,14.28,3.19,z,.2,.06,4.58)
      for(let j=0;j<6;j++)box(steel,gun,14.62,2.95-.18*j,z,.08,.14,5.5)
      for(let j=0;j<3;j++){
        const ox=12.4+rnd(),oz=z-1.51+j*1.43
        box(lit,carbon,ox,.42,oz,.74,.84,.94)
        box(steel,alloy,ox,.89,oz,.78,.08,1)
        box(glow,color,ox-.38,.72,oz,.03,.065,.87)
      }
      banner(1,13.18,3.73,z,5.95,.75,i+n===0?4:(i+n)%8)
    }
    for(let level=0;level<2;level++){
      const y=4.62+level*2.62,x=13.45-.38*level
      box(steel,bone,x+.65,y-.48,0,1.8,.96,24)
      box(glow,blue,x-.29,y-.095,0,.084,.08,24)
      for(let z=-11.25;z<12;z+=1.5){
        const tint=night?pick([0x24364c,0x6eaee3,0xffcb8c,0x315276,0x182b49]):pick([0x587688,0x698caa,0x496789,0x4d7084])
        box(night?glow:glass,col(tint,night?.88:1),x+.025,y+.84,z,.065,1.7,1.45)
        box(steel,gun,x-.03,y+.84,z-.75,.12,1.73,.074)
        if(rnd()<.43)box(glow,lamp,x-.02,y+1.54,z,.055,.04,1.12)
      }
      box(steel,bone,x-.01,y+.15,0,.18,.084,24)
      for(const h of [.51,.75])box(steel,gun,x-.65,y+h,0,.045,.038,24)
      for(let z=-12;z<12;z+=3)box(steel,gun,x-.65,y+.35,z,.052,.86,.052)
    }
    box(steel,bone,14.38,9.58,0,5.5,.42,24)
    box(glow,blue,11.61,9.59,0,.045,.09,24)
    for(let j=0;j<4;j++) {
      const z=-9+j*6
      box(lit,concrete,16.1,10.42,z,1.76,1.34,3.88)
      for(let k=0;k<5;k++)box(steel,gun,15.2,10.13+k*.15,z,.05,.066,3.45)
    }
    // Skyline uses a single repeating atlas across varied setbacks.
    for(let s of [-1,1])for(let k=0;k<2;k++){
      const h=10+rnd()*25, x=s*(26+rnd()*16),z=k*12-6,w=7+rnd()*4,d=9+rnd()*5
      const tint=col(0xffffff,.75+.36*rnd())
      box(lit,gun,x,h/2,z,w,h,d)
      panel(windows,tint,x-s*(w/2+.04),0,z,d,h,s,.72,0,h/34)
      for(const f of [-1,1]){
        const end=z+f*(d/2+.04)
        quad(windows,col(0xffffff,.64),[x-w/2,0,end],[x+w/2,0,end],[x+w/2,h,end],[x-w/2,h,end],.55,0,h/34)
      }
      box(steel,gun,x,h+.78,z,w*.78,1.59,d*.62)
      box(steel,alloy,x,h+2.82,z,.14,5.64,.14)
      if(night){
        box(glow,red,x,h+5.68,z,.2,.17,.2)
        box(glow,s<0?red:blue,x,h+.07,z,w+.25,.14,d+.25)
      }
    }
    // Timing bridge and two-sided LED start lamps. Two bridges per period.
    if(n===4 || n===9){
      const z=-3
      for(let j=0;j<36;j++)for(let k=0;k<2;k++)
        deck((k+j)%2?white:carbon,(j-17.5)*.32,z+k*.32,.32,.32,.012)
      for(let s of [-1,1]){
        for(let dz of [-.52,.52])box(steel,alloy,8.33*s,3.38,z+dz,.24,6.76,.24)
        for(let j=0;j<6;j++){
          rod(steel,alloy,[8.33*s,j,z-.52],[8.33*s,j+1,z+.52],.095)
          rod(steel,alloy,[8.33*s,j,z+.52],[8.33*s,j+1,z-.52],.095)
        }
        const at=z+s*.68
        quad(poster,col(0xffffff,night?1.6:1),[-8.36*s,5.51,at],[8.36*s,5.51,at],[8.36*s,7.57,at],[-8.36*s,7.57,at],1,1-(n===4?.98:3.98)/8,1-(n===4?.02:3.02)/8)
        box(glow,s<0?blue:red,0,5.47,at,16.92,.086,.08)
        for(let i=-2;i<=2;i++){
          box(lit,carbon,i*.54,5.07,z,.5,.8,.72)
          box(glow,col(0x39f588,2.42),i*.54,4.89,z+s*.375,.22,.22,.03)
          box(lit,col(0x59252a),i*.54,5.22,z+s*.375,.22,.22,.03)
        }
      }
      box(steel,gun,0,6.53,z,17.04,2.22,1.25)
    }
    for(const s of [-1,1]){
      const z=s*7,x=8.37*s
      box(steel,gun,x,6.62,z,.17,13.25,.17)
      rod(steel,gun,[x,10.54,z],[x-s*1.1,12.06,z],.098)
      box(steel,gun,x-.55*s,12.06,z,1.2,.12,.15)
      box(lit,carbon,x-s*1.18,12.38,z,.22,.96,2.8)
      for(let j=-3;j<=3;j++)for(const h of [12.15,12.58])
        box(glow,lamp,x-s*1.31,h,z+j*.389,.051,.33,.34)
      if(night)panel(glare,lamp,x-s*1.38,9.36,z,8,6,s)
    }
    for(const [mat,b] of batches){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
      if(mat.map)geo.setAttribute('uv',new T.Float32BufferAttribute(b.u,2))
      geo.setIndex(b.i)
      if(!mat.isMeshBasicMaterial)geo.computeVertexNormals()
      geo.computeBoundingSphere()
      const object=new T.Mesh(geo,mat)
      group.add(object)
    }
  }
  for(let i=0;i<count;i++)moduleAt(i)
  cube.dispose();ball.dispose()
  function update(distanceMeters) {
    const distance=distanceMeters%length
    for(let i=0;i<count;i++){
      const z=(i-count/2)*span-distance
      bays[i].position.z=z-length*Math.floor((z+length*.5)/length)
    }
  }
  update(0)
  update.dispose=()=>{
    scene.remove(world)
    const assets=new Set()
    world.traverse(o=>{
      if(!o.isMesh)return
      o.geometry.dispose()
      assets.add(o.material)
    })
    for(const m of assets)m.dispose()
    for(const t of [boards,mesh,facade,halo])t.dispose()
  }
  return update
}
