import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {issueMixedDailyTask,mixedDailyEvidence,resolveMixedDailyTask,loadMixedDailyQuestions} from '../assets/daily-subject-scope-20261230.js';
import {ordinaryDailySlotRoute,reconcileOrdinaryDailySlotState} from '../assets/daily-approved-slot-route-20261206.js';
import {submitApprovedDailySlot} from '../assets/daily-approved-slot-evidence-20261206.js';
import {mergeDailyRecordRow} from '../assets/daily-record-integrity-20261018.js';
import {preparePinnedV3Recovery,scorePinnedV3Recovery,extendPinnedV3Recovery,reconcilePinnedV3RecoveryHistory} from '../assets/daily-v3-pinned-recovery-ledger-20261206.js';
import {pinnedV3RecoverySession,pinnedV3RecoveryLinks} from '../assets/daily-v3-pinned-recovery-route-20261206.js';
import {submitPinnedV3Recovery} from '../assets/daily-v3-pinned-recovery-submit-20261206.js';
import {buildDailyV3} from '../assets/daily-tasks-v3-20261122.js';
import {exportV3RecoveryPlans,stageV3RecoveryPlanRestore,V3_RECOVERY_PLAN_KEYS} from '../assets/daily-v3-recovery-backup-20261206.js';

const day='2026-12-28',today='2026-12-29';
const readTopic=async topic=>JSON.parse(readFileSync(new URL('../content/topics/'+topic+'.json',import.meta.url)));
const questionsForTopic=data=>data.questions;
const searchFor=href=>new URL(href,'https://scholar.invalid').search;
const storeFor=state=>({getState:()=>state,setState:patch=>Object.assign(state,patch)});

function load(state,task,subject){
  const scope=resolveMixedDailyTask(task,day,subject);
  assert.ok(scope);
  return loadMixedDailyQuestions(scope.slots,subject,scope.entry.year,readTopic,questionsForTopic);
}
function issue(id,subject,year,target){
  const task={id,assignedSubject:subject,assignedYear:year,target,progress:0,done:false,planDate:day,dailyV3:true};
  const state={today:day,daily:[task],formalAttemptLog:[],dailyLog:{}};
  const issued=issueMixedDailyTask(state,task,day);
  assert.equal(issued.eligibilityVersion,1);
  state.daily=[issued];
  state.dailyLog={[day]:{date:day,tasks:[issued]}};
  return {state,task:issued};
}

for(const [id,subject,year,target] of [
  ['y8-standard-a','french',8,10],['y8-standard-b','biology',9,10],
  ['weakness-review','latin',8,10],['due-review','chemistry',9,10],['year9-light','french',9,15],
  ['languages-standard',undefined,undefined,10],['y8-mastery-a','biology',8,20],['y8-mastery-b','chemistry',8,20]
]){
  test(id+' retains each pinned topic, isolated marking and progress on reopen',async()=>{
    const {state,task}=issue(id,subject,year,target);
    const initialRecord=structuredClone(state.dailyLog);
    state.topicStats={example:{masteryV2:{stage:'check2'}}};
    for(const part of task.mixedDailySections){
      const subject=part.subject;
      const questions=await load(state,task,subject);
      assert.ok(new Set(questions.map(q=>q.topicId)).size>1);
      const route=resolveMixedDailyTask(task,day,subject);
      const search=searchFor(route.href);
      const input={state,day,subject,search,questions};
      assert.ok(ordinaryDailySlotRoute(input).eligible);
      assert.equal(ordinaryDailySlotRoute({...input,search:search+'&topic='+questions[0].topicId}).eligible,false);
      assert.equal(ordinaryDailySlotRoute({...input,subject:'english'}).eligible,false);
      let time=Date.parse(day+'T12:00:00Z');
      for(let n=0;n<=part.target;n++){
        const session=ordinaryDailySlotRoute(input);
        const q=session.items[0];
        assert.ok(q);
        const result=await submitApprovedDailySlot({...route,questions,journal:state.formalAttemptLog,slotId:q.slotId,
          answer:q.format==='mc_single'?q.options[0]:'test',now:new Date(++time).toISOString(),
          markQuestion:()=>({ok:n>0}),saveFirstAnswer:async receipt=>receipt});
        assert.equal(result.saved,true,result.reason);
        assert.equal(result.entry.topicId,q.topicId);
        assert.equal(result.entry.year,part.year);
        state.formalAttemptLog=result.journal;
        Object.assign(state,reconcileOrdinaryDailySlotState(state,day,id));
      }
      assert.equal(ordinaryDailySlotRoute(input).items.length,0);
    }
    assert.equal(state.daily[0].progress,target);
    assert.equal(state.dailyLog[day].tasks[0].progress,target);
    assert.equal(state.formalAttemptLog.filter(e=>e.correct===false).length,task.mixedDailySections.length);
    assert.equal(mixedDailyEvidence(structuredClone(state),state.daily[0],day).completed,true);
    assert.equal(initialRecord[day].tasks[0].progress,0);
    assert.deepEqual(state.topicStats,{example:{masteryV2:{stage:'check2'}}});
  });
}

