import test from 'node:test'
import assert from 'node:assert/strict'
import {publishProgress,publishRecovery} from '../assets/recovery-core.js'
import {planV3PracticeRecovery,approvedPracticeRecoveryTopics} from '../assets/daily-v3-practice-recovery-plan-20261206.js'
import {prepareV3PracticeRecovery,V3_PRACTICE_RECOVERY_KEY as key} from '../assets/daily-v3-practice-recovery-ledger-20261206.js'
import {dailyAcademicReservations,currentDailyRecoveryReservations,preservesDailyCapacity} from '../assets/recovery-cross-plan-reservations-20261206.js'
const topic='fr-y8-s02-weather-activities-and-opinions'
const approved=approvedPracticeRecoveryTopics.find(t=>t.topicId===topic)
const day='2026-12-29',today='2026-12-30',id='y8-mastery-a'
function record(date,taskId,topicId=topic){
 const task={id:taskId,planDate:date,dailyV3:true,assignedSubject:'french',assignedYear:8,assignedTopic:topicId,progress:0,done:false,target:20,href:'/study/french/practise?daily=1&locked=1&year=8&mode=mastery&task='+taskId+'&topic='+topicId}
 return {date,tasks:[task]}
}
function input(items){
 const other='2026-12-27',owner='y8-mastery-b'
 const values=new Map()
 if(items)values.set(key,JSON.stringify({[other+'|'+owner]:{date:other,taskId:owner,createdOn:'2026-12-28',createdAt:'2026-12-28T12:00Z',allocation:{items}}}))
 const storage={getItem:k=>values.get(k)??null,setItem(k,v){values.set(k,v)}}
 const state={today,daily:[],dailyLog:{[day]:record(day,id)},formalAttemptLog:[]}
 return {date:day,taskId:id,state,storage,today,now:today+'T12:00:00.000Z'}
}
const items=approved.concepts.map(g=>({questionId:g.ids[0],conceptId:g.conceptId}))
test('The 27/29 December preview and locked allocation allow separate approved presentations',()=>{
 const free=planV3PracticeRecovery(input())
 assert.equal(free.eligible,true,free.reason)
 const x=input(items),snapshot=JSON.stringify(x.state)
 for(const fn of [planV3PracticeRecovery,prepareV3PracticeRecovery]){
  const plan=fn(x)
  assert.equal(plan.eligible,true,plan.reason)
  const allocated=plan.record?.allocation?.items||plan.items
  assert.equal(allocated.length,20)
  assert.equal(new Set(allocated.map(q=>q.slotId)).size,20)
  assert.ok(allocated.every(q=>items.some(i=>i.questionId===q.questionId&&i.conceptId===q.conceptId)))
 }
 assert.equal(JSON.stringify(x.state),snapshot)
})
test('Partial hold selects only unreserved authorised alternatives and keeps explicit slot identities',()=>{
 const x=input(items.slice(0,3)),plan=planV3PracticeRecovery(x)
 assert(plan.eligible)
 assert.equal(plan.items.length,20)
 assert.equal(new Set(plan.items.map(q=>q.slotId)).size,20)
 assert(plan.items.every(q=>items.slice(3).some(i=>i.questionId===q.questionId&&i.conceptId===q.conceptId)))
})
test('Unopened French Recovery does not reserve the topic before an allocation exists',()=>{
 const x=input(),date='2026-12-10',topicId='fr-y8-s12-ks3-extension-irregular-verbs'
 const row=record(date,'weakness-review',topicId)
 Object.assign(row.tasks[0],{target:10,href:row.tasks[0].href.replace('mode=mastery','mode=weak')})
 const state={dailyLog:{[date]:row}},base=currentDailyRecoveryReservations(x.storage,'2026-12-13','academic')
 const held=dailyAcademicReservations(x.storage,'2026-12-13',state,'languages-standard')
 assert.deepEqual(held,base)
 assert.equal(held.ids.size,0)
 assert(!held.topics.has(topicId))
})
test('A new Recovery plan leaves enough approved families for issued adaptive Daily',()=>{
 const topicRecord={topicId:topic,subject:'french',year:8,concepts:approved.concepts};
 const task={...record(today,'y8-mastery-b').tasks[0],target:5,progress:2};
 const options={today,state:{daily:[task]},topic:topicRecord,available:items.slice(0,4)};
 assert.equal(preservesDailyCapacity({...options,items:items.slice(0,1)}),true);
 assert.equal(preservesDailyCapacity({...options,items:items.slice(0,2)}),false);
})
test('Daily and Recovery share the same publisher and refuse an interleaved answer or assignment',()=>{
 assert.equal(publishRecovery,publishProgress)
 const original={today,daily:[],formalAttemptLog:[],dailyLog:{},xp:123}
 let state=original,writes=0
 const store={getState:()=>state,setState:patch=>{state={...state,...patch};writes++}}
 assert(!publishProgress(store,state,{daily:state.daily}))
 assert(publishProgress(store,state,{formalAttemptLog:[{attemptId:'one'}]}))
 assert.throws(()=>publishProgress(store,original,{dailyLog:{}}))
 const saved=state
 state={...state,daily:[{id:'locked'}]}
 assert.throws(()=>publishRecovery(store,saved,{dailyLog:{}}))
 assert.equal(writes,1);assert.equal(state.xp,123);assert.equal(state.formalAttemptLog[0].attemptId,'one')
})
