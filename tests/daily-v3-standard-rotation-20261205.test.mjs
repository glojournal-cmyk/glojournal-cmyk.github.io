import test from 'node:test';
import assert from 'node:assert/strict';
import {standardRotationContext,rankStandardGroups,chooseRotatingStandard,reserveStandardPick} from '../assets/daily-v3-standard-rotation-20261205.js';
const entry={academicQA:'approved',taughtVerified:true,subject:'latin',year:8,topicId:'t',concepts:[{conceptId:'c1',ids:['a','b']},{conceptId:'c2',ids:['c']}]};
const state=extra=>({today:'2026-12-15',seenCorrect:{},formalAttemptLog:[],dailyLog:{},...extra});
const attempt=(id,day,correct=true,extra={})=>({questionId:id,day,correct,formal:true,subject:'latin',topicId:'t',year:8,...extra});
const rank=s=>rankStandardGroups(entry,standardRotationContext(s));
test('undated legacy correct stays held, same day and future due cannot bypass cooldown',()=>{
 assert.deepEqual(rank(state({seenCorrect:{a:1}})).map(g=>g.conceptId),['c2']);
 assert.deepEqual(rank(state({formalAttemptLog:[attempt('a','2026-12-09')]})).map(g=>g.conceptId),['c2']);
 assert.deepEqual(rank(state({formalAttemptLog:[attempt('a','2026-12-08')],reviews:{b:{due:'2026-12-16'}}})).map(g=>g.conceptId),['c2']);
 assert.deepEqual(rank(state({formalAttemptLog:[attempt('a','2026-12-15')]})).map(g=>g.conceptId),['c2']);
});
test('dated successful revisit after seven days, fresh group first and unseen alternate chosen',()=>{
 const groups=rank(state({formalAttemptLog:[attempt('a','2026-12-08')]}));
 assert.deepEqual(groups.map(g=>g.conceptId),['c2','c1']);
 assert.equal(groups[1].ids[0],'b');
});
test('wrong, assisted or wrong-topic answers cannot permit revisit; first submission wins',()=>{
 for(const log of [[attempt('a','2026-12-01',false),attempt('a','2026-12-01',true)],[attempt('a','2026-12-01',true,{assisted:true})],[attempt('a','2026-12-01',true,{topicId:'other'})]]){
  assert.deepEqual(rank(state({formalAttemptLog:log})).map(g=>g.conceptId),['c2']);
 }
});
test('reserve all variants of a selected concept across topics; no unapproved or cross-year supply',()=>{
 const ctx=standardRotationContext(state()),p=chooseRotatingStandard([entry],ctx,2,new Set(),new Map(),8,'latin');
 assert.ok(p);reserveStandardPick(ctx,p);
 assert.equal(rankStandardGroups(entry,ctx).length,0);
 assert.equal(chooseRotatingStandard([{...entry,academicQA:'pending'}],standardRotationContext(state()),1,new Set(),new Map(),8,'latin'),null);
 assert.equal(chooseRotatingStandard([entry],standardRotationContext(state()),1,new Set(),new Map(),9,'latin'),null);
});

test('missed assignment does not become a permanent exclusion; current assignment still reserved',()=>{
 const task={approvedQuestionIds:['a'],approvedConceptByQuestion:{a:'c1'}};
 assert.deepEqual(rank(state({dailyLog:{'2026-12-14':{tasks:[task]}}})).map(g=>g.conceptId),['c2','c1']);
 assert.deepEqual(rank(state({dailyLog:{'2026-12-15':{tasks:[task]}}})).map(g=>g.conceptId),['c2']);
});

test('due error fallback fills only a shortage, prioritises exact wrong variant, never early',()=>{
 const wrong=attempt('a','2026-12-12',false);
 const ctx=standardRotationContext(state({formalAttemptLog:[wrong],reviews:{a:{due:'2026-12-14'}}}));
 const one=chooseRotatingStandard([entry],ctx,1,new Set(),new Map(),8,'latin');
 assert.equal(one.groups[0].conceptId,'c2');assert.equal(one.repairs,0);
 const both=chooseRotatingStandard([entry],ctx,2,new Set(),new Map(),8,'latin');
 assert.equal(both.repairs,1);assert.equal(both.groups[1].ids[0],'a');assert.equal(both.groups[1].dueRepair,true);
 for(const reviews of [{},{a:{due:'2026-12-16'}},{a:{due:'invalid'}}]){
  const c=standardRotationContext(state({formalAttemptLog:[wrong],reviews}));
  assert.equal(chooseRotatingStandard([entry],c,2,new Set(),new Map(),8,'latin'),null);
 }
 const tooEarly=standardRotationContext(state({formalAttemptLog:[attempt('a','2026-12-14',false)],reviews:{a:{due:'2026-12-15'}}}));
 assert.equal(chooseRotatingStandard([entry],tooEarly,2,new Set(),new Map(),8,'latin'),null);
});
