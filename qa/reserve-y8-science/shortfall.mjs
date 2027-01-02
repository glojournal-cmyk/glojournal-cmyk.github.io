import assert from 'node:assert/strict'
import fs from 'node:fs'
import {issueMixedDailyTask,subjectDailyEntry,resolveMixedDailyTask,issuedRecoveryEntry,mixedRecoveryScope} from '../../assets/daily-subject-scope-20261230.js'
import {expandedScope,scienceReservePool} from '../../assets/selection.js'
import {holds} from '../../assets/academic-review-holds.js'
import {version} from '../../assets/policy.js'
const freshLearning=JSON.parse(fs.readFileSync('qa/expansion/taught.json'))
const day='2027-01-15',state={today:day,formalAttemptLog:[],dailyLog:{}}
const family=g=>g.sessionFamily||g.conceptId
let results=[]
for(const subject of ['chemistry','physics']){
 // Simulate losing the original primary source in this disposable process only.
 const src=subjectDailyEntry(subject,8),before=src.concepts
 try{
 src.concepts=[]
 for(const id of ['y8-mastery-a','y8-mastery-b','y8-standard-a']){
 const mastery=id!=='y8-standard-a',target=mastery?20:10
 const card={id,assignedSubject:subject,assignedYear:8,target,dailyV3:true,planDate:day,progress:0,done:false}
 const base=subjectDailyEntry(subject,8,mastery?'daily-mastery':null)
 assert.equal(issueMixedDailyTask(state,card,day,{}),card)
 const full=expandedScope(base,mastery?'daily-mastery':'standard',version)
 const pool=scienceReservePool(full,id,freshLearning,{})
 assert.ok(!pool.concepts.some(g=>g.ids.some(k=>holds[k])))
 for(const drop of [null,...new Set(pool.concepts.map(g=>g.topicId))]){
 const topics=new Set([drop]),all=pool.concepts.filter(g=>g.topicId!==drop)
 const families=[...new Set(all.map(family))]
 for(const n of [0,5,20]){
 const concepts=new Set(families.slice(0,n)),locks={freshLearning,topics,concepts,ids:new Set()}
 const got=issueMixedDailyTask(state,card,day,locks)
 const count=families.length-concepts.size
 assert.equal(got!==card,count>=target,JSON.stringify({subject,id,drop,n,count}))
 const slots=got.mixedDailySections?.[0].slots||[]
 if(slots.length){
 const part=resolveMixedDailyTask(got,day,subject)
 assert.ok(part);assert.equal(new Set(slots.map(x=>x.family)).size,target)
 const readable=issuedRecoveryEntry(got,day,mixedRecoveryScope(got,day)[0])
 const ids=new Set(readable.concepts.flatMap(x=>x.ids))
 for(const x of slots)assert.ok(ids.has(x.questionId)&&!concepts.has(x.family)&&!holds[x.questionId]&&freshLearning[x.topicId]===true&&x.topicId!==drop)
 assert.equal(issueMixedDailyTask(state,got,day,locks),got)
 }
 results.push({subject,id,drop,n,count,filled:slots.length})
 }
 }
 const locks={freshLearning}
 assert.equal(issueMixedDailyTask({...state,dailyLog:{[day]:{tasks:[card]}}},card,day,locks),card)
 assert.equal(issueMixedDailyTask(state,card,day,{freshLearning:{}}),card)
 assert.equal(issueMixedDailyTask(state,card,day,{freshLearning,ids:new Set(full.concepts.flatMap(x=>x.ids))}),card)
 }
 }finally{src.concepts=before}
}
fs.writeFileSync('shortfall.json',JSON.stringify(results))
console.log('cases',results.length,'filled',results.filter(r=>r.filled).length,'insufficient',results.filter(r=>!r.filled).length)
