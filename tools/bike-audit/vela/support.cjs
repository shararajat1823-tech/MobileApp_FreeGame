// Additional skin support probe. Same input, road intersections and 120 Hz clock.
// node tools/bike-audit/vela/support.cjs NEW_EXTERNAL_DIR
const {open,write,probe,replay,fixtures}=require('./motion.cjs')
const assert=require('node:assert/strict')
const anchor='row.minMm=low.mm'
assert.equal(probe.split(anchor).length,2)
const observe=probe.replace(anchor,anchor+`
    row.support={face:f?.rag?.face}
    for(const side of ['L','R']){
      const keys=Object.keys(regions).filter(k=>k.startsWith(side+'_')&&/Hand|Finger/.test(k))
      row.support[side]=Math.min(...keys.map(k=>lowest(regions[k]).mm))
    }
`)
async function main(){
 const {page,finish}=await open({width:768,height:432})
 try{
  await page.evaluate(observe+'()')
  await page.evaluate(replay+'('+JSON.stringify({fixtures,observe:true})+')')
  const result={}
  for(const [name] of fixtures){
   const rows=await page.evaluate(id=>{
    trial.seed(id)
    return trial.advance(440).map(x=>x.row).filter(t=>t.phase===1)
     .map(({tick,stage,support,minMm,missing})=>({tick,stage,...support,minMm,missing}))
   },name)
   write(name+'.json',rows)
   assert(rows.length&&rows.every(t=>!t.missing&&[t.minMm,t.L,t.R].every(Number.isFinite)))
   const rise=rows.filter(t=>t.stage==='Ground recovery')
   assert(rise.length)
   const range=k=>[Math.min(...rise.map(t=>t[k])),Math.max(...rise.map(t=>t[k]))]
   result[name]={face:rise[0].face,first:rise[0].tick,last:rise.at(-1).tick,skin:range('minMm'),left:range('L'),right:range('R')}
   console.log(name,JSON.stringify(result[name]))
  }
  write('support.json',result)
 }finally{await finish()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
