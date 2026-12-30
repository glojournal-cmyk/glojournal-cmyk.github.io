import test from 'node:test';
import assert from 'node:assert/strict';
import {exportV3RecoveryPlans,stageV3RecoveryPlanRestore} from '../assets/daily-v3-recovery-backup-20261206.js';
const key='lux-v3-maths-recovery-plans-v1',date='2026-12-29';
const storage=(entries={})=>({getItem:k=>entries[k]??null});
const assignment=Array.from({length:10},(_,i)=>['qa-maths-'+i,'A']);
const historical=(conflict=false)=>({version:1,date,createdOn:'2026-12-30',createdAt:'2026-12-30T12:00:00Z',releaseId:'qa-historical-release',assignment,originalQuestionIds:[],originalCorrect:0,extra:[{questionId:'qa-maths-0',key:'A',slotId:'qa-maths-0'},{questionId:'qa-maths-0',key:'A',slotId:conflict?'qa-maths-0':'qa-maths-0#2',repeated:true},...assignment.slice(1,4).map(([questionId,key])=>({questionId,key,slotId:questionId}))]});
test('legacy 15-slot Maths plan survives portable backup and rollback restore staging',()=>{
 const plan=historical();const backup=exportV3RecoveryPlans(storage({[key]:JSON.stringify({[date]:plan})}));
 assert.deepEqual(backup.plans[key][date],plan);
 const staged=new Map(stageV3RecoveryPlanRestore(storage(),backup));
 assert.deepEqual(staged.get(key)[date],plan);
});
test('duplicate Maths slot identity is still rejected',()=>{
 assert.throws(()=>exportV3RecoveryPlans(storage({[key]:JSON.stringify({[date]:historical(true)})})),/Invalid Recovery item identities/);
});
