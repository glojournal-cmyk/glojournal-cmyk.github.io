import assert from 'node:assert/strict'
import test from 'node:test'
import {fixture} from './continuity-fixture.mjs'
import {historyForTask,historyForDay,recoveryHistory,appendIndexed} from '../assets/formal-history-date-index-20261228.js?runtime=a153202612310001'
import {mergeMarkedEvidence} from '../assets/durable-study-evidence-20261018.js?runtime=a153202612310001'
import {mergeProtectedIntoHistory,combineProtectedFirstAnswers} from '../assets/recovery-first-answer-backup-20261206.js?runtime=a153202612310001'
const d='2026-12-31',tomorrow='2027-01-01',task='y8-standard-b'
const mark=(i,day=d)=>({questionId:'q'+i,slotId:'q'+i,day,at:day+'T12:00:00Z',subject:'biology',formal:true,correct:i%2===0,dailyTaskId:task,attemptId:'v3-daily-slot:'+day+':'+task+':q'+i})
const recovery={...mark(7,tomorrow),recoveryFor:d,attemptId:'v3-pinned-recovery:'+d+':'+task+':q7'}
function verify(h){
 for(const day of [d,tomorrow,'2026-12-30']){
  assert.deepEqual(historyForDay(h,day),h.filter(x=>x.day===day))
  for(const id of [task,'y8-standard-a','weakness-review']){
   assert.deepEqual(historyForTask(h,day,id),h.filter(x=>!x.recoveryFor&&x.day===day&&x.dailyTaskId===id))
   assert.deepEqual(historyForTask(h,day,id,true),h.filter(x=>x.recoveryFor===day&&x.dailyTaskId===id))
  }
 }
 assert.deepEqual(recoveryHistory(h),h.filter(x=>x.recoveryFor))
}
test('append copy-on-write preserves sibling snapshots, original dates and exact IDs at rollover',()=>{
 const orig=[mark(1),mark(2)];verify(orig)
 const a=appendIndexed(orig,[recovery],true),b=appendIndexed(orig,[mark(3,tomorrow)],true)
 const c=appendIndexed(a,[mark(4,tomorrow)],true)
 for(const h of [orig,a,b,c])verify(h)
 assert.equal(historyForTask(a,d,task),historyForTask(orig,d,task))
 assert.deepEqual(mergeMarkedEvidence(a,[{...recovery,correct:true}]),a)
 assert.equal(mergeMarkedEvidence(a,[recovery]).length,3)
})
test('replacement, restored copy, and same-length interior reorder select new snapshots',()=>{
 const h=[mark(1),mark(2),recovery,mark(3,tomorrow)]
 verify(h)
 const replaced=h.with(1,{...h[1],dailyTaskId:'y8-standard-a',correct:false})
 const restored=JSON.parse(JSON.stringify(replaced))
 const reordered=[h[0],h[2],h[1],h[3]]
 for(const v of [replaced,restored,reordered,h])verify(v)
 assert.notEqual(historyForDay(restored,d),historyForDay(replaced,d))
 const late=mark(5,'2026-12-30')
 for(const more of [[late],[late,mark(8)],[mark(4,tomorrow)]]){
  const next=appendIndexed(reordered,more,true)
  assert.deepEqual(next,[...reordered,...more].sort((a,b)=>a.at.localeCompare(b.at)));verify(next)
 }
})
test('adult grade projection is new evidence, not a second attempt or changed response',()=>{
 const pending={questionId:'synthetic',attemptId:'v3-pinned-recovery:2026-12-15:weakness-review:synthetic',
 recoveryFor:'2026-12-15',day:'2026-12-18',at:'2026-12-18T12:00:00Z',dailyTaskId:'weakness-review',
 subject:'latin',topicId:'synthetic',mode:'practice',year:8,rubricVersion:'review-20261219.1',
 reviewStatus:'pending',correct:null,marksPossible:2,formal:true,reviewPrompt:'Synthetic',response:'Original response'}
 const approved={...pending,adultGrade:{approvalId:'test-1',reviewer:'Test',earned:2,postedAt:'2026-12-20T13:00:00Z'}}
 const original=[pending];const select=h=>historyForTask(h,pending.recoveryFor,pending.dailyTaskId,true)
 assert.equal(select(original)[0].correct,null)
 const changed=mergeProtectedIntoHistory([],combineProtectedFirstAnswers(original,[approved]))
 const restored=mergeProtectedIntoHistory(changed,[approved])
 assert.equal(select(restored).length,1);assert.equal(select(restored)[0].correct,true)
 assert.equal(select(restored)[0].attemptId,pending.attemptId)
 assert.equal(select(restored)[0].response,pending.response)
 assert.equal(select(original)[0].correct,null)
 assert.throws(()=>combineProtectedFirstAnswers(original,[{...approved,response:'replacement'}]))
})
test('3k–20k: immutable append and reused lookups do not revisit historic day fields',()=>{
 for(const n of [3000,5000,10000,15000,20000]){
  const h=fixture(n).rows.map(x=>x.entry)
  let reads=0
  for(const r of h)Object.defineProperty(r,'day',{get(){reads++;return '2026-11-30'}})
  historyForTask(h,d,task)
  assert.ok(reads>=n);reads=0
  const updated=appendIndexed(h,[recovery],true)
  for(let i=0;i<10;i++)assert.equal(historyForTask(updated,d,task,true)[0],recovery)
  assert.equal(reads,0)
  historyForTask(updated.slice(),d,task,true)
  assert.ok(reads>=n)
 }
})
test('no fabricated empty parent for unavailable append, failed or malformed inputs',()=>{
 for(const unknown of [null,undefined,{},'unavailable'])assert.throws(()=>appendIndexed(unknown,[mark(1)]))
 assert.throws(()=>appendIndexed([mark(1)],[null]))
})
