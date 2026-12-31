import test from 'node:test'
import assert from 'node:assert/strict'
import {buildDailyV3} from '../assets/daily-tasks-v3-20261122.js'
import {selectDailyVocabulary} from '../assets/daily-vocab-20261003.js'
import {vocabArguments} from '../qa-reports/p1-academic-performance/audit-data.mjs'
const day='2027-01-05'
const issue=(daily=[],dailyLog={})=>buildDailyV3({today:day,daily,dailyLog,formalAttemptLog:[]},[],undefined,{singleStudentDaily:true})
test('a151 assignments keep the issued order policy; fresh French and Latin opt into P1',()=>{
 const fresh=issue()
 assert.equal(fresh.length,11)
 assert.equal(fresh.reduce((a,t)=>a+t.target,0),175)
 const legacy=fresh.map(({vocabularyOrder,...task})=>task)
 for(const id of ['french-vocab','latin-vocab']){
  const policy=tasks=>tasks.find(t=>t.id===id).vocabularyOrder
  const shell=[{id,progress:0,target:30,done:false},...Array.from({length:5},(_,i)=>({id:'placeholder-'+i}))]
  assert.equal(policy(issue([],{[day]:{date:day,tasks:shell}})),'exposure-v1')
  assert.equal(policy(issue([],{[day]:{date:day,tasks:[{...shell[0],progress:1},...shell.slice(1)]}})),undefined)
  assert.equal(policy(fresh),'exposure-v1')
  assert.equal(policy(issue(fresh)),'exposure-v1')
  assert.equal(policy(issue(legacy)),undefined)
  assert.equal(policy(issue([],{[day]:{date:day,tasks:legacy}})),undefined)
 }
})
for(const subject of ['latin','french'])test(subject+' order differs only on opted-in assignments with prior evidence',()=>{
 const opts={...vocabArguments(subject),seed:day+':daily:'+subject,day}
 const prior=selectDailyVocabulary(opts)
 assert.equal(prior.length,30)
 const formalAttemptLog=prior.map((q,i)=>({questionId:q.id,day:'2027-01-04',at:'2027-01-04T10:00:00Z',attemptId:'p1-'+i,vocabConcept:q._vocabConcept,subject,formal:true,correct:true}))
 const ids=rows=>rows.map(q=>q.id)
 const draw=weightedOrder=>ids(selectDailyVocabulary({...opts,formalAttemptLog,weightedOrder}))
 assert.deepEqual(draw(false),ids(prior))
 assert.notDeepEqual(draw(true),ids(prior))
 assert.deepEqual(draw(true),draw(true))
})
