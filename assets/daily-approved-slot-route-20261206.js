import {appendIndexed} from './formal-history-date-index-20261228.js?runtime=a151202612310001';
import {resolveLanguagesSlotTask,scopedLanguagesSlotTask,scoreLanguagesSlotCandidate,reconcileLanguagesSlotTask,languagesSlotJournal} from './v3-languages-slot-candidate-20261212.js?runtime=a151202612310001';
// Explicit ordinary Daily slot assignments. This stage recognises saved
// Standard B allocations, including exact released Science payloads.
import {V3_ACADEMIC_WHITELIST} from './academic-registry.js?runtime=a151202612310001';
import {RELEASED_SCIENCE_STANDARD_B} from './science-standard-b-release-20261206.js';
import {loadScienceStandardBOverlay} from './science-standard-b-runtime-20261206.js?runtime=a151202612310001';
import {combineProtectedFirstAnswers} from './recovery-first-answer-backup-20261206.js?runtime=a151202612310001';
import {validateApprovedDailySlots,scoreApprovedDailySlots,approvedDailySlotSession} from './daily-approved-slot-evidence-20261206.js?runtime=a151202612310001';
import {resolveOrdinaryPracticeSlotCandidate,ordinaryPracticeCandidateSession,reconcileOrdinaryPracticeCandidate,scoreOrdinaryPracticeSlotCandidate,ordinaryPracticeCandidateJournal} from './daily-v3-ordinary-practice-slot-candidate-20261207.js?runtime=a151202612310001';
import {resolveReviewSlotCandidate,scopedReviewSlotCandidate,reconcileReviewSlotCandidate,scoreReviewSlotCandidate} from './v3-review-practice-slot-candidate-20261212.js?runtime=a151202612310001';
import {mixedDailyTask,resolveMixedDailyTask,mixedDailyEvidence,loadMixedDailyQuestions} from './daily-subject-scope-20261230.js?runtime=a151202612310001';
const reviewId=id=>['weakness-review','due-review'].includes(id);
const candidateId=id=>['y8-standard-a','year9-light'].includes(id);
// The current planner still cannot issue these candidates. Only an explicit
// matching versioned saved receipt can open the shared player.
export function resolveOrdinaryDailySlotTask(task,day,subject){
 if(mixedDailyTask(task))return resolveMixedDailyTask(task,day,subject||task.assignedSubject);
 if(task?.id==='languages-standard')return resolveLanguagesSlotTask(task,day)?.[subject]||null;
 if(reviewId(task?.id))return resolveReviewSlotCandidate(task,day);
 if(candidateId(task?.id))return resolveOrdinaryPracticeSlotCandidate(task,day);
 if(task?.id!=='y8-standard-b'||task.dailyV3!==true||task.planDate!==day||
   task.supplyBlocked===true||task.approvedSlotVersion!==1||
   Number(task.assignedYear)!==9||Number(task.target)!==10||!Array.isArray(task.approvedSlots))return null;
 const science=task.scienceStandardB===true;
 const source=(science?RELEASED_SCIENCE_STANDARD_B:V3_ACADEMIC_WHITELIST.y9).find(e=>e.topicId===task.assignedTopic&&e.subject===task.assignedSubject&&Number(e.year)===9&&(!science||e.releaseId===task.scienceReleaseId));
 const entry=source&&science?{...source,reservationEntries:RELEASED_SCIENCE_STANDARD_B}:source;
 if(!entry||!validateApprovedDailySlots({entry,slots:task.approvedSlots,target:10}))return null;
 const ids=[...new Set(task.approvedSlots.map(q=>q.questionId))];
 const concepts=Object.fromEntries(task.approvedSlots.map(q=>[q.questionId,q.conceptId]));
 if(!Array.isArray(task.approvedQuestionIds)||JSON.stringify(task.approvedQuestionIds)!==JSON.stringify(ids)||
   !task.approvedConceptByQuestion||Object.keys(task.approvedConceptByQuestion).length!==ids.length||
   ids.some(id=>task.approvedConceptByQuestion[id]!==concepts[id]))return null;
 const href='/study/'+entry.subject+'/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+encodeURIComponent(entry.topicId)+'&v3slots=1';
 if(task.href!==href)return null;
 return {entry,slots:task.approvedSlots,target:10,day,taskId:task.id,href,science};
}
export function ordinaryDailySlotEvidence(state,task,day){
 if(mixedDailyTask(task))return mixedDailyEvidence(state,task,day);
 if(reviewId(task?.id))return scoreReviewSlotCandidate(state,day,task.id);
 if(candidateId(task?.id))return scoreOrdinaryPracticeSlotCandidate(state,task,day);
 const resolved=resolveOrdinaryDailySlotTask(task,day);
 if(!resolved)return {attempts:0,correct:0,completed:false,valid:false,independentConcepts:0};
 return scoreApprovedDailySlots({...resolved,journal:state.formalAttemptLog||[]});
}
export function ordinaryDailySlotRoute({state,day,subject,search,questions}={}){
 const params=new URLSearchParams(search);
 const taskOnRoute=state?.daily?.find(t=>t.id===params.get('task')&&t.planDate===day);
 if(mixedDailyTask(taskOnRoute)){
  const resolved=resolveMixedDailyTask(taskOnRoute,day,subject);
  if(!resolved||state.today!==day||params.toString()!==resolved.href.split('?')[1])return {eligible:false,reason:'invalid-daily-subject-route',items:[]};
  return {...approvedDailySlotSession({...resolved,questions,journal:state.formalAttemptLog||[]}),resolved};
 }
 if(params.get('task')==='languages-standard'){
  const p=scopedLanguagesSlotTask(state,day)?.[subject];
  if(!p||params.toString()!==p.href.split('?')[1])return {eligible:false,reason:'invalid-language-slot-route',items:[]};
  return {...approvedDailySlotSession({...p,questions,journal:languagesSlotJournal(state,day)}),resolved:p};
 }
 if(reviewId(params.get('task'))){
  const p=scopedReviewSlotCandidate(state,day,params.get('task'));
  if(!p||p.entry.subject!==subject||params.toString()!==p.href.split('?')[1])return {eligible:false,reason:'invalid-review-slot-route',items:[]};
  return {...approvedDailySlotSession({...p,questions}),resolved:p};
 }
 if(candidateId(params.get('task')))return ordinaryPracticeCandidateSession({state,day,subject,search,questions});
 const task=state?.daily?.find(t=>t.id==='y8-standard-b'&&t.planDate===day);
 const resolved=resolveOrdinaryDailySlotTask(task,day);
 if(!resolved||state.today!==day||resolved.entry.subject!==subject||
   params.toString()!==resolved.href.split('?')[1])return {eligible:false,reason:'invalid-ordinary-daily-slot-route',items:[]};
 return {...approvedDailySlotSession({...resolved,questions,journal:state.formalAttemptLog||[]}),resolved};
}

