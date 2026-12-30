// Fixed Phase 02 fixtures start at impact. A return is 120 consecutive Riding ticks
// for every seeded actor, with exactly one fall. Keep repeated visits visible.
const assert=require('node:assert/strict')
const stages=[
  ['Destabilizing','Separated','Impact','Sliding','Settling'],
  ['Ground recovery','Kneeling','Standing','Locating bike'],
  ['Walking','Running'],
  ['Aligning','Gripping','Lifting','Stabilizing'],
  ['Mounting','Restarting']
]
function recovery(rows,seed) {
  const [name,side,kind,...actors]=seed
  assert(rows.length>=125 && actors.length>=1 && actors.length<=2)
  assert.equal(rows[0].side,side,name+' side')
  assert.equal(rows[0].kind,kind,name+' cause')
  return actors.map((_,i)=>{
    const prefix=i?'ai_':'', label=name+' '+(prefix||'player')
    const phases=[],steps=[]
    let returned
    for (const [j,row] of rows.entries()) {
      const phase=row[prefix+'phase'], stage=row[prefix+'stage']
      assert.equal(row.tick,j+1,label+' tick')
      assert.equal(row[prefix+'falls'],1,label+' falls')
      if (phase===null) {
        assert.equal(stage,'Riding',label)
        returned??=row.tick
      } else {
        assert(Number.isInteger(phase) && stages[phase]?.includes(stage),label+' stage/phase')
      }
      if (phases.at(-1)!==phase) phases.push(phase)
      if (steps.at(-1)!==stage) steps.push(stage)
    }
    assert.deepEqual(phases,[0,1,2,3,4,null],label+' phases')
    assert.deepEqual(steps,[...stages[0],...stages[1],steps.includes('Running')?'Running':'Walking',
      ...stages[3],...stages[4],'Riding'],label+' stages')
    const ridingTicks=rows.length-returned+1
    assert(ridingTicks>=120,label+' short return')
    return {returned,ridingTicks}
  })
}
module.exports=recovery
