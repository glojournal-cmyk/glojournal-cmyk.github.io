import {publishProgress} from './recovery-core.js?runtime=a134202612300001';
import {publishRecovery} from './recovery-core.js?runtime=a134202612300001';
import * as recoveryClock from './recovery-policy.js';
import {withV3RecoveryWriteLock,currentDailyRecoveryReservations} from './recovery-cross-plan-reservations-20261206.js?runtime=a134202612300001';
import {historicalV3Trace,unopenedV3ReplacementStatus,createUnopenedV3Replacement} from './daily-v3-unopened-replacement-20261207.js?runtime=a134202612300001';
import {insertUnopenedV3Replacement} from './daily-ledger-vault-20261023.js?runtime=a134202612300001';
import {downloadRecoveryReview} from './recovery-review-receipt.js';
import {hasDatedAnswerTrace,readPendingRecoveryReviews} from './durable-study-evidence-20261018.js?runtime=a134202612300001';
import {hasDatedBackupTrace} from './backup-vault-20261011.js?runtime=a134202612300001';
/* Recovery Quest UI: read-only display; the app records eligible answers separately. */
import { C as store, Ut as todayKey, st as getTopicCatalog } from "/assets/index-BLVOhKhN.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&mpverify=20261030-save-retry3-modeguard2&scienceRecover=20261110a&frenchShopping=20261110a&nov10Fix=20261110c&frenchDaily=20261114b&assignfreeze=20261206b&runtime=a134202612300001";
import {buildYear8DailyV2} from './year8-daily-v2-20261018.js?v=20261025-scorefix2&latinrotation=20261101a&latincapacity=20261107a&dailyfix=20261104-regression1&supply=20261111a&frenchExam=20261114b&y8fill=20261207b&runtime=a134202612300001';
import {v3RecoveryPending,canRecover,recoveryCorrectCount,eligibleRecoveryTasks,prepareUnopenedRecovery,recordRecoveryAnswer,matchesAssignedPracticeEvidence,reconcileRecoveredTaskHistory} from "./recovery-task-ledger-20261017.js?v=20261025-recovery-correct1&ten=20261030-1";
import {mergeDailyHistory,mergeDailyRecordRow,reconcileOriginalCurriculumHistory} from "./daily-record-integrity-20261018.js?v=20261025-scorefix1&dailyfix=20261103b";
import {mergeMarkedEvidence,readMarkedAnswers,readMathsMarkedAnswers} from "./durable-study-evidence-20261018.js?runtime=a134202612300001";
import {applyRecoveryReceipts} from "./recovery-receipt-20261018.js?v=20261025-recovery-correct1";
import {readAllBackups,reclaimVerifiedDuplicateBackups} from "./backup-vault-20261011.js?runtime=a134202612300001";
import {preparePinnedV3Recovery,extendPinnedV3Recovery,V3_PINNED_RECOVERY_KEY} from './daily-v3-pinned-recovery-ledger-20261206.js?runtime=a134202612300001';
import {pinnedV3RecoveryLinks,dynamicRecoveryTask} from './daily-v3-pinned-recovery-route-20261206.js?runtime=a134202612300001';
import {planPinnedV3Recovery} from './daily-v3-pinned-recovery-plan-20261206.js?runtime=a134202612300001';
import {prepareV3VocabRecovery,scoreV3VocabRecovery,extendV3VocabRecovery,reconcileV3VocabRecoveryHistory,retryV3VocabPlanWrite} from './daily-v3-vocab-recovery-ledger-20261206.js?runtime=a134202612300001';
import {vocabRecoveryHref} from './daily-v3-vocab-recovery-submit-20261206.js?runtime=a134202612300001';
import {prepareV3PracticeRecovery,extendV3PracticeRecovery,reconcileV3PracticeRecoveryHistory,V3_PRACTICE_RECOVERY_KEY} from './daily-v3-practice-recovery-ledger-20261206.js?runtime=a134202612300001';
import {planV3PracticeRecovery} from './daily-v3-practice-recovery-plan-20261206.js?runtime=a134202612300001';
import {addUncreditedReview,quickRulesReview,frenchVocabReview} from './v3-uncredited-evidence-hold-review-20261213.js?runtime=a134202612300001';
import {addFrenchReassessment,reassessmentQuestions} from './v3-french-separate-reassessment-20261213.js?runtime=a134202612300001';
const loadReassessmentMarker=async()=>(await import('./quiz-session-y8fix-20260920.js?runtime=a134202612300001')).markPinnedRecoveryQuestion;
const offerFrenchReassessment=(item,date,task,load)=>addFrenchReassessment(item,{date,task,getState:()=>store.getState(),today:todayKey,load,loadMarker:loadReassessmentMarker,withLock:withV3RecoveryWriteLock,storage:localStorage});

import {prepareMathsRecovery,mathsRecoveryReadiness,mathsMistakeReview,mathsMistakeReviewHref,scoreMathsRecovery,mathsRecoveryHref,reconcileMathsRecoveryHistory,MATHS_RECOVERY_KEY} from './math-study/higher-recovery-20261206.js?runtime=a134202612300001';
const recoveryHoldMessage=reason=>({
 'insufficient-five-extra-items':'Approved questions can be repeated. This topic has no approved question left to repeat.',
 'insufficient-approved-concepts':'No unreserved approved questions for this assignment. Progress is kept. Recheck availability or ask a parent about outage relief.',
 'daily-assignment-capacity-held':'This Recovery would use questions needed for an active Daily assignment. Both assignments and saved answers are kept.',
 'conflicting-recovery-reservation':'Another assignment holds these questions. Your first answers are kept. Recheck before continuing.',
 'insufficient-approved-credit-supply':'This topic has no approved question left for the original target.',
 'insufficient-five-extra-vocab':'There is no approved vocabulary left to repeat for the five extra words.',
 'insufficient-five-released-maths-extras':'There is no released Maths question left to repeat for the five extra items.',
 'recognition-not-mastery':'The approved choices test recognition only. This mastery assignment needs other approved questions. Progress is kept.',
 'unapproved-topic':'This assignment is not on the approved Recovery list, so it was not replaced.',
 'outside-window':'Recovery opens at London midnight for 72 hours. This assignment is outside its window.',
 'missing-original-plan':'No saved assignment exists for this date. A replacement plan was not created.',
 'historical-evidence-mismatch':'Saved score kept. The original marked answers could not be fully verified in the journal or existing backups; no historical credit was erased.',
 'retention-requires-separate-policy':'Day 2/7 recall is not ordinary Recovery and was left unchanged.'
}[reason]||('Recovery unavailable: '+(reason||'not-available')));
const mathsTask=task=>task?.dailyV3===true&&task.id==='maths-daily'&&task.href==='/study/maths/higher-practice/?daily=1';
import {usesLanguageVocabulary} from './daily-eligibility-20261230.js';
import {mixedDailyTask} from './daily-subject-scope-20261230.js?runtime=a134202612300001';
const vocabTask=task=>task?.dailyV3===true&&(task.vocabSplit===true||usesLanguageVocabulary(task))&&['french-vocab','latin-vocab'].includes(task.id);
const pinnedTask=task=>task?.dailyV3===true&&(mixedDailyTask(task)||task.id==='languages-standard'||
 (['y8-standard-b','weakness-review','due-review'].includes(task.id)&&Number(task.assignedYear)===9));
