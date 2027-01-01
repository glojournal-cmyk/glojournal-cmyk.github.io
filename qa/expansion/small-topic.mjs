import {claims} from '../../assets/claim-index.js'
import {expandedScope,rotate} from '../../assets/selection.js'
import {subjectDailyEntry} from '../../assets/daily-subject-scope-20261230.js'
import {version} from '../../assets/policy.js'
import assert from 'node:assert/strict'
const entry=expandedScope(subjectDailyEntry('latin',9,'standard'),'standard',version)
const target='la-y9-s01-possessives', expected=claims.filter(z=>z[3]===target).map(z=>z[0])
const state={reviews:{},seenTotal:{}},learning={}
for(const g of entry.concepts){
 learning[g.topicId]=true
 for(const k of g.ids)if(!expected.includes(k))state.seenTotal[k]=g.topicId===target?1:10
}
const base=Array.from({length:15},(_,i)=>({questionId:'stub'+i,topicId:'one',conceptId:'stub'+i}))
const args={entry,mode:'standard',task:'year9-light',day:'2027-01-05',summary:new Map(),state,base,ids:new Set(),concepts:new Set(),learning}
for(const enabled of [false,true]){
 learning[target]=enabled
 const slots=rotate(args)
 const ids=slots.map(q=>q.questionId)
 const hit=expected.filter(id=>ids.includes(id))
 console.log({enabled,count:hit.length,unique:new Set(ids).size})
 assert.equal(hit.length,enabled?5:0)
 assert.equal(new Set(ids).size,15)
}
