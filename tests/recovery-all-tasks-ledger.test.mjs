import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {canRecover,eligibleRecoveryTasks,recordRecoveryAnswer,validDay,reconcileRecoveredTaskHistory,prepareUnopenedRecovery} from '../assets/recovery-task-ledger-20261017.js';
function fixture(){
 const tasks=[{id:'y8-practise',progress:8,target:10,done:false},{id:'latin-vocab',progress:30,target:30,done:true},{id:'play-game',progress:0,target:1,done:false}];
 return {today:'2026-10-17',xp:135,pet:{name:'Moonveil'},daily:[{id:'y8-practise',progress:3}],dailyLog:{'2026-10-16':{date:'2026-10-16',tasks,done:1,total:3,complete:false}}};
}
test('ordinary London week permits all three recovery days',()=>{
 assert.equal(canRecover('2026-10-17','2026-10-16'),true);
 assert.equal(canRecover('2026-10-17','2026-10-15'),true);
 assert.equal(canRecover('2026-10-17','2026-10-14'),true);
 for(const date of ['2026-10-17','2026-10-13','2026-10-18','2026-02-30','garbage'])assert.equal(canRecover('2026-10-17',date),false);
 assert.equal(validDay('2026-02-30'),false);
});
test('missing historical assignment is not silently invented',()=>{
 assert.deepEqual(eligibleRecoveryTasks(fixture(),'2026-10-15','2026-10-17'),[]);
});
test('practice recovery needs two distinct correct question IDs',()=>{
 let s=fixture(),r;
 r=recordRecoveryAnswer(s,{today:'2026-10-17',date:'2026-10-16',taskId:'y8-practise',questionId:'a',correct:false});s=r.state;
 assert.equal(r.completed,false);
 r=recordRecoveryAnswer(s,{today:'2026-10-17',date:'2026-10-16',taskId:'y8-practise',questionId:'a',correct:true});s=r.state;
 assert.equal(r.completed,false);
 r=recordRecoveryAnswer(s,{today:'2026-10-17',date:'2026-10-16',taskId:'y8-practise',questionId:'a',correct:true});s=r.state;
 assert.equal(r.completed,false);
 r=recordRecoveryAnswer(s,{today:'2026-10-17',date:'2026-10-16',taskId:'y8-practise',questionId:'b',correct:true});s=r.state;
 assert.equal(r.completed,true);assert.equal(s.dailyLog['2026-10-16'].done,2);
 assert.equal(s.dailyLog['2026-10-16'].complete,false);
 assert.equal(s.daily[0].progress,3);
 assert.equal(s.xp,135);assert.equal(s.pet.name,'Moonveil');
 const replay=recordRecoveryAnswer(s,{today:'2026-10-17',date:'2026-10-16',taskId:'y8-practise',questionId:'c',correct:true});
 assert.equal(replay.accepted,false);assert.equal(replay.newlyCompleted,undefined);
});
test('expired date, unknown assignment or wrong task never changes record',()=>{
 const s=fixture();
 for(const input of [{date:'2026-10-14',taskId:'y8-practise'},{date:'2026-10-15',taskId:'y8-practise'},{date:'2026-10-16',taskId:'fictional'}]){
  const r=recordRecoveryAnswer(s,{today:'2026-10-17',questionId:'x',correct:true,...input});
  assert.equal(r.accepted,false);assert.equal(r.state,s);
 }
});