const hasV3Route=task=>pinnedTask(task)||vocabTask(task)||dynamicRecoveryTask(task)||mathsTask(task);
function mathsHold(state,date,today){
 const review=mathsMistakeReview({state,date,today});
 const result=review||mathsRecoveryReadiness({state,date,today,storage:localStorage});
 if(!review&&result.reason!=='original-first-attempt-cannot-pass')return '';
 return (result.submitted??result.originalSubmitted)+'/10 first answers saved · '+(result.correct??result.originalCorrect)+
  ' correct. The saved first answers cannot reach the 9/10 pass mark.';
}
export function mathsMistakeReviewLink(state,date,today){
 if(!mathsMistakeReview({state,date,today}))return null;
 const link=document.createElement('a');
 link.href=mathsMistakeReviewHref(date);
 link.textContent='Review Incorrect Answers';
 return link;
}
const DAY_MS=86400000;
const fallbackFor=(state,date)=>date>='2026-10-19'?buildYear8DailyV2({...state,today:date,daily:[]},getTopicCatalog,{}):null;
const dateAt=(d,n)=>new Date(Date.parse(d+"T12:00:00Z")+n*DAY_MS).toISOString().slice(0,10);
function recoveryRows(state){
 const today=todayKey(),out=[];
 for(const date of recoveryClock.datesFor(today)){
  for(const subject of ["french","latin"]){
   const task=globalThis.LuxRecoveryVocabSource?.(state,date,subject)?.task || null;
   if(!task)continue;
   const rec=state.recoveryVocabByDay?.[date]?.[subject]||{};
   if(Number(task.progress)>=Number(task.target)&&!rec.completed&&!task.recovered)continue;
   const base=Math.max(0,Math.min(30,Number(rec.originalCount ?? task.progress)||0));
   const target=Math.max(1,30-base);
   const current=Math.max(0,Object.values(rec.items||{}).filter(Boolean).length);
   const credited=state.dailyLog?.[date]?.tasks?.some(t=>t.id===subject+'-vocab' && (t.done || Number(t.progress)>=Number(t.target)));
   out.push({date,subject,base,target,current,credited:!!credited,done:!!credited||rec.completed===true||current>=target,
    url:"/study/"+subject+"/practise?daily=1&locked=1&year=8&mode=y8vocab&task="+subject+"-vocab&recover="+date});
  }
 }
 return out;
}
export function recoveryTaskIdsForDate(state,date){
 const today=todayKey();
 if(!recoveryClock.datesFor(today).includes(date)||!recoveryClock.inWindow(today,date))return new Set();
 const tasks=state.dailyLog?.[date]?.tasks||[];
 if(v3RecoveryPending(state.dailyLog,date))return new Set(tasks.filter(t=>
   t.dailyV3===true&&hasV3Route(t)&&!t.done&&!t.supplyBlocked&&(!mathsTask(t)||!mathsHold(state,date,today))).map(t=>t.id));
 return new Set([
   ...eligibleRecoveryTasks(state,date,today).filter(t=>!t.done&&!['french-vocab','latin-vocab'].includes(t.id)).map(t=>t.id),
   ...recoveryRows(state).filter(r=>r.date===date&&!r.done).map(r=>r.subject+'-vocab')
 ]);
}
// Legacy completed vocabulary is projected once by normalizeState.
// V3 requires the actual dated plan and first answers, never a legacy flag.
// Repair dated formal practice on the home page too. This module is
// independently cache-busted so older iPads running a cached core still
// recover genuine saved answers without clearing Safari data or replaying
// the full session.
// A quiz can reach Session Complete while its per-question Recovery route
// ledger was never committed. Accept a finished, marked QUESTION SESSION as
// independent evidence, not a page visit or a click on a navigation link.
function commitCompletedRecoverySession(input){
 try{
  const params=new URLSearchParams(location.search);
  const date=params.get("recover")||input?.date,taskId=params.get("task")||input?.taskId;
  if(!date||date!==input?.date||taskId!==input?.taskId||!canRecover(todayKey(),date))return false;
  if(!["y8-practise","y8-mastery","year8-long-review","latin-standard","y8-standard-a","y8-standard-b","y8-mastery-a","y8-mastery-b","y8-mastery-topup-a","y8-mastery-topup-b","weakness-review","due-review","year9-light","study-session","adaptive-focus","mistake-review"].includes(taskId))return false;
  if(!["french","latin","biology","chemistry","physics"].includes(input.subject))return false;
  const current=store.getState(),row=current.dailyLog?.[date];
  const target=row?.tasks?.find(task=>task.id===taskId);
  if(!target||Number(target.target)<=0||target.done)return false;
  const assignedSubject=target.assignedSubject||target.reviewSubject||target.focusSubject||
    String(target.href||"").match(/^\/study\/(french|latin|biology|chemistry|physics)\/practise/)?.[1];
  if(assignedSubject&&assignedSubject!==input.subject)return false;
  const expectedYear=Number(target.assignedYear||target.reviewYear||
    new URL(target.href||"/",location.origin).searchParams.get("year"))||null;
  if(expectedYear&&Number(input.year)!==expectedYear)return false;
  // A real session is authoritative. Only the distinct, CORRECT, formally
  // marked base questions can repair an incomplete iPad Recovery ledger.
  const assignedTopic=target.assignedTopic||target.reviewTopic||target.focusTopic||
    new URL(target.href||"/",location.origin).searchParams.get("topic");
  const checked=Array.isArray(input.answers)?input.answers.filter(a=>
    a&&a.questionId&&a.correct===true&&a.formal!==false&&!a.repair&&
    (!assignedTopic||a.topicId===assignedTopic)&&matchesAssignedPracticeEvidence({
      ...a,subject:input.subject,year:Number(input.year)||8,
      dailyTaskId:taskId,formal:true,repair:false
    },target,taskId)):[];
  if(!checked.length)return false;
  const unique=[...new Set(checked.map(a=>String(a.questionId)))];
  let next=current,accepted=false;
  for(const questionId of unique){
    const result=recordRecoveryAnswer(next,{
      today:todayKey(),date,taskId,questionId,correct:true
    });
    if(result.accepted){next=result.state;accepted=true;}
  }
  if(!accepted)return false;
  const prior=current.recoverySessionProofByDay||{},key=date+":"+taskId;
  const priorQuestions=prior[key]?.questionIds||[];
  const evidence=[...new Set([...priorQuestions,...unique])];
  publishProgress(store,current,{
    recoveryTaskByDay:next.recoveryTaskByDay,
    dailyLog:next.dailyLog,
    recoverySessionProofByDay:{...prior,[key]:{
      taskId,day:date,subject:input.subject,
      topicId:target.assignedTopic||target.reviewTopic||null,
      questionIds:evidence.slice(0,Math.max(1,Number(target.target))),
      firstPassCorrect:evidence.length,
      source:"verified-correct-recovery-answers",at:new Date().toISOString()
    }}
  });
  return true;
 }catch(error){console.warn("Recovery session answers could not be recorded",error);return false}
}

if(typeof globalThis!=="undefined")globalThis.LuxRecoveryCommitCompletedSession=commitCompletedRecoverySession;

