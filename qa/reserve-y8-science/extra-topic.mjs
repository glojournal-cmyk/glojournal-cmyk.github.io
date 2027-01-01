// Offline experiment: never makes any write to the app, does not change scoring.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {subjectDailyEntry,resolveMixedDailyTask} from '../../assets/daily-subject-scope-20261230.js'
import {expandedScope} from '../../assets/selection.js'
import {version} from '../../assets/policy.js'
import {buildApprovedDailySlots} from '../../assets/daily-approved-slot-evidence-20261206.js'
const taught=JSON.parse(fs.readFileSync('qa/expansion/taught.json'))
const qs=JSON.parse(fs.readFileSync('questions.json'))
const evidence=[]
const family=g=>g.sessionFamily||g.conceptId
for(const s of ['physics','chemistry'])for(const task of ['y8-standard-a','y8-mastery-a','y8-mastery-b']){
 const master=task!=='y8-standard-a',target=master?20:10,mode=master?'daily-mastery':'standard'
 const base=subjectDailyEntry(s,8,mode),catalog=expandedScope(base,mode,version)
 const topics=new Set(qs.filter(q=>q.subject===s).map(q=>q.topicId))
 if(s==='chemistry')topics.add('chem-y8-working-scientifically')
 const approved=catalog.concepts.filter(g=>topics.has(g.topicId)&&taught[g.topicId]===true)
 const families=new Set(approved.map(family))
 for(const q of qs.filter(q=>q.subject===s))assert.ok(families.has(q.conceptId))
 // Do not claim variants as additional concepts. Choose from pre-existing
 // reviewed IDs in the very same topic/family pairs first, not a new key.
 const referencePairs=new Set(qs.filter(q=>q.subject===s).map(q=>q.topicId+'|'+q.conceptId))
 const extra=approved.filter(g=>g.topicId==='chem-y8-working-scientifically'||referencePairs.has(g.topicId+'|'+family(g)))
 const pool=[...base.concepts,...extra]
 const eligible=new Set(pool.filter(g=>taught[g.topicId]===true).map(family))
 for(const drop of [null,...new Set(pool.map(g=>g.topicId))]){
  const build=(unavailable,reserved=new Set())=>{
   const concepts=pool.filter(g=>taught[g.topicId]===true&&!unavailable.has(g.topicId)&&!reserved.has(family(g))&&!reserved.has(g.conceptId))
   const slots=buildApprovedDailySlots({state:{today:'2027-01-15',formalAttemptLog:[]},entry:{...base,concepts},target,mode,distinct:true})
   if(!slots)return null
   assert.equal(new Set(slots.map(q=>q.family)).size,target)
   for(const q of slots)assert.ok(taught[q.topicId]===true&&!unavailable.has(q.topicId)&&!reserved.has(q.family))
   const day='2027-01-15'
   const fixture={id:task,eligibilityVersion:1,planDate:day,assignedSubject:s,assignedYear:8,target,href:'/study/'+s+'/practise?daily=1&locked=1&year=8&mode='+(master?'mastery':'standard')+'&task='+task+'&v3slots=1',mixedDailySections:[{subject:s,year:8,target,slots}]}
   assert.ok(resolveMixedDailyTask(fixture,day,s))
   return slots
  }
  const blocked=new Set([drop]),slots=build(blocked)
  const available=new Set(pool.filter(g=>taught[g.topicId]===true&&!blocked.has(g.topicId)).map(family))
  assert.equal(Boolean(slots),available.size>=target)
  const pending=new Set((slots||[]).slice(0,5).map(q=>q.family))
  const next=build(blocked,pending)
  const reserved20=new Set((slots||[]).map(q=>q.family)),second=build(blocked,reserved20)
  assert.equal(Boolean(next),available.size-pending.size>=target)
  assert.equal(build(blocked,eligible),null)
  evidence.push({s,task,drop,available:available.size,first:slots?.length||0,afterFiveHeld:next?.length||0,afterFullTask:second?.length||0})
 }
}
fs.writeFileSync('extra-topic.json',JSON.stringify(evidence))
console.log(evidence.length,evidence.filter(x=>!x.first).length,evidence.filter(x=>!x.afterFullTask))