// Re-read the current saved assignment after an asynchronous journal write.
// Never replace other tasks, other dates or a concurrently changed assignment.
export function reconcileOrdinaryDailySlotState(state,day,taskId='y8-standard-b'){
 const mixedTask=state?.daily?.find(t=>t.id===taskId&&t.planDate===day&&mixedDailyTask(t));
 if(mixedTask){
  if(state.today!==day)return null;
  const proof=mixedDailyEvidence(state,mixedTask,day);
  if(!proof.valid)return null;
  const row=state.dailyLog?.[day],saved=row?.tasks?.find(t=>t.id===taskId);
  if(saved&&(!mixedDailyTask(saved)||JSON.stringify(saved.mixedDailySections)!==JSON.stringify(mixedTask.mixedDailySections)))return null;
  const progress=Math.max(mixedTask.progress,proof.correct),done=mixedTask.done||proof.completed;
  const daily=state.daily.map(t=>t===mixedTask?{...t,progress,done}:t);
  const tasks=row?.tasks?.map(t=>t===saved?{...t,progress,done}:t);
  const dailyLog=tasks&&saved?{...state.dailyLog,[day]:{...row,tasks,done:tasks.filter(t=>t.done===true).length,
   complete:tasks.every(t=>t.done===true)}}:state.dailyLog;
  return {daily,dailyLog};
 }
 if(taskId==='languages-standard')return reconcileLanguagesSlotTask(state,day);
 if(reviewId(taskId))return reconcileReviewSlotCandidate(state,day,taskId);
 if(candidateId(taskId))return reconcileOrdinaryPracticeCandidate(state,day,taskId);
 if(taskId!=='y8-standard-b')return null;
 const task=state?.daily?.find(t=>t.id==='y8-standard-b'&&t.planDate===day);
 const resolved=resolveOrdinaryDailySlotTask(task,day);
 if(!resolved||state.today!==day)return null;
 const proof=ordinaryDailySlotEvidence(state,task,day);
 if(!proof.valid)return null;
 const row=state.dailyLog?.[day],saved=row?.tasks?.find(t=>t.id===task.id);
 if(saved&&(!resolveOrdinaryDailySlotTask(saved,day)||JSON.stringify(saved.approvedSlots)!==JSON.stringify(task.approvedSlots)))return null;
 const updated={...task,progress:proof.correct,done:proof.completed};
 const daily=state.daily.map(t=>t===task?updated:t);
 const tasks=row?.tasks?.map(t=>t===saved?{...t,progress:proof.correct,done:proof.completed}:t);
 const history=tasks&&saved?{...state.dailyLog,[day]:{...row,tasks,done:tasks.filter(t=>t.done===true).length,total:tasks.length,complete:tasks.every(t=>t.done===true)}}:state.dailyLog;
 return {daily,dailyLog:history};
}