// The route guard used to replace a Recovery link with today's frontier and
// drop ?recover=. Those finished answers are still in the formal log, dated
// today, with no recoveryFor. Give them back to the missed day only when the
// subject AND topic are that day's own assignment. Never guess a subject.
function reclaimRedirectedRecovery(state){
 const today=todayKey();
 const entries=(state?.formalAttemptLog||[]).filter(a=>
   a&&a.questionId&&typeof a.correct==='boolean'&&a.formal!==false&&!a.repair&&
   !a.recoveryFor&&(a.day===today||String(a.at||'').slice(0,10)===today)&&
   !['french-vocab','latin-vocab'].includes(a.dailyTaskId)&&
   !['french','latin'].includes(a.dailyVocab));
 if(!entries.length)return state;
 let next=state;
 const used=new Set();
 for(const date of recoveryClock.datesFor(today).reverse()){
   if(recoveryClock.relief(date))continue;
   for(const taskId of ['y8-practise','y8-mastery','year8-long-review']){
     const task=next.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
     if(!task||task.done||Number(task.progress)>=Number(task.target))continue;
     const subject=task.assignedSubject||task.reviewSubject||task.focusSubject||null;
     const topic=task.assignedTopic||task.reviewTopic||task.focusTopic||null;
     // A named assignment only accepts that subject and topic.
     // "Foundation practice" with no saved topic is the generic recovery row:
     // the button itself opened the set, so a finished run tagged y8-practise
     // belongs to this day even though the old guard deleted ?recover=.
     const matched=entries.filter(a=>{
       const key=a.attemptId||a.at||a.questionId;
       if(used.has(key))return false;
       if(subject&&topic)return a.subject===subject&&a.topicId===topic;
       if(topic||subject)return false;
       return a.dailyTaskId===taskId;
     });
     const keys=matched.map(a=>a.attemptId||a.at||a.questionId);
     if(new Set(keys).size<Number(task.target))continue;
     let accepted=false;
     for(const entry of matched){
       const outcome=recordRecoveryAnswer(next,{
         today,date,taskId,
         questionId:String(entry.questionId)+'@'+(entry.attemptId||entry.at||'reclaimed'),
         correct:!!entry.correct
       });
       if(outcome.accepted){next=outcome.state;accepted=true;}
     }
     if(accepted)for(const key of keys)used.add(key);
   }
 }
 return next;
}
function backfillDatedFocusEvidence(){
 const original=store.getState(),today=todayKey();
 let next=reclaimRedirectedRecovery(original);
 for(const date of recoveryClock.datesFor(today)){
   const day=next.dailyLog?.[date];
   if(!Array.isArray(day?.tasks)||!day.tasks.length)continue;
   const entries=(original.formalAttemptLog||[]).filter(a=>
     a?.recoveryFor===date && a.questionId &&
     typeof a.correct==='boolean' && a.formal!==false && !a.repair &&
     !['french-vocab','latin-vocab'].includes(a.dailyTaskId) &&
     !['french','latin'].includes(a.dailyVocab));
   if(!entries.length)continue;
   // Repair all three Year 8 tasks using genuinely marked Recovery answers.
   // Saved work can have a missing task ID from the older practice router;
   // match the ORIGINAL Year 8 subject/topic instead of today's assignment.
   for(const taskId of ['y8-practise','y8-mastery','year8-long-review']){
     const task=next.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
     if(!task||task.done||Number(task.progress)>=Number(task.target))continue;
     const matching=entries.filter(entry=>
       matchesAssignedPracticeEvidence(entry,task,taskId));
     // Do not add old partial progress twice when it is already represented
     // by these saved historical answers.
     if(matching.length&&!next.recoveryTaskByDay?.[date]?.[taskId]&&Number(task.progress)>0){
       const all=next.recoveryTaskByDay||{},perDay=all[date]||{};
       next={...next,recoveryTaskByDay:{...all,[date]:{
         ...perDay,[taskId]:{items:{},originalCount:0,totalNeeded:Number(task.target),completed:false}
       }}};
     }
     for(const entry of matching){
       const proof=next.recoveryTaskByDay?.[date]?.[taskId];
       const rawId=String(entry.questionId);
       const eventKey=proof?.items&&Object.prototype.hasOwnProperty.call(proof.items,rawId)
         ?rawId:(rawId+'@'+(entry.attemptId||entry.at||'historical'));
       const outcome=recordRecoveryAnswer(next,{
         today,date,taskId,questionId:eventKey,correct:entry.correct
       });
       if(outcome.accepted)next=outcome.state;
     }
   }
   for(const taskId of ['study-session','adaptive-focus']){
     const task=next.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
     if(!task||task.done||Number(task.progress)>=Number(task.target))continue;
     const subject=task.focusSubject||task.assignedSubject||task.reviewSubject;
     const topic=task.focusTopic||task.assignedTopic||task.reviewTopic;
     const matched=entries.filter(a=>a.dailyTaskId===taskId&&
       (!subject||a.subject===subject)&&(!topic||a.topicId===topic));
     if(!matched.length)continue;
     // If the historical row already shows partial progress but no proof
     // survives, don't add those old marks a second time as a baseline.
     if(!next.recoveryTaskByDay?.[date]?.[taskId]&&Number(task.progress)>0){
       const all=next.recoveryTaskByDay||{},forDay=all[date]||{};
       next={...next,recoveryTaskByDay:{...all,[date]:{
         ...forDay,[taskId]:{items:{},originalCount:0,totalNeeded:Number(task.target),completed:false}
       }}};
     }
     for(const entry of matched){
       const outcome=recordRecoveryAnswer(next,{
         today,date,taskId,questionId:entry.questionId,correct:entry.correct
       });
       if(outcome.accepted)next=outcome.state;
     }
   }
 }
 if(JSON.stringify(next.recoveryTaskByDay||{})!==JSON.stringify(original.recoveryTaskByDay||{})||
    JSON.stringify(next.dailyLog||{})!==JSON.stringify(original.dailyLog||{})){
   publishProgress(store,original,{
     recoveryTaskByDay:next.recoveryTaskByDay,
     dailyLog:next.dailyLog
   });
 }
}
// A previous bad recompute may already have replaced the visible row.
 // Keep the best *already saved* version in memory while navigating, and
 // attempt non-destructive restoration from the existing iPad backup vault.