for(const [id,subject,year,target] of [['year9-light','french',9,15],['y8-mastery-a','biology',8,20]]){
test(id+' Recovery keeps the original score, window and wrong first answer',async()=>{
  const {state,task}=issue(id,subject,year,target);
  const route=resolveMixedDailyTask(task,day,subject);
  const questions=await load(state,task,subject);
  const firstQuestion=questions.find(q=>q.id===route.slots[0].questionId);
  const initial=await submitApprovedDailySlot({...route,questions,slotId:route.slots[0].slotId,
    answer:firstQuestion.format==='mc_single'?firstQuestion.options[0]:'test',
    now:day+'T12:00:00.000Z',markQuestion:()=>({ok:true}),saveFirstAnswer:async receipt=>receipt});
  assert.equal(initial.saved,true,initial.reason);
  state.formalAttemptLog=initial.journal;
  Object.assign(state,reconcileOrdinaryDailySlotState(state,day,task.id));
  state.today=today;
  state.daily=[];
  const cache=new Map(),storage={getItem:key=>cache.get(key)??null,setItem:(key,value)=>cache.set(key,value)};
  const input={state,date:day,today,taskId:task.id,storage};
  const prepared=preparePinnedV3Recovery({...input,now:today+'T12:00:00.000Z'});
  assert.equal(prepared.eligible,true,prepared.reason);
  assert.equal(prepared.record.originalCorrect,1);
  assert.equal(prepared.record.allocation.remainingCredit,target-1);
  assert.equal(prepared.record.allocation.extraItems,0);
  const section=pinnedV3RecoveryLinks(input).sections[0];
  const search=searchFor(section.href);
  assert.equal(new URLSearchParams(search).has('topic'),false);
  assert.ok(new Set(prepared.record.allocation.items.map(item=>item.topicId)).size>1);
  assert.equal(preparePinnedV3Recovery({...input,today:'2027-01-01',now:'2027-01-01T00:00:00.000Z'}).eligible,false);
  const store=storeFor(state),seen=new Map();
  let timestamp=Date.parse(today+'T12:00:00.000Z');
  const submit=async ok=>{
    const score=scorePinnedV3Recovery(input);
    const bank=await loadMixedDailyQuestions(score.record.allocation.items,section.subject,section.year,readTopic,questionsForTopic);
    const session=pinnedV3RecoverySession({...input,subject:section.subject,search,questions:bank});
    const q=session.items[0];
    const result=await submitPinnedV3Recovery({...input,store,subject:section.subject,search,questions:bank,
      questionId:q.id,slotId:q.slotId,answer:q.format==='mc_single'?q.options[0]:'test',now:new Date(++timestamp).toISOString(),
      markQuestion:()=>({ok}),saveFirstAnswer:async receipt=>{seen.set(receipt.attemptId,receipt);return receipt},
      mergeEvidence:(journal,rows)=>[...journal,...rows]});
    assert.equal(result.saved,true,result.reason);
    const last=[...seen.values()].at(-1);
    assert.equal(last.topicId,q.topicId);
    return result;
  };
  assert.equal((await submit(false)).correct,false);
  for(let count=0;count<target-2;count++)await submit(true);
  assert.equal(scorePinnedV3Recovery(input).progress,target-1);
  assert.equal(state.dailyLog[day].tasks[0].progress,1);
  const extension=extendPinnedV3Recovery({...input,now:new Date(++timestamp).toISOString()});
  assert.equal(extension.eligible,true,extension.reason);
  assert.equal((await submit(true)).complete,true);
  assert.equal(state.dailyLog[day].tasks[0].progress,target);
  assert.equal([...seen.values()][0].correct,false);
  assert.equal(reconcilePinnedV3RecoveryHistory(input),state.dailyLog);
});
}