export function ordinaryDailySlotSubmissionJournal(state,day,taskId){
 if(state.daily?.some(t=>t.id===taskId&&t.planDate===day&&mixedDailyTask(t)))return state.formalAttemptLog||[];
 if(taskId==='languages-standard')return languagesSlotJournal(state,day);
 if(reviewId(taskId))return scopedReviewSlotCandidate(state,day,taskId)?.journal||[];
 return candidateId(taskId)?ordinaryPracticeCandidateJournal(state,day,taskId):(state.formalAttemptLog||[]);
}

// The dedicated player must not read the original topic JSON for versioned
// Science IDs: load and verify the same signed runtime overlay as Standard B.
export async function loadOrdinaryDailySlotBank({task,day,subject,readTopic,questionsForTopic}={}){
 const resolved=resolveOrdinaryDailySlotTask(task,day,subject);
 if(!resolved||resolved.entry.subject!==subject)throw Error('Invalid approved slot assignment.');
 if(mixedDailyTask(task))return loadMixedDailyQuestions(resolved.slots,subject,resolved.entry.year,readTopic,questionsForTopic);
 if(resolved.science){
   const result=await loadScienceStandardBOverlay({dailyLocked:true,taskId:task.id,assignment:task,subject,year:9,topicId:task.assignedTopic,day,ordinarySlots:true});
   if(result.issue||!result.items.length)throw Error(result.issue||'Science bank unavailable.');
   // The signed release authorises these exact payloads despite their original
   // candidate preview metadata. Only the verified in-memory copies are enabled.
   return result.items.map(q=>({...q,preview:false,formal:true}));
 }
 const data=await readTopic(resolved.entry.topicId);
 const questions=questionsForTopic(data,{includePreview:false});
 if(!Array.isArray(questions))throw Error('Question bank unavailable.');
 return questions;
}


// Preserve other learning evidence and reject conflicting first answers. This
// deliberately does not use the generic best-effort/truncated journal merge.
export function mergeOrdinaryDailySlotJournal(history,archived){
 const base=Array.isArray(history)?history:[];
 if(!Array.isArray(archived))throw Error('Invalid Daily slot archive');
 const ordinary=e=>String(e?.attemptId||'').startsWith('v3-daily-slot:');
 if(archived.some(e=>!ordinary(e)))throw Error('Unexpected Daily slot archive entry');
 const scoped=base.filter(ordinary);
 const verified=combineProtectedFirstAnswers(scoped,archived);
 const existing=new Set(scoped.map(e=>e.attemptId));
 const extras=verified.filter(e=>!existing.has(e.attemptId));
 // Existing journal order is kept on a normal successful save. If some
 // records were missing, insert recovered rows chronologically, preserving
 // the relative order of equal-time existing events.
 return extras.length?appendIndexed(base,extras,true):base;
}
