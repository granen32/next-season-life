import assert from 'node:assert/strict'
const url = (process.argv[2] || 'http://localhost:8080') + '/api/life'
async function play(path, status=200) {
  const res = await fetch(url, {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(path)
  })
  assert.equal(res.status,status)
  if (status===200) return res.json()
}
for (const invalid of [[-1],[9],[null],[0,0,0],Array(13).fill(1)]) await play(invalid,400)
assert.match((await play([1,0])).event.story,/기차/)
assert.match((await play([2,0])).event.story,/선배/)
const path=[]
let state=await play(path)
assert.deepEqual(state.stats,[45,70,45,20])
for(let turn=0;turn<12;turn++){
  path.push(state.event.options.findIndex(o=>o.changes[0]+state.stats[0]>=0))
  state=await play(path)
  assert.equal(state.log.length,turn+1)
  assert.ok(state.stats.every(value=>value>=0&&value<=100))
}
assert.equal(state.event,null)
assert.equal(state.ending,'마을의 선생님')
assert.deepEqual(state,await play(path))
console.log('All game API checks passed')

async function seasons(path,seed=42,status=200){
  const res=await fetch(url.replace('/api/life','/api/seasons'),{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({seed,path})
  })
  assert.equal(res.status,status)
  if(status===200)return res.json()
}
assert.deepEqual(await seasons([]),await seasons([]))
await seasons([3],42,400)
await seasons(Array(16).fill(1),42,400)
for(const id of [0,1,2]){
  const choices=[1,2,id,2,2,1,1,2,2]
  const result=await seasons(choices)
  assert.match(result.game.event.options[1].label,[/달리기/,/가게/,/도서관/][id])
  assert.ok((await seasons([...choices,1,2,1,1,0,0])).game.ending)
}
console.log('Birth, childhood paths and endings passed')