let bestDailyHistory={};
let archiveChecked=false;
let archiveCheckPromise=null;
let archiveRecoveredDays=0;
function protectDailyRecord(){
 const state=store.getState(),live=state.dailyLog||{};
 // The Recovery ledger is authoritative for the six historical items shown
 // in the 18 October iPad screenshot, even if the saved daily row was
 // replaced by a single completed French vocabulary placeholder.
 const recovered=reconcileRecoveredTaskHistory(state,live);
 const repaired=reconcileOriginalCurriculumHistory(state,recovered);
 bestDailyHistory=mergeDailyHistory(bestDailyHistory,repaired,state);
 const saved=reconcileV3PracticeRecoveryHistory({state,history:applyRecoveryReceipts(mergeDailyHistory(live,bestDailyHistory,state)),today:todayKey(),storage:localStorage});
 if(JSON.stringify(saved)!==JSON.stringify(live))publishProgress(store,state,{dailyLog:saved});
}
async function restoreArchivedDailyRecord(){
 if(archiveChecked)return;
 if(archiveCheckPromise)return archiveCheckPromise;
 archiveCheckPromise=(async()=>{
   try {
     const snapshots=await readAllBackups();
     let candidates={};
     for(const snapshot of Object.values(snapshots||{})){
       if(!snapshot?.data)continue;
       let parsed=null;
       try{parsed=JSON.parse(snapshot.data)}catch{continue}
       if(parsed?.app!=="lux-scholar-garden"||!parsed.state)continue;
       const old=parsed.state;
       // Also reconstruct dates whose original dailyLog was accidentally
       // replaced, but whose marked recovery proof survives in an older backup.
       // All credit is derived from already SAVED answers, not this UI action.
       const oldHistory=reconcileOriginalCurriculumHistory(old,
         reconcileRecoveredTaskHistory(old,old.dailyLog||{}));
       candidates=mergeDailyHistory(candidates,oldHistory);
       for(const [proofDate,bySubject] of Object.entries(old.recoveryVocabByDay||{})){
         const historical=candidates[proofDate];
         if(!historical?.tasks?.length)continue;
         const repaired=historical.tasks.map(task=>{
           const lang=task.id==="french-vocab"?"french":
             task.id==="latin-vocab"?"latin":null;
           return lang&&bySubject?.[lang]?.completed===true
             ?{...task,progress:Math.max(Number(task.progress)||0,Number(task.target)||30),
               done:true,recovered:true}:task;
         });
         candidates=mergeDailyHistory(candidates,{[proofDate]:{
           ...historical,tasks:repaired
         }});
       }
       // The newest day in an old snapshot can still live in state.daily,
       // before it was sealed into dailyLog at midnight.
       if(/^\d{4}-\d{2}-\d{2}$/.test(old.today||"")&&
           Array.isArray(old.daily)&&old.daily.length&&old.today<=todayKey()){
         const recovered={date:old.today,tasks:old.daily.map(t=>({
           ...t,done:t?.done===true||Number(t?.progress)>=Number(t?.target)
         }))};
         candidates=mergeDailyHistory(candidates,{[old.today]:recovered});
       }
       candidates=reconcileOriginalCurriculumHistory(old,candidates);
     }
     const before=store.getState(),current=before.dailyLog||{};
     const repaired=reconcileV3PracticeRecoveryHistory({state:before,history:mergeDailyHistory(current,candidates,before),today:todayKey(),storage:localStorage});
     const changed=Object.entries(repaired).filter(([date,row])=>
       JSON.stringify(current[date])!==JSON.stringify(row)).length;
     bestDailyHistory=mergeDailyHistory(bestDailyHistory,repaired,before);
     if(changed){archiveRecoveredDays+=changed;publishProgress(store,before,{dailyLog:repaired})}
   }catch(error){
     // A blocked/offline iPad vault is not a reason to clear existing data.
     console.warn("Daily Record archived restore unavailable",error);
   }finally{archiveChecked=true}
 })().finally(()=>{archiveCheckPromise=null});
 return archiveCheckPromise;
}
function mount(requestedDate){
 // The router can return Home without loading a fresh HTML document.
 // The recovery module now loads on practice and game entry routes as well.
 if(location.pathname!=="/"&&location.pathname!=="/index.html")return;
 // On the RPG Home, the Recovery button displays this existing evidence-
 // based panel as a fixed dialog. Attach it to body (not a React-owned node)
 // so React updates cannot detach it. Keep it hidden until the dialog opens.
 const rpgHome=!!document.getElementById("lux-rpg-live-home");
 if(rpgHome&&!document.documentElement.classList.contains("lux-rpg-recovery-open"))return;
 const card=rpgHome?document.body:
   [...document.querySelectorAll("main h2")].find(n=>n.textContent.trim()==="Raise her today")?.parentElement?.parentElement?.parentElement;
 if(!card){
  if(!mount.waiting){
   mount.waiting=true;
   let tries=0;
   const timer=setInterval(()=>{
    tries+=1;
    const ready=location.pathname==="/"||location.pathname==="/index.html"
     ?[...document.querySelectorAll("main h2")].some(n=>n.textContent.trim()==="Raise her today")
     :false;
    if(ready||tries>40||(location.pathname!=="/"&&location.pathname!=="/index.html")){
     clearInterval(timer);mount.waiting=false;if(ready)mount();
    }
   },100);
  }
  return;
 }
 let host=document.getElementById("lux-recovery-quests");
 if(!host){host=document.createElement("details");host.id="lux-recovery-quests";}
 // Client-side navigation and React rerenders can detach the old card.
 // Reattach the SAME recovery panel, rather than waiting for an app restart.
 if(host.parentElement!==card)card.append(host);
 host.hidden=false;
 protectDailyRecord();
 // Reading every historical IndexedDB snapshot caused avoidable memory use
 // on iPad. The Recovery dialog reads existing dated records immediately;
 // archival reconstruction remains available via an explicit button below.
 if(!archiveChecked&&!rpgHome)void restoreArchivedDailyRecord();

 backfillDatedFocusEvidence();

 const state=store.getState(),today=todayKey(),rows=recoveryRows(state);
 const dates=recoveryClock.datesFor(today);
 const previous=host.querySelector('select')?.value;
 const selectedDate=requestedDate||previous;
 const unavailableDate=selectedDate&&!dates.includes(selectedDate)?selectedDate:null;
 const byDate=Object.fromEntries(dates.map(date=>[date,eligibleRecoveryTasks(state,date,today)]));
 const v3Rows=Object.fromEntries(dates.map(date=>[date,(state.dailyLog?.[date]?.tasks||[]).filter(t=>t.dailyV3===true)]));
 let pinnedStorageSignature='';
 try{pinnedStorageSignature=(localStorage.getItem(V3_PINNED_RECOVERY_KEY)||'')+'|'+(localStorage.getItem(V3_PRACTICE_RECOVERY_KEY)||'')}catch{}
 const signature=JSON.stringify([dates,unavailableDate,dates.map(recoveryClock.relief),rows,byDate,v3Rows,pinnedStorageSignature,state.formalAttemptLog?.length||0]);
 if(host.dataset.signature===signature){
   if(requestedDate&&previous!==requestedDate){
     const select=host.querySelector('select');
     select.value=requestedDate;
     select.dispatchEvent(new Event('change'));
   }
   return;
 }
 const hadRendered=host.dataset.recoveryRendered==="1";
 const keptOpen=host.open;
 host.dataset.signature=signature;
 host.replaceChildren();
 const unfinished=dates.reduce((sum,date)=>sum+recoveryTaskIdsForDate(state,date).size,0);
 // A completed answer must NOT collapse or hide Recovery on return Home.
 // Respect a user's deliberate open/closed choice across rerenders.
 host.open=hadRendered?keptOpen:unfinished>0;
 host.dataset.recoveryRendered="1";
 const summary=document.createElement('summary');
 summary.textContent=unfinished?'Recovery · '+unfinished+' tasks available':'Recovery · choose a date';
 host.append(summary);
 const title=document.createElement('h3');title.textContent='Quest Recovery · choose a date';host.append(title);
 const reviewStatus=document.createElement('span');
 reviewStatus.setAttribute('role','status');
 const reviewButton=document.createElement('button');
 reviewButton.type='button';reviewButton.textContent='Check saved answers for adult review';
 reviewButton.addEventListener('click',async()=>{
  reviewButton.disabled=true;reviewStatus.textContent='';
  try{
   const receipts=await readPendingRecoveryReviews();
   if(!downloadRecoveryReview(receipts))reviewStatus.textContent='No saved answers are awaiting review.';
   else reviewStatus.textContent='Review file downloaded. Marks remain pending.';
  }catch{reviewStatus.textContent='Saved reviews could not be verified. Please retry.'}
  finally{reviewButton.disabled=false}
 });
 host.append(reviewButton,reviewStatus);
 const label=document.createElement('label');label.textContent='Missed date ';label.htmlFor='lux-recovery-date';
 const select=document.createElement('select');select.id='lux-recovery-date';
 if(unavailableDate){const option=document.createElement('option');option.value=unavailableDate;option.textContent=unavailableDate;select.append(option)}
 for(const date of dates){const option=document.createElement('option');option.value=date;option.textContent=date;select.append(option)}
 if(selectedDate)select.value=selectedDate;
 label.append(select);host.append(label);
 const list=document.createElement('div');host.append(list);
 function taskLink(task,date){
   // Only link answer-based tasks whose practice route can carry the
   // original task ID and recovery date. No fake credit for garden/game.
   const topic=task.focusTopic||task.assignedTopic||task.reviewTopic;
   // Do not downgrade a saved Year 9 focus to Year 8. Its question bank
   // would then omit the assigned topic and none of its answers could count.
   const savedHref=typeof task.href==='string'?task.href:'';
   const savedYear=(()=>{
     try{return new URL(savedHref,location.origin).searchParams.get('year')}catch{return null}
   })();
   const year=Number(task.assignedYear||String(topic||'').match(/-y(\d+)-/)?.[1]||savedYear)||8;
   const query=new URLSearchParams({daily:'1',locked:'1',year:String(year),task:task.id,recover:date});
   const stages=['y8-mastery','year8-long-review'];
   const proof=state.recoveryTaskByDay?.[date]?.[task.id];
   const evidence=recoveryCorrectCount(proof?.items);
   const baseline=Math.max(0,Number(proof?.originalCount??task.progress)||0);
   const nextMode=stages.includes(task.id)
     ? (baseline+evidence>=10?'year8long':'standard') : 'standard';
   // Use the missed day's SAVED assignment, not today's re-assigned subject.
   // Inferring from its title routed Science and Latin answers into French.
   if(typeof task.href==='string'&&task.href.startsWith('/study/')){
     const url=new URL(task.href,location.origin);
     if(/^\/study\/(french|latin|biology|chemistry|physics)\/practise\/?$/.test(url.pathname)){
       for(const [key,value] of query)url.searchParams.set(key,value);
       if(stages.includes(task.id))url.searchParams.set('mode',nextMode);
       // A missed "due" or "weak" assignment may no longer be due today;
       // use a regular question set from the SAME saved topic instead.
       if(['study-session','adaptive-focus'].includes(task.id))url.searchParams.set('mode','standard');
       if(topic)url.searchParams.set('topic',topic);
       return url.pathname+'?'+url.searchParams.toString();
     }
   }
   const allowed=['french','latin','biology','chemistry','physics'];
   if(task.id==='mistake-review'){
     const error=Object.values(state.reviews||{}).find(r=>r?.wrong===true&&allowed.includes(r.subject));
     return '/study/'+(error?.subject||'french')+'/practise?'+query;
   }
   if(['y8-practise','y8-mastery','year8-long-review','latin-standard','y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light','adaptive-focus','study-session'].includes(task.id)){
     const inferred=allowed.find(subject=>String(task.title||'').toLowerCase().includes(subject))||'french';
     const subject=allowed.find(key=>key===task.focusSubject||key===task.assignedSubject||key===task.reviewSubject)||inferred;
     query.set('mode',nextMode);
     if(topic)query.set('topic',topic);
     return '/study/'+subject+'/practise?'+query;
   }
   return null;
 }
 function showDate(){
   list.replaceChildren();const date=select.value;
   if(!date)return;
   if(!dates.includes(date)){
     const notice=document.createElement('p');notice.setAttribute('role','status');
     notice.textContent='Recovery is unavailable for '+date+'. You can view saved work in Past 30 Days.';
     list.append(notice);return;
   }
   recoveryClock.attachRelief(list,date);
   if(recoveryClock.relief(date)?.action==='exempt'){
     const notice=document.createElement('p');
     notice.textContent='Unfinished work exempt. Completed work retained. No new academic credit.';
     list.append(notice);
     return;
   }
   const existing=state.dailyLog?.[date];
   if(v3RecoveryPending(state.dailyLog,date)){
     const note=document.createElement('p');
     note.textContent=existing?.tasks?.length?'Daily V3 · only verified fixed-plan Recovery sections are available. Other tasks remain on hold.':'No saved V3 assignment for this date. No replacement V2 tasks will be issued.';
     list.append(note);
     if(!existing){
       const gate=unopenedV3ReplacementStatus({state,date,today});
       if(gate.eligible){
         note.textContent='No saved V3 assignment. Prepare an explicitly labelled replacement for this missed date (11 tasks, 175 original targets'+(recoveryClock.extras(date)?', plus 5 extra practice questions per eligible task':'')+'). Previously saved work is never replaced.';
         const status=document.createElement('p');status.setAttribute('role','status');
         const create=document.createElement('button');create.type='button';create.textContent='Prepare V3 replacement Recovery';
         create.addEventListener('click',async()=>{
           if(create.disabled)return;create.disabled=true;status.textContent='Checking saved records and approved question supply…';
           const result=await withV3RecoveryWriteLock(()=>createUnopenedV3Replacement({
             store,date,today:todayKey,now:()=>new Date().toISOString(),
             verifyArchives:async d=>{
               const raw=localStorage.getItem('lux-scholar-garden-v1');
               if(raw===null)throw Error('Primary save unavailable');
               const persisted=JSON.parse(raw);
               if(!persisted?.state)throw Error('Primary save invalid');
               if(historicalV3Trace(persisted.state,d))return false;
               if(await hasDatedAnswerTrace(d))return false;
               return !(await hasDatedBackupTrace(d,historicalV3Trace));
             },
             buildLegacy:(current,d)=>{
               if(!['latin','french','biology','chemistry','physics'].every(s=>[8,9].every(y=>(getTopicCatalog(s,y)||[]).length)))throw Error('Catalogue unavailable');
               return fallbackFor(current,d);
             },
             recoveryReservations:d=>currentDailyRecoveryReservations(localStorage,d,"academic"),
             insert:insertUnopenedV3Replacement
           }));
           if(result.eligible){host.dataset.signature='';mount();return}
           status.textContent='Replacement not opened: '+result.reason+'. Existing work is retained. Restore saved records first if this date was previously opened.';
           create.disabled=false;
         });
         list.append(create,status);
       }else note.textContent='No replacement can be created: '+gate.reason+'. Saved work is retained.';
     }else if(existing.recoveryFallback===true){
       note.textContent='V3 replacement plan · prepared on '+existing.replacementCreatedOn+' for '+date+'. Not an original personalised assignment. Only eligible verified work can earn credit.';
     }
     for(const task of v3Rows[date]){
       const item=document.createElement('div');item.className='lux-recovery-item';item.dataset.recoveryTask=task.id;
       const name=document.createElement('strong');name.textContent=task.title||task.id;item.append(name);
       const status=document.createElement('span');item.append(status);
       if(task.done===true){
         status.textContent=task.v3RecoveryCompleted===true?'Completed ✓ · credited to '+date:'Completed on original date';
       }else if(recoveryClock.relief(date)?.action==='exempt'){status.textContent='Exempt · no academic credit';}else if(mathsTask(task)&&task.supplyBlocked!==true){
         const hold=mathsHold(state,date,today);
         if(hold){
           status.textContent=hold;
           const review=mathsMistakeReviewLink(state,date,today);
           if(review)item.append(review);
           list.append(item);continue;
         }
         status.textContent='Finish the original 10 first answers (9 correct to pass).'+(recoveryClock.extras(date)?' Then submit five separate practice questions.':'');
         const start=document.createElement('button');start.type='button';start.textContent='Prepare or continue Maths Recovery';
         start.addEventListener('click',async()=>{
           if(start.disabled)return;start.disabled=true;
           try{
             const {mergeMarkedEvidence}=await import('./durable-study-evidence-20261018.js?runtime=a134202612300001');
             const archived=await readMarkedAnswers(),current=store.getState();
             const journal=mergeMarkedEvidence(current.formalAttemptLog,archived),state={...current,formalAttemptLog:journal};
             const history=reconcileMathsRecoveryHistory({state,today:todayKey(),storage:localStorage});
             publishRecovery(store,current,{formalAttemptLog:journal,dailyLog:history});
             if(history?.[date]?.tasks?.find(t=>t.id===task.id)?.v3RecoveryCompleted===true){host.dataset.signature='';mount();return}
             const prepared=await retryV3VocabPlanWrite(()=>prepareMathsRecovery({state:store.getState(),date,today:todayKey(),storage:localStorage,now:new Date().toISOString()}),withV3RecoveryWriteLock,()=>reclaimVerifiedDuplicateBackups());
             if(!prepared.eligible){status.textContent=mathsHold(store.getState(),date,todayKey())||'Maths Recovery: '+recoveryHoldMessage(prepared.reason);start.disabled=false;return}
             location.assign(mathsRecoveryHref(date));
           }catch{status.textContent='Could not verify the original Maths assignment. Your saved progress is retained.';start.disabled=false}
         });item.append(start);
       }else if(vocabTask(task)&&task.supplyBlocked!==true){
         const subject=task.id.slice(0,-6);
         const languageOnly=usesLanguageVocabulary(task);
         status.textContent=Number(task.progress||0)+'/30 original correct'+(languageOnly?'':' · separate 20+10 quotas')+(recoveryClock.extras(date)?' · Five extra practice questions':'');
         const start=document.createElement('button');start.type='button';start.textContent='Prepare or continue '+subject+' vocabulary Recovery';
         start.addEventListener('click',async()=>{
           if(start.disabled)return;
           start.disabled=true;status.textContent='Checking saved vocabulary and loading learned words…';
           try{
             const {loadV3VocabRecoveryPool}=await import('./daily-v3-vocab-recovery-pool-20261206.js?runtime=a134202612300001');
             const {mergeMarkedEvidence}=await import('./durable-study-evidence-20261018.js?runtime=a134202612300001');
             const pool=await loadV3VocabRecoveryPool(subject,date,{languageOnly});
             const draftStore=globalThis.LuxPracticeDrafts;
             await draftStore?.ready();
             const drafts=()=>draftStore?.entries()||[];
             const archived=await readMarkedAnswers(),current=store.getState();
             const journal=mergeMarkedEvidence(current.formalAttemptLog,archived),state={...current,formalAttemptLog:journal};
             const input={state,date,today:todayKey(),subject,pool,storage:localStorage};
             const history=reconcileV3VocabRecoveryHistory(input);
             publishRecovery(store,current,{formalAttemptLog:journal,dailyLog:history});
             if(history?.[date]?.tasks?.find(t=>t.id===task.id)?.v3RecoveryCompleted===true){host.dataset.signature='';mount();return}
             const prepare=()=>retryV3VocabPlanWrite(()=>prepareV3VocabRecovery({...input,state:store.getState(),today:todayKey(),now:new Date().toISOString(),drafts:drafts()}),withV3RecoveryWriteLock,()=>reclaimVerifiedDuplicateBackups());
             let prepared=await prepare();
             if(!prepared.eligible&&prepared.reason==='historical-evidence-mismatch'){
               status.textContent='Checking existing local backups for the original marked words…';
               const {restoreArchivedVocabProof}=await import('./v3-vocab-recovery-archive-proof-20261213.js?runtime=a134202612300001');
               let timer,snapshots;
               try{
                 snapshots=await Promise.race([readAllBackups(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Backup check timed out')),15000)})]);
               }catch{}finally{clearTimeout(timer)}
               const live=store.getState();
               if(snapshots&&todayKey()===input.today){
                 const restored=restoreArchivedVocabProof({...input,state:live,snapshots});
                 if(restored.restored){
                   publishRecovery(store,live,{formalAttemptLog:restored.journal});
                   prepared=await prepare();
                 }
               }
             }
             if(!prepared.eligible){
               status.textContent=recoveryHoldMessage(prepared.reason);start.disabled=false;
               if(subject==='french'&&prepared.reason==='historical-evidence-mismatch'){
                 addUncreditedReview(item,async()=>frenchVocabReview(pool));
                 offerFrenchReassessment(item,date,task,async()=>reassessmentQuestions({task,pool}));
               }
               return;
             }
             const savedInput={...input,state:store.getState()},score=scoreV3VocabRecovery(savedInput);
             if(score.eligible&&score.exhausted){
               const extension=await retryV3VocabPlanWrite(()=>extendV3VocabRecovery({...savedInput,state:store.getState(),today:todayKey(),now:new Date().toISOString(),drafts:drafts()}),withV3RecoveryWriteLock,()=>reclaimVerifiedDuplicateBackups());
               if(!extension.eligible){status.textContent=recoveryHoldMessage(extension.reason);start.disabled=false;return}
             }
             location.assign(vocabRecoveryHref(date,subject));
           }catch(error){status.textContent='Vocabulary could not load or save. Retry; your original progress is kept.';start.disabled=false}
         });item.append(start);
       }else if((!pinnedTask(task)&&!dynamicRecoveryTask(task))||task.supplyBlocked===true){
         status.textContent='Recovery not enabled for this task. Saved progress retained.';
       }else{
         const draw=()=>{
           const current=store.getState(),input={state:current,date,today:todayKey(),taskId:task.id,storage:localStorage};
           const links=pinnedV3RecoveryLinks(input);
           if(links.eligible){
             status.textContent='Correct credit '+links.progress+'/'+(links.target||10)+(recoveryClock.extras(date)?' · Extra practice '+links.extraSubmitted+'/5':'');
             for(const part of links.sections.filter(p=>p.remaining>0)){
               const a=document.createElement('a');a.href=part.href;a.textContent='Continue '+part.subject+' Recovery ('+part.remaining+' left)';item.append(a);
             }
             if(links.exhausted){
               status.textContent+=' · Additional approved questions required.';
               {
                 const retry=document.createElement('button');retry.type='button';retry.textContent='Prepare fresh Recovery questions';
                 retry.addEventListener('click',async()=>{
                   if(retry.disabled)return;retry.disabled=true;
                   try{
                     const extend=dynamicRecoveryTask(task)?extendV3PracticeRecovery:extendPinnedV3Recovery;
                     const result=await retryV3VocabPlanWrite(()=>extend({...input,state:store.getState(),today:todayKey(),now:new Date().toISOString()}),withV3RecoveryWriteLock,()=>reclaimVerifiedDuplicateBackups());
                     if(!result.eligible){status.textContent=recoveryHoldMessage(result.reason);retry.disabled=false;return}
                     host.dataset.signature='';mount();
                   }catch{status.textContent='Could not save additional questions. Original answers retained.';retry.disabled=false}
                 });item.append(retry);
               }
             }
             return;
           }
           const dynamic=dynamicRecoveryTask(task),preview=dynamic?planV3PracticeRecovery(input):planPinnedV3Recovery(input);
           if(!preview.eligible){
             status.textContent=Number.isInteger(preview.available)
               ? 'Only '+preview.available+' of '+preview.required+' distinct approved questions are available. Your progress is kept.'
               : recoveryHoldMessage(preview.reason);
             if(['insufficient-approved-concepts','conflicting-recovery-reservation','insufficient-approved-credit-supply'].includes(preview.reason)){
               status.setAttribute('role','status');
               const check=document.createElement('button');
               check.type='button';check.textContent='Recheck availability';
               check.onclick=()=>{host.dataset.signature='';mount()};
               item.append(check);
             }
             if(task.id==='weakness-review'&&task.assignedTopic==='fr-y8-s01-quick-rules'&&['historical-evidence-mismatch','historical-concept-mismatch'].includes(preview.reason)){
               addUncreditedReview(item,async()=>{
                 const response=await fetch('/content/topics/fr-y8-s01-quick-rules.json');
                 if(!response.ok)throw Error('Approved bank unavailable');
                 return quickRulesReview(await response.json());
               });
               offerFrenchReassessment(item,date,task,async()=>{
                 const response=await fetch('/content/topics/fr-y8-s01-quick-rules.json');
                 if(!response.ok)throw Error('Approved bank unavailable');
                 return reassessmentQuestions({task,bank:await response.json()});
               });
             }
             if(['historical-evidence-mismatch','historical-concept-mismatch'].includes(preview.reason)){
               const restore=document.createElement('button');restore.type='button';restore.textContent='Check saved answer evidence';
               restore.addEventListener('click',async()=>{
                 if(restore.disabled)return;restore.disabled=true;
                 try{
                   const {mergeMarkedEvidence}=await import('./durable-study-evidence-20261018.js?runtime=a134202612300001');
                   const archived=await readMarkedAnswers(),current=store.getState();
                   const journal=mergeMarkedEvidence(current.formalAttemptLog,archived);
                   let fresh=store.getState();
                   // Never replace a journal changed by a concurrent answer.
                   if(fresh.formalAttemptLog!==current.formalAttemptLog){status.textContent='Saved evidence changed. Reopen Recovery to check again.';restore.disabled=false;return}
                   let candidate={...fresh,formalAttemptLog:journal};
                   let verified=dynamic?planV3PracticeRecovery({...input,state:candidate,today:todayKey()}):planPinnedV3Recovery({...input,state:candidate,today:todayKey()});
                   let recoveredJournal=journal;
                   if(!verified.eligible&&dynamic&&task.id==='weakness-review'&&task.assignedTopic==='fr-y8-s01-quick-rules'&&['historical-evidence-mismatch','historical-concept-mismatch'].includes(verified.reason)){
                     status.textContent='Checking original marks in existing local backups…';
                     const {restoreArchivedQuickRulesProof}=await import('./v3-quick-rules-archive-proof-20261213.js?runtime=a134202612300001');
                     let timer,snapshots;
                     try{snapshots=await Promise.race([readAllBackups(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Backup check timed out')),15000)})])}
                     catch{}finally{clearTimeout(timer)}
                     const latest=store.getState();
                     // Hydration can recreate equivalent row/journal objects while
                     // the vault is read. Revalidate the current assignment and
                     // merge into the CURRENT journal, never the stale snapshot.
                     const assignment=s=>s.dailyLog?.[date]?.tasks?.find(t=>t.id===task.id);
                     if(todayKey()!==input.today||JSON.stringify(assignment(latest))!==JSON.stringify(assignment(fresh))){
                       status.textContent='Saved assignment changed. Reopen Recovery to check again.';restore.disabled=false;return;
                     }
                     fresh=latest;
                     recoveredJournal=mergeMarkedEvidence(fresh.formalAttemptLog,archived);
                     candidate={...fresh,formalAttemptLog:recoveredJournal};
                     verified=planV3PracticeRecovery({...input,state:candidate,today:todayKey()});
                     if(!verified.eligible){
                       const restored=restoreArchivedQuickRulesProof({...input,state:candidate,today:todayKey(),snapshots});
                       if(restored.restored){recoveredJournal=restored.journal;verified=restored.proof}
                     }
                   }
                   if(!verified.eligible){status.textContent=recoveryHoldMessage(verified.reason)+' · Saved marks retained.';restore.disabled=false;return}
                   if(recoveredJournal!==fresh.formalAttemptLog)publishRecovery(store,fresh,{formalAttemptLog:recoveredJournal});
                   host.dataset.signature='';mount();
                 }catch{status.textContent='Could not check saved answer evidence. Original marks retained.';restore.disabled=false}
               });item.append(restore);
             }
             return;
           }
           status.textContent=preview.remainingCredit+' missing correct answers'+(recoveryClock.extras(date)?' + 5 extra practice questions':'');
           const start=document.createElement('button');start.type='button';start.textContent='Prepare fixed Recovery';
           start.addEventListener('click',async()=>{
             if(start.disabled)return;start.disabled=true;
             try{
               const prepare=dynamic?prepareV3PracticeRecovery:preparePinnedV3Recovery;
               status.textContent='Checking approved questions and saving your Recovery plan…';
               const prepared=await retryV3VocabPlanWrite(()=>prepare({...input,state:store.getState(),today:todayKey(),now:new Date().toISOString()}),withV3RecoveryWriteLock,()=>reclaimVerifiedDuplicateBackups());
               if(!prepared.eligible){status.textContent=recoveryHoldMessage(prepared.reason);start.disabled=false;return}
               host.dataset.signature='';mount();
             }catch{status.textContent='Recovery storage unavailable. Saved progress retained.';start.disabled=false}
           });item.append(start);
         };
         try{draw()}catch{status.textContent='Recovery storage unavailable. Saved progress retained.'}
       }
       list.append(item);
     }
     return;
   }
   if(!existing){
     const note=document.createElement('p');note.textContent='No saved daily assignment for this date. Create an alternative ten-task recovery plan; original personalised topics cannot be reconstructed.';
     list.append(note);
     const create=document.createElement('button');create.type='button';
     create.textContent='Prepare ten recovery tasks';
     create.addEventListener('click',()=>{
       const current=store.getState(),result=prepareUnopenedRecovery(current,date,todayKey(),fallbackFor(current,date));
       if(result.created)publishRecovery(store,current,{dailyLog:result.state.dailyLog});
     });list.append(create);
   }else{
     if(existing.recoveryFallback){
       const note=document.createElement('p');note.textContent='Replacement plan · not the original personalised assignment. Only verified work receives recovery credit.';list.append(note);
     }
     for(const task of byDate[date]){
       if(task.id==='french-vocab'||task.id==='latin-vocab')continue;
       const item=document.createElement('div');item.className='lux-recovery-item';item.dataset.recoveryTask=task.id;
       const name=document.createElement('strong');name.textContent=task.title;item.append(name);
       const proof=state.recoveryTaskByDay?.[date]?.[task.id];
       const current=recoveryCorrectCount(proof?.items);
       const status=document.createElement('span');
       const needed=Math.max(1,Number(task.target)-Number(proof?.originalCount??task.progress));
       const remaining=Math.max(0,needed-current);
       status.textContent=task.done?'Completed ✓ · credited to '+date:Math.min(current,needed)+' correct recovery answers · '+remaining+' still needed';
       item.append(status);
       if(!task.done){
         const url=taskLink(task,date);
         if(url){const a=document.createElement('a');a.href=url;a.textContent='Practise recovery →';item.append(a)}
         else if(task.id==='tend-garden'){
           const water=document.createElement('a');water.href='/garden?recover='+date+'&task=tend-garden';
           water.textContent='Go to garden and water 🌱';item.append(water);
         }else if(task.id==='play-game'){
           const game=document.createElement('button');game.type='button';game.textContent='Play a game to recover →';
           game.addEventListener('click',()=>{
             const current=store.getState();
             store.setState({recoveryPendingGame:{date,taskId:'play-game',startedAt:Date.now()}});
             location.href='/play';
           });item.append(game);
         }else{const unavailable=document.createElement('small');unavailable.textContent='Choose a question-based task to continue recovery';item.append(unavailable)}
       }
       list.append(item);
     }
   }
   const selected=rows.filter(r=>r.date===date);
   for(const row of selected){
     const item=document.createElement('div');item.className='lux-recovery-item';item.dataset.recoveryTask=row.subject+'-vocab';
     const name=document.createElement('strong');name.textContent=(row.subject==='french'?'French':'Latin')+' Vocab';item.append(name);
     const status=document.createElement('span');
     status.textContent=row.done?'Recovered ✓ · credited to '+date:row.current+' / '+row.target+' correct recovery answers';item.append(status);
     if(!row.done){const a=document.createElement('a');a.href=row.url;a.textContent='Continue recovery →';item.append(a)}
     list.append(item);
   }
 }
 select.addEventListener('change',showDate);showDate();

 // Read-only Recovery audit. Shows safe counts, never student answers,
 // never overwrites progress, and can be screenshotted if the iPad misses credit.
 const audit=document.createElement('details');
 audit.className='lux-recovery-audit';
 const auditTitle=document.createElement('summary');
 auditTitle.textContent='Recovery check · saved answer counts';
 const note=document.createElement('p');
 note.textContent='These counts are from this device. Reopening the app can help confirm whether they were saved. No answers or names are shown.';
 const results=document.createElement('pre');
 results.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.65 ui-monospace,monospace;padding:12px;border-radius:10px;background:#f4efe3';
 const auditDates=[...new Set([
   ...dates,...Object.keys(state.recoveryVocabByDay||{}),
   ...Object.keys(state.recoveryTaskByDay||{}),
   ...(state.formalAttemptLog||[]).map(a=>a?.recoveryFor).filter(Boolean)
 ])].filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)).sort().reverse().slice(0,14);
 const report=auditDates.map(date=>{
   const row=state.dailyLog?.[date];
   const log=row?.tasks?.length?row.done+'/'+row.total:'not saved';
   const dated=(state.formalAttemptLog||[]).filter(a=>a?.recoveryFor===date);
   const formal=dated.filter(a=>a?.questionId&&typeof a.correct==='boolean'&&a.formal!==false&&!a.repair);
   const excludedVocab=a=>['french-vocab','latin-vocab'].includes(a.dailyTaskId)||
     ['french','latin'].includes(a.dailyVocab);
   const general=formal.filter(a=>!excludedVocab(a));
   const studyTask=row?.tasks?.find(t=>t.id==='study-session');
   const focusTask=row?.tasks?.find(t=>t.id==='adaptive-focus');
   const focusSubject=focusTask?.focusSubject||focusTask?.assignedSubject||focusTask?.reviewSubject;
   const focusTopic=focusTask?.focusTopic||focusTask?.assignedTopic||focusTask?.reviewTopic;
   const focusAnswers=general.filter(a=>(!focusSubject||a.subject===focusSubject)&&
     (!focusTopic||a.topicId===focusTopic));
   const tags={};
   for(const entry of dated){const id=entry.dailyTaskId||'no task ID';tags[id]=(tags[id]||0)+1;}
   const vocab=['french','latin'].map(subject=>{
     const proof=state.recoveryVocabByDay?.[date]?.[subject];
     const task=row?.tasks?.find(t=>t.id===subject+'-vocab');
     const amount=Object.values(proof?.items||{}).filter(Boolean).length;
     const complete=!!(task?.done||proof?.completed);
     const needed=Math.max(1,30-Number(proof?.originalCount??task?.progress??0));
     return subject+': '+(complete?'complete ✓':amount+'/'+needed+' correct');
   }).join(' | ');
   const tasks=Object.entries(state.recoveryTaskByDay?.[date]||{})
     .map(([id,p])=>id+' '+Object.keys(p?.items||{}).length+'/'+(p?.totalNeeded||'?')+(p?.completed?' ✓':'')).join(', ');
   const focusStatus=studyTask||focusTask
     ? '\n  Focused study: '+(studyTask?.progress??'-')+'/'+(studyTask?.target??10)+
       ' · '+new Set(general.map(a=>a.questionId)).size+' saved eligible distinct questions'+
       '\n  Subject focus: '+(focusTask?.progress??'-')+'/'+(focusTask?.target??4)+
       ' · '+new Set(focusAnswers.map(a=>a.questionId)).size+' matching distinct questions'+
       (focusSubject?' · subject '+focusSubject:'')+
       (focusTopic?' · topic '+focusTopic:'')
     : '';
   const year8Status=['y8-practise','y8-mastery','year8-long-review'].map(id=>{
     const task=row?.tasks?.find(t=>t.id===id);
     if(!task)return null;
     const subject=task.assignedSubject||task.reviewSubject;
     const topic=task.assignedTopic||task.reviewTopic;
     const matched=formal.filter(a=>
       matchesAssignedPracticeEvidence(a,task,id));
     const label={'y8-practise':'Foundation practice','y8-mastery':'Mastery review',
       'year8-long-review':'Y8 practice + mastery'}[id];
     const proof=state.dailyCurriculumEvidenceByDay?.[date]?.[id]||{};
     const routeTopic=(()=>{try{return new URL(task.href||'',location.origin).searchParams.get('topic')}catch{return null}})();
     const bucket=proof[topic||routeTopic]||{};
     const baseCount=Object.values(bucket.foundation||{}).filter(Boolean).length;
     const masteryCount=Object.values(bucket.mastery||{}).filter(Boolean).length;
     const originalCount=id==='y8-practise'?baseCount:Math.min(10,baseCount)+masteryCount;
     const originalFormal=(state.formalAttemptLog||[]).filter(a=>a?.day===date&&
       !a.recoveryFor&&a.dailyTaskId===id&&matchesAssignedPracticeEvidence(a,task,id)).length;
     return '\n  '+label+': '+(task.progress||0)+'/'+task.target+
       ' · Recovery answers '+matched.length+
       ' · Original-day evidence '+originalCount+
       ' · Original-day formal '+originalFormal+
       (subject?' · '+subject:'')+(topic?' · '+topic:'');
   }).filter(Boolean).join('');
   const tagStatus=dated.length?'\n  Route tags: '+Object.entries(tags).map(([id,n])=>id+' '+n).join(', '):'';
   return date+' · day '+log+' · saved Recovery answer events '+dated.length+
     '\n  '+vocab+focusStatus+year8Status+tagStatus+(tasks?'\n  '+tasks:'');
 });
 results.textContent=report.join('\n')||'No Recovery answer record was saved.';
 const journalStatus=document.createElement('p');
 journalStatus.style.cssText='font-size:12px;overflow-wrap:anywhere;margin-top:8px';
 journalStatus.textContent='Independent marked-answer evidence: checking device storage…';
 audit.append(auditTitle,note,results,journalStatus);
 host.append(audit);
 if(rpgHome&&!archiveChecked){
   const archiveButton=document.createElement('button');
   archiveButton.type='button';
   archiveButton.textContent='Check saved backup for missing dates';
   archiveButton.addEventListener('click',async()=>{
     archiveButton.disabled=true;
     archiveButton.textContent='Checking archived learning records…';
     await restoreArchivedDailyRecord();
     mount();
   },{once:true});
   host.append(archiveButton);
 }
 void readMarkedAnswers().then(events=>{
   if(!journalStatus.isConnected)return;
   const counts=Object.fromEntries(auditDates.map(date=>[date,
     events.filter(e=>e.recoveryFor===date&&e.formal!==false&&!e.repair).length]));
   journalStatus.textContent='Independent answer journal (new recordings only): '+
     Object.entries(counts).map(([date,n])=>date+' · '+n+' marked').join(' | ')+
     (window.__luxStoreQuotaFailed?' · Main progress storage may be full':'');
 }).catch(()=>{if(journalStatus.isConnected)
   journalStatus.textContent='Independent answer journal could not be read.';});
}
export function mountRecoveryPanel(date){return window[Symbol.for("lux.rc1.mountRecovery")](date)}
export async function refreshReturnedRecovery(date){
 const task=store.getState().dailyLog?.[date]?.tasks?.find(mathsTask);
 if(!task||task.done===true)return;
 const archived=await readMathsMarkedAnswers(date,{recovery:true});
 const live=store.getState(),journal=mergeMarkedEvidence(live.formalAttemptLog,archived);
 const history=reconcileMathsRecoveryHistory({state:{...live,formalAttemptLog:journal},today:todayKey(),storage:localStorage});
 // A standalone Maths player can save its last mark before Home sees it.
 // Publish only the verified completion through the existing progress path.
 if(history!==live.dailyLog)publishRecovery(store,live,{formalAttemptLog:journal,dailyLog:history});
}
if(!window[Symbol.for("lux.rc1.mountRecovery")]){
window[Symbol.for("lux.rc1.mountRecovery")]=date=>{mount(date);return !!document.getElementById("lux-recovery-quests")};
const style=document.createElement("style");style.textContent=`
#lux-recovery-quests{margin:14px 0;padding:15px;border:1px solid #d4c7ac;border-radius:16px;background:#fffaf0;color:#193449}
#lux-recovery-quests[hidden]{display:none}
#lux-recovery-date{min-height:44px;padding:8px;border:1px solid #c6b485;border-radius:10px;background:white}
#lux-recovery-quests button{padding:9px 12px;border:1px solid #c6b485;border-radius:10px;background:#23495b;color:white;cursor:pointer;min-height:44px}\n#lux-recovery-quests summary{cursor:pointer;min-height:44px;padding:10px 0;font-weight:600}
#lux-recovery-quests h3{font-family:Georgia,serif;font-size:1.35rem;margin:0 0 9px}
#lux-recovery-quests .lux-recovery-item{display:flex;flex-wrap:wrap;align-items:center;gap:9px;padding:10px 0;border-top:1px solid #e9dfce}
#lux-recovery-quests .lux-recovery-item span{color:#586777;flex:1 1 180px}
#lux-recovery-quests .lux-recovery-item a{display:inline-block;padding:9px 12px;border-radius:10px;background:#23495b;color:white;min-height:44px;text-decoration:none}
`;document.head.append(style);
// Store subscriptions can fire between touchstart and Safari's click.
// Preserve the actual Recovery control until the gesture settles.
let recoveryGesture=false,recoveryGestureAt=0,recoveryRefreshTimer=null;
const recoveryTarget=target=>!!target?.closest?.('#lux-recovery-quests');
document.addEventListener('touchstart',event=>{
 if(recoveryTarget(event.target))recoveryGesture=true;
},{capture:true,passive:true});
function endRecoveryGesture(){
 if(!recoveryGesture)return;
 recoveryGesture=false;recoveryGestureAt=performance.now();schedule();
}
document.addEventListener('touchend',endRecoveryGesture,{capture:true,passive:true});
document.addEventListener('touchcancel',endRecoveryGesture,{capture:true,passive:true});
window.addEventListener('blur',endRecoveryGesture);
let queued=false;function schedule(){
 // Coalesce Home mutations into one frame, and skip the new RPG Home where
 // historical Recovery is already linked separately.
 if(location.pathname!=="/"&&location.pathname!=="/index.html")return;
 if(document.getElementById("lux-rpg-live-home") &&
    !document.documentElement.classList.contains("lux-rpg-recovery-open"))return;
 if(!queued){queued=true;requestAnimationFrame(()=>{
   queued=false;
   if(recoveryGesture||performance.now()-recoveryGestureAt<350){
     clearTimeout(recoveryRefreshTimer);recoveryRefreshTimer=setTimeout(schedule,400);return;
   }
   try{mount()}catch(error){console.warn('Recovery refresh unavailable; saved records retained',error)}
 })}
}
// Protect history across router pages, but don't re-scan every historical
// answer after unrelated XP, sound, pet animation or input-state changes.
// Coalesce real learning-ledger updates into one immutable reconciliation.
let lastRecordInputs={
 dailyLog:store.getState().dailyLog,
 formalAttemptLog:store.getState().formalAttemptLog,
 recoveryTaskByDay:store.getState().recoveryTaskByDay,
 recoveryVocabByDay:store.getState().recoveryVocabByDay,
 dailyCurriculumEvidenceByDay:store.getState().dailyCurriculumEvidenceByDay
};
let recordQueued=false;
function scheduleRecordProtection(){
 // Historic Recovery reconciliation belongs to Home, not the live quiz.
 // Re-scanning a large saved answer log on each marked question can freeze
 // Chrome before the student can navigate back. Normal quiz credit stays
 // in the core store; Home's mount will reconcile the archived history.
 if(location.pathname!=="/"&&location.pathname!=="/index.html")return;
 if(document.getElementById("lux-rpg-live-home")&&
    !document.documentElement.classList.contains("lux-rpg-recovery-open"))return;
 if(recordQueued)return;
 recordQueued=true;
 queueMicrotask(()=>{recordQueued=false;protectDailyRecord()});
}
store.subscribe(()=>{
 const state=store.getState();
 const relevant=Object.keys(lastRecordInputs).some(key=>
   state[key]!==lastRecordInputs[key]);
 for(const key of Object.keys(lastRecordInputs))lastRecordInputs[key]=state[key];
 if(relevant){scheduleRecordProtection();schedule();}
});
store.persist?.onFinishHydration?.(()=>{
 if((location.pathname==="/"||location.pathname==="/index.html") &&
    (!document.getElementById("lux-rpg-live-home") ||
     document.documentElement.classList.contains("lux-rpg-recovery-open"))){
  protectDailyRecord();
 }
});
window.addEventListener("lux:app-ready",()=>{
 if((location.pathname==="/"||location.pathname==="/index.html") &&
    (!document.getElementById("lux-rpg-live-home") ||
     document.documentElement.classList.contains("lux-rpg-recovery-open"))){
  protectDailyRecord();
 }
});
// Do not observe every DOM mutation: the RPG garden animates and React
// rerenders frequently, producing a feedback loop on memory-constrained iPads.
// The modal calls this explicit refresh, and ledger changes are subscribed above.

// Older iPad home shells still wait for #lux-recovery-quests after opening.
// A single delegated click handles that shell without any persistent DOM scan.
document.addEventListener("click",event=>{
 const button=event.target?.closest?.(".rpg-nav-live button,.rpg-orb-live");
 if(!button||!/recovery/i.test(button.textContent||""))return;
 queueMicrotask(()=>{
   if(document.documentElement.classList.contains("lux-rpg-recovery-open"))mount();
 });
});
window.addEventListener("pageshow",schedule);
window.addEventListener("popstate",schedule);
window.addEventListener("lux:app-ready",schedule);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)schedule()});
schedule();
}
