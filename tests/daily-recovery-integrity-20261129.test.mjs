import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {prepareUnopenedRecovery,reconcileRecoveredTaskHistory,recordRecoveryAnswer,matchesAssignedPracticeEvidence,UNOPENED_FALLBACK_TASKS} from '../assets/recovery-task-ledger-20261017.js';
const today='2026-11-29',date='2026-11-28';
const ids=['latin-vocab','french-vocab','latin-standard','y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light'];
const canonical=ids.map(id=>({id,target:id.endsWith('-vocab')?30:10,assignedSubject:'latin',assignedTopic:'stage-1-vocabulary',assignedYear:9,progress:0,done:false}));
const read=p=>fs.readFileSync(new URL('../assets/'+p,import.meta.url),'utf8');
const engine=read('index-BLVOhKhN.js');
test('V2 recovery never falls back to retired ten cards when the catalog is unavailable',()=>{
 const original={dailyLog:{}};
 for(const plan of [null,[],UNOPENED_FALLBACK_TASKS.map(([id,title,target])=>({id,title,target}))]){
  const out=prepareUnopenedRecovery(original,date,today,plan);
  assert.equal(out.created,false);assert.equal(out.state,original);
 }
 const out=prepareUnopenedRecovery(original,date,today,canonical);
 assert.equal(out.created,true);
 assert.deepEqual(out.state.dailyLog[date].tasks.map(t=>t.id),ids);
 assert.equal(out.state.dailyLog[date].complete,false);
 assert.equal(out.state.dailyLog[date].tasks.find(t=>t.id==='latin-standard').assignedYear,9);
 const legacy=prepareUnopenedRecovery(original,'2026-10-18','2026-10-20');
 assert.equal(legacy.created,true);
});
test('a verified recovery is task-specific and distinct correct questions only',()=>{
 let {state}=prepareUnopenedRecovery({dailyLog:{}},date,today,canonical);
 for(const [questionId,correct] of [['q1',false],['q1',true],['q1@duplicate',true],['q2',false]]){
  state=recordRecoveryAnswer(state,{today,date,taskId:'latin-standard',questionId,correct}).state;
 }
 assert.equal(state.dailyLog[date].tasks.find(t=>t.id==='latin-standard').progress,1);
 assert.equal(state.dailyLog[date].tasks.find(t=>t.id==='y8-standard-a').progress,0);
 assert.equal(state.dailyLog[date].tasks.find(t=>t.id==='latin-vocab').progress,0);
});
test('missing V2 history stays missing instead of being invented from recovery proof',()=>{
 const proof={recoveryTaskByDay:{[date]:{'latin-standard':{items:{q1:true}}}}};
 assert.deepEqual(reconcileRecoveredTaskHistory(proof,{}),{});
});
test('execute actual normalization replay: no cross-task, untagged, wrong-year or wrong-topic credit',()=>{
 const start=engine.indexOf('  for (const entry of state.formalAttemptLog || []) {',engine.indexOf('const recoveredIds = new Set('));
 const end=engine.indexOf('  let practiceChanged = replayChanged;',start);
 assert.ok(start>=0&&end>start);
 const e=(questionId,extra={})=>({recoveryFor:date,questionId,correct:true,formal:true,subject:'latin',topicId:'stage-1-vocabulary',year:9,...extra});
 const tasks=[...canonical,{id:'study-session',target:10},{id:'adaptive-focus',target:4}];
 const context={state:{dailyLog:{[date]:{tasks}},formalAttemptLog:[
  e('valid',{dailyTaskId:'latin-standard'}),e('untagged'),e('wrongYear',{dailyTaskId:'latin-standard',year:8}),
  e('wrongTopic',{dailyTaskId:'latin-standard',topicId:'other'}),
  e('word',{dailyTaskId:'latin-vocab'}),e('repair',{dailyTaskId:'latin-standard',repair:true})
 ]},recoveryVocab:{},recoveredPractice:{},replayChanged:false,recoveredIds:new Set([...ids,'study-session','adaptive-focus'].filter(i=>!i.endsWith('-vocab'))),YEAR8_RECOVERY_TASKS:ids.filter(i=>!i.endsWith('-vocab')),recoveryAnswerEventKey:e=>e.questionId};
 vm.runInNewContext(engine.slice(start,end),context);
 assert.deepEqual(Object.keys(context.recoveredPractice[date]),['latin-standard']);
 assert.deepEqual(Object.keys(context.recoveredPractice[date]['latin-standard'].items),['valid']);
 assert.deepEqual(Object.keys(context.recoveryVocab[date].latin.items),['word']);
});
test('both quiz modules exclude all evidence-led daily IDs from direct increments',()=>{
 for(const p of ['quiz-session-rWAnuDVj.js','quiz-session-y8fix-20260920.js']){
  const s=read(p),guard=s.match(/n\.ok&&c&&!Y\._repair&&Y\.formal!==false[^\n]*?&&E\(c,1\)/)?.[0];
  assert.ok(guard,p);
  for(const id of ids)assert.ok(guard.includes('\x60'+id+'\x60'),p+' '+id);
  assert.ok(guard.includes("has('recover')"));
 }
});
test('planner defers before building and retries on all-catalog readiness',()=>{
 assert.ok(engine.includes('if (!dailyCatalogReady()) return Array.isArray(state.daily)?state.daily:[];'));
 assert.ok(engine.includes('const ready = dailyCatalogReady();'));
 assert.ok(engine.includes('Number(task.assignedYear||task.reviewYear)||Number(String(assignedTopic'));
 assert.ok(engine.includes('&& canonicalComplete &&'));
});