test('untouched blocked tasks can switch; started and completed assignments retain identity',()=>{
  const {task}=issue('y8-standard-a','french',8,10);
  const blocked={id:task.id,target:10,progress:0,done:false,supplyBlocked:true,planDate:day,dailyV3:true};
  const old={date:day,tasks:[blocked]},next={date:day,tasks:[task]};
  const migrated=mergeDailyRecordRow(old,next,day);
  assert.equal(migrated.tasks[0].eligibilityVersion,1);
  assert.equal(migrated.tasks[0].supplyBlocked,false);
  assert.deepEqual(migrated.preRestoreTasks,[blocked]);
  const started={...blocked,supplyBlocked:false,progress:1};
  assert.deepEqual(mergeDailyRecordRow({date:day,tasks:[started]},next,day).tasks,[started]);
  const done={...started,progress:10,done:true};
  assert.deepEqual(mergeDailyRecordRow({date:day,tasks:[done]},next,day).tasks,[done]);
});

test('pausing issuance keeps the readers for both versioned policies',()=>{
  const state={today:day,daily:[],formalAttemptLog:[],dailyLog:{}};
  state.daily=buildDailyV3(state,[],undefined,{singleStudentDaily:true});
  const versioned=state.daily.filter(task=>task.eligibilityVersion===1);
  assert.ok(versioned.some(task=>task.id==='latin-vocab'));
  assert.ok(versioned.some(task=>task.mixedDailySections?.length));
  const stopped=buildDailyV3(state,[],undefined,{singleStudentDaily:false});
  assert.deepEqual(stopped.filter(task=>task.eligibilityVersion===1),versioned);
  const fresh=buildDailyV3({...state,today,daily:[]},[],undefined,{singleStudentDaily:false});
  assert.equal(fresh.some(task=>task.eligibilityVersion===1),false);
});

test('portable Recovery backup retains repeated presentations by stable slot',()=>{
  const [pinned,,vocabulary]=V3_RECOVERY_PLAN_KEYS;
  const record={version:1,date:day,createdOn:today,createdAt:today+'T12:00:00.000Z'};
  const items=[{questionId:'source',slotId:'source',presentation:1,repeated:false},
    {questionId:'source',slotId:'source#2',presentation:2,repeated:true}];
  const data=new Map([[pinned,JSON.stringify({[day+'|year9-light']:{...record,taskId:'year9-light',allocation:{items}}})],
    [vocabulary,JSON.stringify({[day+'|latin']:{...record,eligibilityVersion:1,subject:'latin',items}})]]);
  const storage={getItem:key=>data.get(key)??null};
  const backup=exportV3RecoveryPlans(storage);
  const restored=new Map(stageV3RecoveryPlanRestore({getItem:()=>null},backup));
  assert.deepEqual(restored.get(pinned),backup.plans[pinned]);
  assert.deepEqual(restored.get(vocabulary),backup.plans[vocabulary]);
  backup.plans[vocabulary][day+'|latin'].items[1].slotId='source';
  assert.throws(()=>stageV3RecoveryPlanRestore({getItem:()=>null},backup),/Invalid Recovery item identities/);
});
