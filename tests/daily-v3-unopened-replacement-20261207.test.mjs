import test from 'node:test';
import assert from 'node:assert/strict';
import {unopenedV3ReplacementStatus,prepareUnopenedV3Replacement} from '../assets/daily-v3-unopened-replacement-20261207.js';
const date='2026-12-06',today='2026-12-07',now=today+'T12:00:00Z';
const state={today,daily:[],dailyLog:{},formalAttemptLog:[],xp:7902,mp:40};
const input={state,date,today,now,legacyPlan:[],recoveryReservations:{ready:true,ids:new Set(),concepts:new Set()}};
test('unopened V3 replacement uses eleven dated tasks and 175 quota; not historical completion',()=>{
 const before=JSON.stringify(state),result=prepareUnopenedV3Replacement(input);
 assert.equal(result.eligible,true,result.reason);
 assert.equal(result.row.tasks.length,11);assert.equal(result.row.tasks.reduce((n,t)=>n+t.target,0),175);
 assert.equal(result.row.recoveryFallback,true);assert.equal(result.row.replacementCreatedOn,today);
 assert.ok(result.row.tasks.every(t=>t.recoveryFallback&&t.planDate===date&&t.progress===0&&!t.done));
 assert.equal(result.row.done,0);assert.equal(result.row.complete,false);
 assert.equal(JSON.stringify(state),before);
});
test('no replacement over saved plans or historical evidence even with zero recorded credit',()=>{
 for(const patch of [{dailyLog:{[date]:{tasks:[]}}},{daily:[{planDate:date,progress:0}]},{formalAttemptLog:[{day:date,dailyTaskId:'latin-vocab',correct:false}]},{formalAttemptLog:[{recoveryFor:date}]},{dailyVocabByDay:{[date]:{}}},{dailyCompleteAwarded:{[date]:true}}]){
  assert.equal(prepareUnopenedV3Replacement({...input,state:{...state,...patch}}).eligible,false);
 }
});
test('calendar window, real creation date and reservations fail closed',()=>{
 assert.equal(unopenedV3ReplacementStatus({...input,today:'2026-12-09',state:{...state,today:'2026-12-09'}}).eligible,false);
 assert.equal(unopenedV3ReplacementStatus({...input,date:'2026-12-05'}).eligible,false);
 assert.equal(prepareUnopenedV3Replacement({...input,now:date+'T12:00:00Z'}).eligible,false);
 assert.equal(prepareUnopenedV3Replacement({...input,recoveryReservations:{ready:false}}).eligible,false);
});