test('runtime wires matching practice answers into recovery and leaves XP untouched',()=>{
 const source=fs.readFileSync(new URL('../assets/index-BLVOhKhN.js',import.meta.url),'utf8');
 assert.match(source,/taskId===evidenceTask/);
 assert.match(source,/canRecover\(todayKey\(\),date\)/);
 assert.match(source,/matchesAssignedPracticeEvidence\(entry,task,id\)/);
 assert.match(source,/if\(outcome.accepted\)publishProgress\(store,/);
});

test('proof repairs the 30-day view without modifying persisted original',()=>{
 const s=fixture();
 s.recoveryTaskByDay={'2026-10-16':{'y8-practise':{completed:true,originalCount:8,totalNeeded:2,items:{one:true,two:true}}}};
 const snapshot=JSON.stringify(s.dailyLog);
 const log=reconcileRecoveredTaskHistory(s,s.dailyLog);
 assert.equal(log['2026-10-16'].done,2);
 assert.equal(log['2026-10-16'].total,3);
 assert.equal(log['2026-10-16'].complete,false);
 assert.equal(JSON.stringify(s.dailyLog),snapshot);
});
test('incomplete proof remains incomplete and real dated proof restores a labelled fallback row',()=>{
 const s=fixture();
 s.recoveryTaskByDay={'2026-10-16':{'y8-practise':{completed:false}},'2026-10-15':{'y8-practise':{completed:true}}};
 const log=reconcileRecoveredTaskHistory(s,s.dailyLog);
 assert.equal(log['2026-10-16'].done,1);
 assert.equal(log['2026-10-15'].recoveryFallback,true);
 assert.equal(log['2026-10-15'].total,10);
 assert.equal(log['2026-10-15'].complete,false);
});
test('date-scoped correction route does not credit current-day corrections',()=>{
 const source=fs.readFileSync(new URL('../assets/index-BLVOhKhN.js',import.meta.url),'utf8');
 const gates=source.split('\n').filter(line=>line.includes('!inRecovery && typeof window')&&line.includes('=== "mistake-review"'))
 assert.equal(gates.length,2)
 for(const line of gates){
  const code=line.trim().match(/^if \((.*)\) \{$/)[1]
  const invoke=new Function('meta','window','inRecovery','isRepair','return ('+code+')')
  const eligible=(meta,task,recovery,repair=false)=>invoke(meta,{location:{search:'?task='+task}},recovery,repair)
  for(const recovery of [true,false]){
   assert.equal(eligible({},'mistake-review',recovery),!recovery)
   assert.equal(eligible({},'study-session',recovery),false)
   assert.equal(eligible({admittedAt:'2026-12-15',progressionTask:'mistake-review'},'study-session',recovery),!recovery)
   assert.equal(eligible({admittedAt:'2026-12-15',progressionTask:'study-session'},'mistake-review',recovery),false)
  }
  if(code.includes('!isRepair'))assert.equal(eligible({},'mistake-review',false,true),false)
 }
 assert.match(source,/dailyCurriculumEvidenceByDay=inRecovery \?/);
 assert.match(source,/!isRepair && !inRecovery/);
 assert.match(source,/reconcileRecoveredTaskHistory\(stateForDaily,/);
});

test('unopened date creates ten isolated, unfinished fallback tasks',()=>{
 const original=fixture(),today=JSON.stringify(original.daily);
 const result=prepareUnopenedRecovery(original,'2026-10-15','2026-10-17');
 assert.equal(result.created,true);
 const row=result.state.dailyLog['2026-10-15'];
 assert.equal(row.total,10);assert.equal(row.done,0);
 assert.equal(row.complete,false);assert.equal(row.recoveryFallback,true);
 assert.ok(row.tasks.every(t=>t.recoveryFallback && !t.done));
 assert.equal(JSON.stringify(result.state.daily),today);
 assert.equal(original.dailyLog['2026-10-15'],undefined);
});
test('fallback never overwrites existing history or expired days',()=>{
 const initial=fixture();
 const existing=prepareUnopenedRecovery(initial,'2026-10-16','2026-10-17');
 assert.equal(existing.created,false);assert.equal(existing.state,initial);
 const expired=prepareUnopenedRecovery(initial,'2026-10-13','2026-10-17');
 assert.equal(expired.created,false);assert.equal(expired.state,initial);
});

test('correction recovery requires an existing mistake rather than any correct answer',()=>{
 const source=fs.readFileSync(new URL('../assets/index-BLVOhKhN.js',import.meta.url),'utf8');
 assert.match(source,/before\.reviews\?\.\[questionId\] \? "mistake-review" : null/);
});

test('watering the recovery seedling credits only its dated task',()=>{
 const original=fixture();
 const r=recordRecoveryAnswer(original,{today:'2026-10-17',date:'2026-10-16',taskId:'tend-garden',questionId:'water:2026-10-16',correct:true});
 assert.equal(r.accepted,false,'no invented garden task in history');
 const prepared=prepareUnopenedRecovery(original,'2026-10-15','2026-10-17').state;
 const result=recordRecoveryAnswer(prepared,{today:'2026-10-17',date:'2026-10-15',taskId:'tend-garden',questionId:'water:2026-10-15',correct:true});
 assert.equal(result.completed,true);
 assert.equal(result.state.dailyLog['2026-10-15'].done,1);
 assert.equal(result.state.dailyLog['2026-10-15'].complete,false);
 assert.equal(JSON.stringify(result.state.daily),JSON.stringify(original.daily));
});
test('game completion requires real qualifying stars, not an opening of /play',()=>{
 const source=fs.readFileSync(new URL('../assets/index-BLVOhKhN.js',import.meta.url),'utf8');
 assert.match(source,/pending\?\.taskId==="play-game" && canRecover\(todayKey\(\),pending.date\)/);
 assert.match(source,/if\(gameDate && Number\(stars\)>=1\)/);
 assert.match(source,/canRecover\(todayKey\(\),pending.date\)/);
 assert.match(source,/recoveryPendingGame:null/);
});

test('rescued fourteen-row modern day only offers ten canonical Recovery assignments',()=>{
 const date='2026-10-29',today='2026-10-30';
 const originalCore=['latin-vocab','french-vocab','latin-standard','y8-standard-a',
   'y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review',
   'due-review','year9-light'];
 const old=['study-session','year8-long-review','tend-garden','play-game'];
 const tasks=[...originalCore.map((id,i)=>({id,progress:i<8?10:0,target:10,done:i<8})),
   ...old.map(id=>({id,progress:0,target:1,done:false}))];
 const state={dailyLog:{[date]:{date,done:8,total:14,tasks}}};
 const backupBefore=JSON.stringify(state);
 const eligible=eligibleRecoveryTasks(state,date,today);
 assert.equal(eligible.length,10);
 assert.deepEqual(eligible.map(t=>t.id),originalCore);
 assert.equal(eligible.filter(t=>!t.done).length,2);
 assert.equal(JSON.stringify(state),backupBefore,'all fourteen original rows remain saved');
});

test('V3 ledger refuses historical task credit, direct recovery answers and proof replay',()=>{
 const date='2026-11-27',today='2026-11-29';
 const ids=['latin-vocab','french-vocab','languages-standard','y8-standard-a',
   'y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review',
   'year9-light','maths-daily'];
 const tasks=ids.map(id=>({id,dailyV3:true,target:10,progress:3,done:false}));
 const state={today,xp:100,mp:20,daily:[{id:'french-vocab',progress:4}],
   dailyLog:{[date]:{date,tasks,done:0,total:tasks.length,complete:false}},
   recoveryTaskByDay:{[date]:Object.fromEntries(ids.map(id=>[id,
     {completed:true,originalCount:3,totalNeeded:7,items:{old:true}}]))}};
 const snapshot=JSON.stringify(state);
 assert.deepEqual(eligibleRecoveryTasks(state,date,today),[]);
 for(const taskId of ids){
   const result=recordRecoveryAnswer(state,{today,date,taskId,questionId:'new@retry',correct:true,minimumCorrect:1});
   assert.equal(result.accepted,false,taskId);
   assert.equal(result.state,state,taskId);
 }
 assert.deepEqual(reconcileRecoveredTaskHistory(state,state.dailyLog),state.dailyLog);
 assert.equal(JSON.stringify(state),snapshot,'must not mutate original or current day, XP or MP');
});

test('V3 unopened dates and orphaned proofs cannot construct retired Recovery plans',()=>{
 // V3 starts on the fresh UK day 6 Dec 2026 (V3_START_DATE).
 const today='2026-12-08';
 const fallbackIds=['latin-vocab','french-vocab','latin-standard','y8-standard-a',
   'y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light'];
 const fallback=fallbackIds.map(id=>({id,target:10,assignedSubject:'latin',assignedTopic:'example'}));
 for(const date of ['2026-12-06','2026-12-07']){
   const state={today,dailyLog:{},recoveryTaskByDay:{[date]:{'french-vocab':
     {completed:true,items:{a:true}}}}};
   const snapshot=JSON.stringify(state);
   for(const plan of [null,fallback]){
     const result=prepareUnopenedRecovery(state,date,today,plan);
     assert.equal(result.created,false);
     assert.equal(result.reason,'v3-recovery-pending');
     assert.equal(result.state,state);
   }
   assert.deepEqual(reconcileRecoveredTaskHistory(state,state.dailyLog),{});
   assert.equal(JSON.stringify(state),snapshot);
 }
});

test('pre-V3 unopened dates (4-5 Dec) follow the stricter #306 canonical-plan rule, never the retired fallback',()=>{
 const today='2026-12-06';
 for(const date of ['2026-12-04','2026-12-05']){
   const state={today,dailyLog:{},recoveryTaskByDay:{}};
   const r=prepareUnopenedRecovery(state,date,today,null);
   assert.equal(r.created,false);assert.equal(r.reason,'catalog-or-plan-unavailable');assert.equal(r.state,state);
 }
});
