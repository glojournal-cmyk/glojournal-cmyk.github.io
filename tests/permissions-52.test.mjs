import {authorisedRecovery} from '../assets/isolated-recovery-58-20261220.js';
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {recoveryScope,academicUse,supportsRecovery} from '../assets/academic-registry.js'
import {originalDate,recognitionGroups} from '../assets/recovery-permissions-20261215.js'
import {allocateApprovedSlots} from '../assets/approved-repetition-20261206.js'
test('The original approval does not widen general Recovery, Daily, or mastery',()=>{
 const ids=new Set()
 for(const [group,row] of Object.entries(recognitionGroups)){
  const {topicId,subject,year,target,items,assignments}=row
  const bank=JSON.parse(readFileSync('content/topics/'+topicId+'.json'))
  assert.equal(items.length,{A:8,B:8,C:6,D:11,E:9,F:5,G:5}[group])
  for(const [id,conceptId] of items){
   assert(!ids.has(id));ids.add(id)
   const q=bank.questions.find(q=>q.id===id)
   assert(q&&q.format==='mc_single'&&supportsRecovery(q,{}))
   assert.equal(q.conceptId,conceptId)
   const use=academicUse({subject,year,topicId,questionId:id,conceptId})
   assert.equal(use.practiceRecovery,['C','D','E'].includes(group),'bf75a78 released route-only candidates; no new scope for '+id)
   if(group==='G')assert(!use.dailySupply)
  }
  for(const [id,href] of Object.entries(assignments)){
   const task={id,href,dailyV3:true,planDate:originalDate,assignedSubject:subject,assignedTopic:topicId,assignedYear:year,target}
   const normal=recoveryScope(originalDate,'2026-12-19',task)
   for(const bad of [{id:'other'},{target:target-1},{href:href+'x'},{planDate:'2026-12-14'},{assignedYear:7}]){
    assert.deepEqual(recoveryScope(originalDate,'2026-12-17',{...task,...bad}),normal)
   }
   assert.deepEqual(recoveryScope(originalDate,originalDate,task),normal)
   for(const day of ['2026-12-16','2026-12-18']){
    const permitted=recoveryScope(originalDate,day,task)
    const grant=authorisedRecovery[group];
    if(grant&&Object.values(grant.exact).some(p=>p[0]===id&&p[1]===href&&p[2]===target)){
     const topic=permitted.topics[0];
     assert.deepEqual(topic.scopedBank.map(q=>q.id),grant.items.map(q=>q.id));
     const merged=grant.items.map(q=>[q.id,q.conceptId]);
     if(!id.startsWith('y8-mastery'))merged.push(...items.filter(([,concept])=>!grant.items.some(q=>q.conceptId===concept)));
     assert.deepEqual(topic.concepts.map(g=>[g.ids[0],g.conceptId]),merged);
     if(id.startsWith('y8-mastery'))assert.ok(topic.scopedBank.every(q=>q.format!=='mc_single'));
    }else if(group==='B'||group==='C'){assert.equal(permitted.recognitionHeld,items.length);assert.equal(permitted.topics,normal.topics)}
    else assert.deepEqual(permitted.topics[0].concepts.map(g=>[g.ids[0],g.conceptId]),items)
   }
  }
 }
 assert.equal(ids.size,52)
})
test('Recognition slots never recycle a familiar ID or equivalent concept to bridge shortages',()=>{
 const rows=recognitionGroups.D.items.map(([questionId,conceptId],i)=>({questionId,conceptId,attempts:i*100}))
 const slots=allocateApprovedSlots(rows,10,{distinct:true})
 assert.equal(new Set(slots.map(x=>x.conceptId)).size,10)
 assert.equal(allocateApprovedSlots([...rows,{...rows[0],questionId:'alias'}],12,{distinct:true}),null)
})