test('historical audit flags cross-task proof without changing the original backup',async()=>{
 const {auditRecovery}=await import('../scripts/audit-daily-recovery-20261129.mjs');
 const state={dailyLog:{[date]:{tasks:canonical}},formalAttemptLog:[
  {recoveryFor:date,questionId:'q1',dailyTaskId:'latin-standard',subject:'latin',topicId:'stage-1-vocabulary',year:9,correct:true,formal:true}
 ],recoveryTaskByDay:{[date]:{'y8-standard-a':{items:{q1:true,q2:true},completed:true,totalNeeded:10}}}};
 const original=JSON.stringify(state);
 const report=auditRecovery(state);
 assert.equal(report.readOnly,true);
 assert.deepEqual(report.findings[0].conflicting,['q1']);
 assert.deepEqual(report.findings[0].unverified,['q2']);
 assert.equal(report.findings[0].completionBelowThreshold,true);
 assert.equal(JSON.stringify(state),original);
});
test('Recovery modal cannot infer missed-day assignment from today’s untagged answers',()=>{
 const s=read('quest-recovery-20261011.js');
 assert.doesNotMatch(s,/let next=reclaimRedirectedRecovery\(original\)/);
 assert.ok(s.includes('entry.dailyTaskId===taskId&&matchesAssignedPracticeEvidence(entry,task,taskId)'));
});

test('supply blocked task remains in denominator but cannot receive recovery credit',()=>{
 const plan=canonical.map(t=>t.id==='latin-standard'?{...t,assignedTopic:null,assignedSubject:null,supplyBlocked:true}:t);
 const prepared=prepareUnopenedRecovery({dailyLog:{}},date,today,plan);
 assert.equal(prepared.created,true);
 assert.equal(prepared.state.dailyLog[date].total,10);
 const out=recordRecoveryAnswer(prepared.state,{today,date,taskId:'latin-standard',questionId:'q1',correct:true});
 assert.equal(out.accepted,false);assert.equal(out.state,prepared.state);
 const log=reconcileRecoveredTaskHistory({...prepared.state,recoveryTaskByDay:{[date]:{'latin-standard':{completed:true,items:{q1:true},originalCount:0}}}},prepared.state.dailyLog);
 assert.equal(log[date].tasks.find(t=>t.id==='latin-standard').progress,0);
});
test('completion flags alone cannot amplify one correct answer into ten',()=>{
 const {state}=prepareUnopenedRecovery({dailyLog:{}},date,today,canonical);
 const log=reconcileRecoveredTaskHistory({...state,recoveryTaskByDay:{[date]:{'latin-standard':{completed:true,items:{q1:true},originalCount:0,totalNeeded:10}}}},state.dailyLog);
 const task=log[date].tasks.find(t=>t.id==='latin-standard');
 assert.equal(task.progress,1);assert.equal(task.done,false);
});
test('completed session matcher requires explicit task, year, topic and subject',()=>{
 const task=canonical.find(t=>t.id==='latin-standard');
 const entry={questionId:'q',correct:true,formal:true,dailyTaskId:task.id,year:9,topicId:task.assignedTopic,subject:task.assignedSubject};
 assert.equal(matchesAssignedPracticeEvidence(entry,task,task.id),true);
 for(const extra of [{dailyTaskId:null},{topicId:'other'},{year:8},{subject:'french'},{repair:true}])
 assert.equal(matchesAssignedPracticeEvidence({...entry,...extra},task,task.id),false);
});
