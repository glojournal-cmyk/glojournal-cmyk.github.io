import assert from 'node:assert/strict';
import {test} from 'node:test';
import {restoreArchivedQuickRulesProof} from '../assets/v3-quick-rules-archive-proof-20261213.js';
import {approvedPracticeRecoveryTopics,planV3PracticeRecovery} from '../assets/daily-v3-practice-recovery-plan-20261206.js';
const date='2026-12-12',today='2026-12-13',taskId='weakness-review',topicId='fr-y8-s01-quick-rules';
const task={id:taskId,title:'Quick Rules recovery fixture',dailyV3:true,planDate:date,target:10,progress:9,done:false,assignedSubject:'french',assignedYear:8,assignedTopic:topicId,href:'/study/french/practise?daily=1&locked=1&year=8&mode=weak&task='+taskId+'&topic='+topicId};
const state={today,daily:[],dailyLog:{[date]:{date,tasks:[task],done:0,total:1}},formalAttemptLog:[]};
const entry=approvedPracticeRecoveryTopics.find(e=>e.topicId===topicId);
const marks=entry.concepts.slice(0,9).map((g,i)=>({attemptId:'synthetic-quick-'+i,day:date,at:date+'T12:00:'+String(i).padStart(2,'0')+'Z',questionId:g.ids[0],subject:'french',year:8,dailyTaskId:taskId,topicId,mode:'weak',formal:true,repair:false,correct:true}));
const snap=(journal,row=task)=>({data:JSON.stringify({app:'lux-scholar-garden',state:{today:date,xp:0,daily:[row],formalAttemptLog:journal}})});
const run=(snapshots,s=state)=>restoreArchivedQuickRulesProof({state:s,date,today,taskId,snapshots});
test('genuine complete archive restores 9 marks, one missing credit and five extra',()=>{
 const before=JSON.stringify(state),r=run({a:snap(marks)});
 assert.equal(r.restored,true,JSON.stringify(r));assert.equal(r.added,9);
 assert.equal(r.proof.originalCorrect,9);assert.equal(r.proof.remainingCredit,1);assert.equal(r.proof.items.length,6);
 assert.equal(JSON.stringify(state),before);
 assert.equal(planV3PracticeRecovery({state:{...state,formalAttemptLog:r.journal},date,today,taskId}).eligible,true);
});
test('missing, partial, wrong-date, assisted or unrelated evidence cannot unlock',()=>{
 for(const journal of [[],marks.slice(0,8),marks.map(e=>({...e,day:today})),marks.map(e=>({...e,assisted:true})),marks.map(e=>({...e,dailyTaskId:'y8-standard-a'}))]){
  assert.equal(run({a:snap(journal)}).restored,false);
 }
 assert.equal(run({a:snap(marks,{...task,href:'/study'})}).restored,false);
});
test('conflicting attempts, overclaimed marks and duplicate archives are safe',()=>{
 assert.equal(run({a:snap(marks),b:snap([{...marks[0],correct:false}])}).reason,'conflicting-archived-evidence');
 assert.equal(run({a:snap(marks,{...task,progress:10})}).restored,false);
 const r=run({a:snap(marks),b:snap(marks)});
 assert.equal(r.restored,true);assert.equal(r.added,9);
});

import {readAllEvidenceBackups,MANUAL_KEY} from '../assets/backup-vault-20261011.js';
test('older local backup can restore Quick Rules even when newer vault copy has no answers',async()=>{
 const local=snap(marks),vault=snap([]);
 local.savedAt=date+'T13:00:00Z';vault.savedAt=today+'T08:00:00Z';
 const raw=JSON.stringify(local),storage={getItem:k=>k===MANUAL_KEY?raw:null,setItem:()=>assert.fail('read only'),removeItem:()=>assert.fail('read only')};
 const snapshots=await readAllEvidenceBackups({storage,readSnapshot:async k=>k===MANUAL_KEY?vault:null});
 assert.equal(Object.keys(snapshots).length,2);
 const result=run(snapshots);assert.equal(result.restored,true,JSON.stringify(result));assert.equal(result.added,9);
 assert.equal(storage.getItem(MANUAL_KEY),raw);
 const conflict=await readAllEvidenceBackups({storage,readSnapshot:async k=>k===MANUAL_KEY?snap([{...marks[0],correct:false}]):null});
 assert.equal(run(conflict).restored,false);
});
