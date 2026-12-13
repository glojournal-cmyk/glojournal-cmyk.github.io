import assert from 'node:assert/strict';
import {test} from 'node:test';
import {addMasteryEvidence} from '../assets/mastery-v2-20261018.js';
const day='2026-12-12';
const mk=(i,extra={})=>({day,year:8,mode:'mastery',masteryTarget:20,dailyTaskId:'y8-mastery-a',questionId:'q'+i,attemptId:'a'+i,formal:true,correct:i<17,format:i<3?'typed_short':'mc_single',...extra});
const apply=(state,e)=>({masteryV2:addMasteryEvidence(state,e)});
test('assisted answers never count toward a new twenty-question Mastery round',()=>{
 for(const flag of ['assisted','hintUsed','scaffolded']){
  let state={};
  for(let i=0;i<20;i++)state=apply(state,mk(i,i===0?{[flag]:true}:{}));
  assert.equal(state.masteryV2.stage,'learning');
  assert.equal(state.masteryV2.attempts.length,19);
  state=apply(state,mk(0,{attemptId:'unassisted-retry'}));
  assert.equal(state.masteryV2.stage,'check2');
  assert.equal(state.masteryV2.due,'2026-12-14');
 }
});
test('17/20 and three independent correct answers both required; repeated IDs do not fill the round',()=>{
 for(const [correct,independent,expected] of [[17,3,'check2'],[16,3,'learning'],[20,2,'learning']]){
  let state={};
  for(let i=0;i<20;i++)state=apply(state,mk(i,{correct:i<correct,format:i<independent?'typed_short':'mc_single'}));
  assert.equal(state.masteryV2.stage,expected);
 }
 let state=apply({},mk(0));
 for(let i=1;i<=25;i++)state=apply(state,mk(0,{attemptId:'repeat-'+i}));
 assert.equal(state.masteryV2.attempts.length,1);
});
test('assisted due answer cannot advance or consume the five-question retention check',()=>{
 for(const flag of ['assisted','hintUsed','scaffolded']){
  let state={masteryV2:{stage:'check2',due:'2026-12-14',passedMasteryAt:day,checks:[]}};
  for(let i=0;i<5;i++)state=apply(state,mk(i,{day:'2026-12-14',mode:'due',correct:i<4,...(i===0?{[flag]:true}:{})}));
  assert.equal(state.masteryV2.stage,'check2');assert.equal(state.masteryV2.checks.length,4);
  state=apply(state,mk(0,{day:'2026-12-14',mode:'due',correct:true,attemptId:'real-retry'}));
  assert.equal(state.masteryV2.stage,'check7');assert.equal(state.masteryV2.due,'2026-12-19');
 }
});
test('recovery, standard repetitions and saved mastered state are not altered by this gate',()=>{
 const previous={stage:'learning',roundTarget:20,attempts:[{id:'old',questionId:'old',correct:true,independent:true}]};
 const state={masteryV2:previous};
 for(const extra of [{recoveryFor:'2026-12-11'},{mode:'standard'},{formal:false},{repair:true},{assisted:true}]){
  assert.equal(addMasteryEvidence(state,mk(9,extra)),previous);
 }
 const mastered={stage:'mastered',masteredAt:'2026-10-01'};
 assert.equal(addMasteryEvidence({masteryV2:mastered},mk(2)),mastered);
});
