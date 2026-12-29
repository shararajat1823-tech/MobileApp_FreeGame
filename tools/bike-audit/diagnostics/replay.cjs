// Replay the committed Phase 00 initial conditions, with one pose after each tick.
// Capture mode rasterizes selected real frames. The clock is never a benchmark.
module.exports = function replay({fixtures,observe,renderEvery}) {
  const a=window.audit, render=a.renderer.render.bind(a.renderer)
  let name, tick, start, renderNow
  a.renderer.render=(scene,camera,...rest)=>{
    if (renderNow) return render(scene,camera,...rest)
    scene.updateMatrixWorld()
    camera.updateMatrixWorld()
  }
  const compact = r=>({
    sM:r.s,xM:r.x,speedMps:r.v,leanRad:r.roll,boost:r.delivery,falls:r.falls,
    stage:r.fall?.stage??'Riding',phase:r.fall?.phase??null,kind:r.fall?.kind??null,
    side:r.fall?.side??null,riderSM:r.fall?.s??null,riderXM:r.fall?.x??null,
    riderMps:r.fall?.v??null,gates:r.gates
  })
  function seed(id) {
    name=id
    tick=0
    renderNow=false
    a.keys.clear()
    a.begin(false)
    a.step(520)
    const setup=fixtures.find(f=>f[0]===id)?.slice(3)??[]
    setup.forEach(([s,x,v,dx],i)=>Object.assign(a.racers[i],{s,x,v,dx}))
    if (name==='sharp') {
      const bend=Array.from(a.limits,(_,i)=>i*a.length/a.limits.length)
        .sort((x,y)=>Math.abs(a.bend(y))-Math.abs(a.bend(x)))[0]
      Object.assign(a.me,{s:bend-7,x:0,v:56,dx:0})
    }
    a.draw(0)
    start=a.sim
    if (observe) window.probe.reset()
    return start
  }
  function advance(count) {
    const batch=[]
    for (let n=0;n<count;n++) {
      tick++
      a.keys.clear()
      if (name==='drive') {
        a.keys.add(tick<=372?'gas':'brake')
        if (tick<=288) a.keys.add('boost')
        if (tick>120 && tick<=222) a.keys.add('left')
        if (tick>222 && tick<=372) a.keys.add('right')
      }
      if (name==='sharp') a.keys.add(Math.floor((tick-1)/48)%2?'right':'left')
      renderNow=!!renderEvery && tick%renderEvery===0
      a.draw(1000/120)
      if (a.status!=='race' || Math.abs(a.sim-start-tick/120)>1e-7) throw Error('Clock divergence '+name+' '+tick)
      const row={tick,simS:a.sim,input:[...a.keys].join('+'),...compact(a.me)}
      for (const [k,v] of Object.entries(compact(a.racers[1]))) row['ai_'+k]=v
      const entry={row}
      if (observe) {
        const {row:readings,pose}=window.probe.sample(tick)
        Object.assign(row,readings)
        entry.pose=pose
      }
      batch.push(entry)
    }
    return batch
  }
  window.trial={seed,advance}
}
