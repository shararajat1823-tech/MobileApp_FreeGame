// Run with node tests/navigation-results.cjs. No packages or network required.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const html = require('node:fs').readFileSync(__dirname+'/../web/index.html','utf8')
// The page's own script, after any scripts it loads first (such as arcade.js).
const source = html.split(/<main><\/main>(?:<script src="[^"]*"><\/script>)*<script>/)[1].split('</script>')[0]
function mount(hash=''){
  const base='https://gameweplay.com/?source=test'
  const stack=[{url:base+hash,state:null}]
  let pos=0, pop
  const location=new URL(stack[0].url)
  const history={
    get state(){return stack[pos].state},
    replaceState(state,_,url){location.href=new URL(url,location);stack[pos]={state,url:location.href}},
    pushState(...args){stack.length=++pos;history.replaceState(...args)},
    back(){assert(pos>0,'Unexpected exit');location.href=stack[--pos].url;pop()},
    forward(){location.href=stack[++pos].url;pop()}
  }
  const back={hidden:true,cloneNode:()=>({removeAttribute(){}})}
  const context=vm.createContext({
    history,location,localStorage:{},performance,clearTimeout,matchMedia:()=>({matches:false}),
    setTimeout:f=>{context.pending=f;return 1},
    document:{querySelector:q=>q==="#game-back"?back:({dataset:{},addEventListener(){}}),addEventListener(){}},
    window:{addEventListener(name,fn){if(name==='popstate')pop=fn}}
  })
  const run=js=>vm.runInContext(js,context)
  // Substitute visual game renderers, keeping the real navigation and teardown.
  run(source.replace('place(aiChoice())','place(choice)')
    .replace(/ reset\(\);main\.innerHTML='<header><h1 class="gwp-brand[\s\S]*?window\.GameWePlayPWA\?\.mount\(\)/, " reset();screen='home'")
    .trim().replace(/^routeHash\(\)$/m, `
    let screen, disposed=0
    games.forEach((game,id)=>game[4]=()=>{screen=id;leaveGame=()=>disposed++})
    routeHash()
  `))
  return {context,run,stack,history,location,base}
}
const {run,history,stack,location,base}=mount()
const entries=Object.entries(run('gameSlugs'))
assert.equal(entries.length,12)
assert.equal((html.match(/id="game-back"/g)||[]).length,1)
assert.match(html,/body>#game-back\[hidden\]\{display:none!important\}/)
assert.match(html,/button\.gwp-back\[aria-label\]\{\s*position:fixed;[^}]+safe-area-inset-top[^}]+safe-area-inset-left[^}]+width:44px;height:44px/)
const back=run('gameBack')
assert(back.hidden)
for(const [slug,id] of entries){
  const before=run('disposed')
  run('play('+id+')')
  assert.equal(location.hash,'#'+slug)
  history.back()
  assert.equal(run('screen'),'home')
  assert.equal(run('disposed'),before+1)
  history.forward()
  assert.equal(run('screen'),id)
  assert.equal(back,run('gameBack'))
  assert(!back.hidden)
  back.onclick()
  assert(back.hidden)
  run('play('+id+')')
  const modalBack=run('(()=>{let control;addDialogBack({append:b=>control=b});return control})()')
  assert(!modalBack.hidden)
  modalBack.onclick()
  assert(back.hidden)
  assert.equal(location.href,base)
  assert.equal(stack.length,2)
  const deep=mount('#'+slug)
  deep.run('routeHash()')
  assert.equal(deep.stack.length,2)
  deep.history.back()
  assert.equal(deep.location.href,base)
  assert.equal(deep.run('screen'),'home')
}
assert.equal(mount('#%zz').run('screen'),'home')
console.log('12 game routes: Back, Forward, in-game Back, deep link, re-entry and cleanup passed')

// Run Tic Tac Toe's real move, scoring and result code. Only mock DOM, sound and AI choices.
for(const mode of ['duo','cpu']){
  for(const [moves,winner] of [[[0,3,1,4,2],'X'],[[0,3,1,4,8,5],'O'],[[0,1,2,4,3,5,7,6,8],null]]){
    const t=mount()
    t.context.localStorage['miniplay.tictactoe.v1']=JSON.stringify({mode,first:'you'})
    t.run(`
      const node=()=>({style:{setProperty(){}},dataset:{},isConnected:true,classList:{toggle(){},remove(){},add(){}},
        append(){},setAttribute(){},insertAdjacentHTML(){},querySelector:()=>node()})
      const inputs=range(9).map(node)
      main.firstChild={...node(),querySelector:q=>q==='.line'?null:node(),querySelectorAll:q=>q==='.cell'?inputs:[]}
      document.createElement=node
      let result,victories=0
      gameMusic=()=>({intro:f=>f(),victory:()=>victories++})
      gameTones=()=>({tone(){}})
      gwpPrefs={muted:own=>own,setMuted(){}}
      showGameResult=r=>result=r
      tic()
    `)
    for(const [i,cell] of moves.entries()){
      if(mode==='cpu'&&i%2){
        t.context.choice=cell
        t.run('pending()')
      }else t.run('inputs['+cell+'].onclick()')
    }
    const result=t.run('pending();result')
    assert.equal(result.title,!winner?'Draw':mode==='duo'?'Player '+winner+' wins!':winner==='O'?'Computer wins (O)':'You win! (X)')
    if(winner){
      assert.match(result.marks,/class="tic-recap"/)
      assert.equal(result.marks.match(/class="tile win"/g).length,3)
      assert(result.marks.includes('style="color:'+(winner==='X'?'#4ff0ff':'#ff65cf')+'"'))
    }else for(const mark of ['x','o'])assert(result.marks.includes('class="'+mark+'"'))
    assert.equal(result.stats[0][2],Number(winner==='X'))
    assert.equal(result.stats[1][2],Number(winner==='O'))
    assert.equal(t.run('victories'),Number(Boolean(winner&&(mode==='duo'||winner==='X'))))
    result.onPrimary()
    assert(t.run('inputs.every(c=>!c.dataset.m)'))
  }
}
console.log('Tic Tac Toe: both modes passed X win, O win, draw, scores, celebration and replay')

const openingRoll=mount().run('ludoRoll')
for(const misses of [0,1]){
  assert.equal(openingRoll(misses,()=>0),1)
  assert.equal(openingRoll(misses,()=>.999),5)
}
for(const misses of [2,3,4]){
  const threshold=1/(6-misses)
  assert.equal(openingRoll(misses,()=>threshold-.001),6)
  assert(openingRoll(misses,()=>threshold)<6)
}
assert.equal(openingRoll(5,()=>.999),6)
for(let i=0;i<6;i++)assert.equal(openingRoll(-1,()=>i/6),i+1)
console.log('Ludo opening six on attempts 3 to 6 and ordinary subsequent rolls passed')
