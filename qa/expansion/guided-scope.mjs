// Isolate the selector. This is separate from a normal annual simulation.
import {guided as claims} from '../../assets/guided-index.js'
import {expandedScope,rotate} from '../../assets/selection.js'
import {subjectDailyEntry} from '../../assets/daily-subject-scope-20261230.js'
import {version} from '../../assets/policy.js'
import assert from 'node:assert/strict'
const seen=new Set()
for(const sy of new Set(claims.map(z=>z[1]+z[2]))){
 const rows=claims.filter(z=>z[1]+z[2]===sy&&(!process.env.EXTRA||z[5]==="guided-extra.js"));if(!rows.length)continue;const [,subject,year]=rows[0]
 const mode='standard',entry=expandedScope(subjectDailyEntry(subject,year,mode),mode,version)
 const pins=new Map(entry.concepts.flatMap(g=>g.ids.map(id=>[id,g])))
 const state={reviews:{},seenTotal:{}},learning={}
 for(const g of entry.concepts){
  learning[g.topicId]=true
  for(const k of g.ids)state.seenTotal[k]=20
 }
 for(const [id,,,tp,c] of rows){
  const g=pins.get(id)
  assert(g?.registered&&g.topicId===tp&&g.conceptId===c,id)
 }
 const base=Array.from({length:10},(_,i)=>({questionId:'stub'+i,topicId:'topic'+(i%2),conceptId:'stub'+i}))
 const args={entry,mode,task:year===9?'y8-standard-b':'y8-standard-a',day:'2027-01-05',summary:new Map(),state,base,ids:new Set(),concepts:new Set(),learning}
 for(const [id,,,tp,c] of rows){
  const g=pins.get(id)
  const family=entry.concepts.filter(x=>(x.sessionFamily||x.conceptId)===(g.sessionFamily||c))
  for(const x of family)for(const k of x.ids)state.seenTotal[k]=k===id?0:1
  learning[tp]=false
  assert(!rotate(args).some(x=>x.questionId===id),'off '+id)
  learning[tp]=true
  const slots=rotate(args)
  if(slots.some(x=>x.questionId===id))seen.add(id)
  assert.equal(new Set(slots.map(x=>x.questionId)).size,10)
  for(const x of family)for(const k of x.ids)state.seenTotal[k]=20
 }
 console.log(sy,rows.length,seen.size)
}
console.log('Not selected under isolated exposure',claims.filter(z=>(!process.env.EXTRA||z[5]==="guided-extra.js")&&!seen.has(z[0])).map(z=>z[0]).slice(0,10))
assert.equal(seen.size,process.env.EXTRA?60:claims.length)
