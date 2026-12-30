import {extras as requiredExtras,london} from './recovery-policy.js';
import {V3_ACADEMIC_WHITELIST} from './daily-v3-approved-content-20261122.js';
import {pinnedCorrectionRound} from './daily-v3-pinned-practice-20261122.js?corrections=20261226b';
import {usesLanguageVocabulary} from './daily-eligibility-20261230.js';
import {mixedDailyTask} from './daily-subject-scope-20261230.js?runtime=a142202612300001';
// Append-only, monotonic completion reconciliation for dated Daily Records.
// Do not infer answers or XP: this only preserves already SAVED dated credit.
const validDate=d=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(d||""))return false;
  const ms=Date.parse(d+"T12:00:00Z");
  return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===d;
};
const nonneg=v=>Math.max(0,Number(v)||0);
const tasksOf=row=>Array.isArray(row?.tasks)?row.tasks.filter(t=>t&&typeof t.id==="string"&&t.id):[];
const isMaths=t=>t?.id==='maths-daily';
const isDone=t=>isMaths(t)?t.done===true&&t.supplyBlocked!==true:t?.done===true||(Number(t?.target)>0&&nonneg(t?.progress)>=Number(t.target));
const isFallback=t=>t?.recoveryFallback===true;
// Include pinned language/question/option identities, not just task names.
export const v3AssignmentSignature=t=>JSON.stringify([
 t?.id,t?.planDate,t?.target,t?.href,t?.assignedSubject,t?.assignedYear,t?.assignedTopic,
 t?.approvedSlotVersion,t?.approvedReviewSlotVersion,t?.approvedLanguageSlotVersion,
 t?.approvedSlots,t?.approvedQuestionIds,t?.approvedConceptByQuestion,
 t?.approvedCorrectOptionByQuestion,t?.languageSplit,t?.eligibilityVersion,t?.vocabularyBaseline,t?.mixedDailySections
]);
function mergeTask(previous,incoming,date){
 const left=previous||{},right=incoming||{};
 if(left.id&&left.id===right.id&&(mixedDailyTask(left)||mixedDailyTask(right))&&left.planDate===date&&right.planDate===date){
   if(!mixedDailyTask(left))return left.supplyBlocked&&!isDone(left)&&!nonneg(left.progress)&&left.target===right.target?right:left;
   if(!mixedDailyTask(right)||v3AssignmentSignature(left)!==v3AssignmentSignature(right))return left;
 }
 if(left.id&&left.id===right.id&&(usesLanguageVocabulary(left)||usesLanguageVocabulary(right))&&
    left.planDate===date&&right.planDate===date){
   if(usesLanguageVocabulary(left)){
     if(!usesLanguageVocabulary(right)||v3AssignmentSignature(left)!==v3AssignmentSignature(right))return left;
   }else if(!isDone(left)&&left.target===right.target&&right.vocabularyBaseline?.progress>=nonneg(left.progress)&&
      Array.isArray(right.vocabularyBaseline?.concepts)&&right.vocabularyBaseline.concepts.length>=right.vocabularyBaseline.progress){
     return {...right};
   }else return left;
 }
 // Languages has no assignedSubject/Topic on the parent card; the split is
 // its scope. Never carry old marks onto another set of French/Latin slots.
 if(left.id==='languages-standard'&&right.id===left.id&&
    left.dailyV3===true&&right.dailyV3===true&&
    left.planDate===date&&right.planDate===date&&
    v3AssignmentSignature(left)!==v3AssignmentSignature(right)){
   // The original issued split remains the dated assignment, even before
   // its first mark. The competing complete receipt is retained separately
   // as audit data by the row merge, never cross-credited.
   return {...left,done:isDone(left)};
 }
 // A versioned practice assignment is immutable even before its first mark.
 // Never merge progress or pin metadata from a different saved assignment.
 const versioned=t=>['y8-standard-a','year9-light'].includes(t?.id)&&t.approvedSlotVersion===1;
 if(left.id&&right.id&&(versioned(left)||versioned(right))){
   const signature=t=>JSON.stringify([t.id,t.planDate,t.target,t.assignedSubject,t.assignedYear,t.assignedTopic,t.href,t.approvedSlotVersion,t.approvedSlots,t.approvedQuestionIds,t.approvedConceptByQuestion]);
   if(signature(left)!==signature(right))return {...left,done:isDone(left)};
 }
 // Previously exhausted banks used to shrink target=progress, creating a
 // fake completed task. From 3 November, if the CURRENT recomputed task has
 // an intact, larger target and the same explicit assignment, restore that
 // planned threshold without altering correct answers, rewards or old dates.
 if((left.cappedBecauseQuestionBankExhausted||right.cappedBecauseQuestionBankExhausted)&&
    date>='2026-11-03'&&right.id&&right.id===left.id&&
    right.assignedSubject&&right.assignedSubject===left.assignedSubject&&
    right.assignedTopic&&right.assignedTopic===left.assignedTopic&&
    Number(right.assignedYear)===Number(left.assignedYear)&&
    Number(left.target)>0&&Number(right.target)>0&&
    // A separately stored, larger target is direct evidence that the
    // exhausted lower target was shortened by an old version. Merging is
    // independent of old/new row order and never invents a marked answer.
    Number(right.target)!==Number(left.target)){
   const target=Math.max(1,nonneg(left.target),nonneg(right.target));
   const progress=Math.min(target,Math.max(nonneg(left.progress),nonneg(right.progress)));
   return {...left,...right,target,progress,done:progress>=target,
     cappedBecauseQuestionBankExhausted:true};
 }
 // For genuinely historical capped records, do not rewrite achievement or
 // recovery claims without a new same-assignment, higher-target proof.
 if(left.cappedBecauseQuestionBankExhausted||right.cappedBecauseQuestionBankExhausted){
  const cap=right.cappedBecauseQuestionBankExhausted?right:left;
  const progress=Math.max(nonneg(left.progress),nonneg(right.progress),nonneg(cap.progress));
  const target=Math.max(1,progress,nonneg(cap.target)||progress);
  return {...left,...right,...cap,target,progress:Math.min(target,progress),done:progress>=target,cappedBecauseQuestionBankExhausted:true};
 }
 // A dated, already-started assignment is immutable. A later planner may
 // re-use the same task ID for a different topic, 5->20 target or mode.
 // That is a NEW task, not proof that the pupil lost the original answers.
 const started=left?.id&&(nonneg(left.progress)>0||isDone(left));
 const different=right?.id&&(
   (Number(left.target)>0&&Number(right.target)>0&&Number(left.target)!==Number(right.target))||
   ['assignedSubject','assignedTopic','assignedYear','reviewTopic','focusTopic'].some(k=>
     left[k]!=null&&right[k]!=null&&String(left[k])!==String(right[k]))||
   (String(left.href||'').includes('?')&&String(right.href||'').includes('?')&&
     (()=>{try{
       const a=new URL(left.href,'https://scholar.invalid'),b=new URL(right.href,'https://scholar.invalid');
       return ['mode','topic','task','year'].some(k=>
         a.searchParams.has(k)&&b.searchParams.has(k)&&a.searchParams.get(k)!==b.searchParams.get(k));
     }catch{return false}})())
 );
 // V3 non-pinned practice tasks also need assignment isolation before
 // the FIRST answer. A zero-score saved French row and a later Chemistry
 // row with credit must never be combined into French with Chemistry marks.
 // Keep the complete scored assignment as one unit; if both have started,
 // preserve the previously stored assignment as before.
 if(different&&left.dailyV3===true&&right.dailyV3===true&&
    left.planDate===date&&right.planDate===date&&left.assignedSubject&&
    right.assignedSubject&&left.assignedTopic&&right.assignedTopic){
   const original=left;
   return {...original,done:isDone(original)};
 }
 if(started&&different)return {...left,done:isDone(left)};
 // Maths progress is submitted count, not correct count. Never infer a pass from 10 submissions.
 if(isMaths(left)||isMaths(right)){
   const original=left.id?left:right;
   const matching=left.id&&right.id&&left.approvedQuestionIds?.length===10&&
     JSON.stringify(left.approvedQuestionIds)===JSON.stringify(right.approvedQuestionIds)&&
     JSON.stringify(left.approvedCorrectOptionByQuestion)===JSON.stringify(right.approvedCorrectOptionByQuestion);
   const progress=Math.min(10,Math.max(nonneg(original.progress),matching?nonneg(right.progress):0));
   const done=isDone(original)||Boolean(matching&&isDone(right));
   // The independent dated-record vault can merge an older original score
   // with a newly verified Recovery receipt. Preserve the proof as a unit,
   // not merely its 10/10 counter. Otherwise a later reload sees a completed
   // task without its Recovery identity and refuses to reconcile it.
   const receipt=t=>t?.dailyV3===true&&t.planDate===date&&t.done===true&&
     t.recovered===true&&t.v3RecoveryCompleted===true&&Number(t.progress)===10&&
     Number.isInteger(t.v3RecoveryExtraSubmitted)&&t.v3RecoveryExtraSubmitted<=5&&t.v3RecoveryExtraSubmitted>=requiredExtras(date)&&[9,10].includes(t.v3RecoveryMathsCorrect)&&
     Number.isInteger(t.v3RecoveryOriginalCorrect)&&t.v3RecoveryOriginalCorrect>=0&&
     Number.isInteger(t.v3RecoveryCorrect)&&t.v3RecoveryCorrect>=0&&
     t.v3RecoveryOriginalCorrect+t.v3RecoveryCorrect===t.v3RecoveryMathsCorrect;
   const proof=receipt(original)?original:matching&&receipt(right)?right:null;
   if(proof)return {...original,target:10,progress:10,done:true,recovered:true,
     v3RecoveryCompleted:true,v3RecoveryOriginalCorrect:proof.v3RecoveryOriginalCorrect,
     v3RecoveryCorrect:proof.v3RecoveryCorrect,v3RecoveryExtraSubmitted:proof.v3RecoveryExtraSubmitted,
     v3RecoveryMathsCorrect:proof.v3RecoveryMathsCorrect,detail:proof.detail};
   return {...original,target:10,progress,done};
 }
 const target=Math.max(1,nonneg(left.target),nonneg(right.target));
 const progress=Math.min(target,Math.max(nonneg(left.progress),nonneg(right.progress),
   isDone(left)?nonneg(left.target):0,isDone(right)?nonneg(right.target):0));
 const done=isDone(left)||isDone(right)||progress>=target;
 // Preserve the ORIGINAL assigned topic/subject. Replacing it with today's
 // rotating assignment caused eligible Recovery work to look unfinished.
 const hasOld=!!previous?.id,hasNew=!!incoming?.id;
 const original=hasOld&&!isFallback(left)?left:
   hasNew&&!isFallback(right)?right:hasOld?left:right;
 const other=original===left?right:left;
 const merged={...other,...original,target,progress,done};
 if(left.recovered===true||right.recovered===true)merged.recovered=true;
 if(left.correctedFromVocabAnswers===true||right.correctedFromVocabAnswers===true)
   merged.correctedFromVocabAnswers=true;
 // A genuine dated assignment replaces generic "Not opened" placeholders.
 if(hasOld&&hasNew&&(!isFallback(left)||!isFallback(right)))delete merged.recoveryFallback;
 return merged;
}
// The existing preRestoreTasks archive is audit-only: it never supplies
// credit, XP or a Recovery assignment. Retain the exact losing scoped task
// when two dated V3 assignments conflict, even if both have zero correct
// (a zero score can still represent a completed incorrect first round).
function retainV3ScopeConflicts(previous,incoming,row,date){
 const archive=[];
 const add=t=>{
   if(!t?.id)return;
   if(archive.some(old=>JSON.stringify(old)===JSON.stringify(t)))return;
   archive.push(t);
 };
 for(const source of [previous,incoming])
   for(const t of Array.isArray(source?.preRestoreTasks)?source.preRestoreTasks:[])add(t);
 const old=tasksOf(previous),next=tasksOf(incoming);
 for(const left of old){
   const right=next.find(t=>t.id===left.id),winner=row.tasks.find(t=>t.id===left.id);
   if(!right||!winner||left.dailyV3!==true||right.dailyV3!==true||
      left.planDate!==date||right.planDate!==date||
      v3AssignmentSignature(left)===v3AssignmentSignature(right))continue;
   for(const t of [left,right]){
     if(v3AssignmentSignature(t)===v3AssignmentSignature(winner))continue;
     // Do not repeat a previously archived scope receipt on every store
     // subscription. A higher amount of work in that scope is retained.
     if(!archive.some(a=>v3AssignmentSignature(a)===v3AssignmentSignature(t)&&
       nonneg(a.progress)>=nonneg(t.progress)&&(!isDone(t)||isDone(a))))add(t);
   }
 }
 return archive.length?{...row,preRestoreTasks:archive}:row;
}
export function mergeDailyRecordRow(previous,incoming,date){
 const oldTasks=tasksOf(previous),newTasks=tasksOf(incoming);
 if(!oldTasks.length&&!newTasks.length)return previous||incoming||null;
 // An explicitly prepared V3 replacement must never be combined with a
 // subsequently restored original plan, even if their task IDs overlap.
 const replacement=row=>row?.recoveryFallback===true&&typeof row.replacementCreatedAt==='string';
 const oldReplacement=replacement(previous),newReplacement=replacement(incoming);
 if(oldTasks.length&&newTasks.length&&(oldReplacement||newReplacement)){
   if(oldReplacement!==newReplacement)return oldReplacement?incoming:previous;
   const signature=row=>JSON.stringify([row.replacementCreatedAt,row.tasks.map(t=>[t.id,t.target,t.assignedSubject,t.assignedYear,t.assignedTopic,t.href,t.approvedQuestionIds,t.approvedConceptByQuestion,t.approvedSlots,t.languageSplit])]);
   if(signature(previous)!==signature(incoming))return previous;
 }

 // A fully verified, originally TEN-of-TEN day is an immutable historic
 // assignment. Regenerating the new planner must not append renamed or extra
 // task IDs and silently downgrade 10/10 into 10/11 or 10/12.
 // Require all ten actual dated task receipts, not just a summary flag.
 const fullTen=(row,tasks)=>tasks.length===10&&
   row?.complete===true&&nonneg(row.done)===10&&
   nonneg(row.total)===10&&tasks.every(isDone);
 // A date-keyed original core Daily completion award proves all 10 original
 // slots finished, even when a later planner has replaced task details.
 const fullReceipt=(row,tasks)=>tasks.length===10&&
   row?.verifiedOriginalCompletionReceipt===true&&
   row?.complete===true&&nonneg(row.done)===10&&nonneg(row.total)===10;
 if(fullReceipt(previous,oldTasks)&&
    newTasks.some(t=>!oldTasks.some(old=>old.id===t.id)))return previous;
 if(fullReceipt(incoming,newTasks)&&
    oldTasks.some(t=>!newTasks.some(old=>old.id===t.id)))return incoming;
 if(fullTen(previous,oldTasks)){
   const incomingIds=new Set(newTasks.map(t=>t.id));
   if(newTasks.some(t=>!oldTasks.some(old=>old.id===t.id))||
      (newTasks.length>0&&newTasks.length<oldTasks.length))
     return previous;
 }
 // Conversely, a verified newer 10/10 record must not be expanded by older
 // stale placeholders. Merge matching task progress but keep its original IDs.
 if(fullTen(incoming,newTasks)&&
    oldTasks.some(t=>!newTasks.some(next=>next.id===t.id)))
   return incoming;
 // Preserve the ten ORIGINAL task IDs as soon as any work has been
 // recorded for that day. Regeneration must not add a new task and turn 10/10
 // into 10/11, or replace an answered 5/5 with an unattempted 0/20.
 // Actual Recovery answers are merged by matching task ID below.
 const startedTen=[10,11].includes(oldTasks.length)&&oldTasks.some(t=>nonneg(t.progress)>0||isDone(t));
 const assignmentIdsChanged=newTasks.length>0&&(
   newTasks.length!==oldTasks.length||
   newTasks.some(t=>!oldTasks.some(old=>old.id===t.id))
 );
 if(startedTen&&assignmentIdsChanged){
   const tasks=oldTasks.map(old=>{
     const matching=newTasks.find(t=>t.id===old.id);
     return matching?mergeTask(old,matching,date):old;
   });
   const done=tasks.filter(isDone).length;
   return retainV3ScopeConflicts(previous,incoming,{...previous,date:date||previous?.date,tasks,done,total:tasks.length,
     complete:done===tasks.length},date);
 }
 const base=!oldTasks.length?incoming:!newTasks.length?previous:previous;
 const merged=[];
 const used=new Set();
 for(const old of oldTasks){
   const next=newTasks.find(t=>t.id===old.id);
   merged.push(next?mergeTask(old,next,date):mergeTask(old,{},date));
   used.add(old.id);
 }
 for(const next of newTasks)if(!used.has(next.id)){
   // Only add genuinely new IDs; never throw away a completed old item.
   merged.push(mergeTask({},next,date));used.add(next.id);
 }
 const total=merged.length,verifiedReceipt=total===10&&
   (fullReceipt(previous,oldTasks)||fullReceipt(incoming,newTasks));
 const done=verifiedReceipt?10:merged.filter(isDone).length;
 const originalFallback=previous?.recoveryFallback===true;
 const newFallback=incoming?.recoveryFallback===true;
 const preferOriginal=previous&&(!originalFallback||newFallback);
 const row={...(preferOriginal?incoming:previous),...(preferOriginal?previous:incoming),
   date:date||previous?.date||incoming?.date,tasks:merged,done,total,
   complete:total>0&&done===total,
   ...(verifiedReceipt?{verifiedOriginalCompletionReceipt:true}:{})};
 // During hydration the initial shell can reach the ledger before the official plan.
 const retired=new Set(['study-session','year8-long-review','tend-garden','play-game']);
 const live=merged.filter(t=>!retired.has(t.id));
 const placeholders=merged.filter(t=>retired.has(t.id));
 if(live.length===11 && live.every(t=>t.dailyV3===true) &&
    live.some(t=>t.id==='languages-standard') && live.some(t=>t.id==='maths-daily') &&
    placeholders.length && placeholders.every(t=>!t.done && !nonneg(t.progress))){
   // These empty slots can be regenerated on every Home mount. Only an
   // existing archive belongs to the dated record; keep it through the merge.
   row.tasks=live;row.total=live.length;row.done=live.filter(isDone).length;
   row.complete=row.done===row.total;
 }
 if(previous&&incoming&&(!originalFallback||!newFallback))delete row.recoveryFallback;
 return retainV3ScopeConflicts(previous,incoming,row,date);
}
export function mergeDailyHistory(existing,incoming,state){
 const a=existing&&typeof existing==="object"&&!Array.isArray(existing)?existing:{};
 const b=incoming&&typeof incoming==="object"&&!Array.isArray(incoming)?incoming:{};
 let output=a;
 for(const [date,row] of Object.entries(b)){
   if(!validDate(date)||!tasksOf(row).length)continue;
   const prev=a[date];
   const merged=mergeDailyRecordRow(prev,row,date);
   if(JSON.stringify(prev)!==JSON.stringify(merged)){
     if(output===a)output={...a};
     output[date]=merged;
   }
 }
 return state?reconcileOriginalCurriculumHistory(state,output):output;
}

// Historical Languages split: schema-2 first-answer receipts identify the
// actually presented five questions per language by their numeric slot.
// Reconcile only a fully evidenced original sitting, with every question
// independently approved and named in the existing assignment archive.
// A newer versioned allocation is not evidence of an earlier sitting.
function originalLegacyLanguageSitting(task,row,marks,date){
 if(task?.id!=='languages-standard'||task.dailyV3!==true||task.planDate!==date||
    task.target!==10||task.recovered||isDone(task)||nonneg(task.progress)!==0||
    marks.length!==10||new Set(marks.map(a=>a.attemptId)).size!==10||
    marks.some(a=>a.schema!==2||a.mode!=='standard'||Number(a.year)!==8||
      a.slotId!==undefined||!['latin','french'].includes(a.subject)))return null;
 const archived=(row.preRestoreTasks||[]).filter(t=>t.id===task.id&&t.dailyV3===true&&t.planDate===date&&t.target===10&&!t.recovered);
 const subjects=['latin','french'],parts={},evidence={};
 const topics=Object.fromEntries(subjects.map(subject=>[subject,[...new Set(marks.filter(a=>a.subject===subject).map(a=>a.topicId))]]));
 if(subjects.some(subject=>topics[subject].length!==1)||!subjects.every(subject=>task.languageSplit?.[subject]?.topicId!==topics[subject][0]))return null;
 const candidates=archived.filter(t=>subjects.every(subject=>t.languageSplit?.[subject]?.topicId===topics[subject][0]));
 if(!candidates.length)return null;
 const base=candidates.reduce((a,b)=>nonneg(b.progress)>nonneg(a.progress)?b:a);
 for(const subject of subjects){
   const topicId=topics[subject][0],rows=marks.filter(a=>a.subject===subject).sort((a,b)=>a.slot-b.slot);
   const entry=V3_ACADEMIC_WHITELIST[subject].find(t=>t.topicId===topicId&&t.year===8&&t.academicQA==='approved'&&t.taughtVerified===true);
   if(!entry||rows.length!==5||rows.some((a,i)=>a.slot!==i)||new Set(rows.map(a=>a.questionId)).size!==5)return null;
   const approvedQuestionIds=rows.map(a=>a.questionId),approvedConceptByQuestion={};
   for(const id of approvedQuestionIds){
     const groups=entry.concepts.filter(g=>g.ids.includes(id));
     if(groups.length!==1||!archived.some(t=>{const p=t.languageSplit?.[subject];return p?.topicId===topicId&&p.approvedQuestionIds?.includes(id)&&p.approvedConceptByQuestion?.[id]===groups[0].conceptId}))return null;
     approvedConceptByQuestion[id]=groups[0].conceptId;
   }
   if(new Set(Object.values(approvedConceptByQuestion)).size!==5)return null;
   const proof=pinnedCorrectionRound(rows,approvedConceptByQuestion,date,task.id);
   parts[subject]={subject,year:8,topicId,target:5,approvedQuestionIds,approvedConceptByQuestion};
   evidence[subject]={attempts:5,correct:proof.credited.size,completed:proof.credited.size===5};
 }
 const progress=evidence.latin.correct+evidence.french.correct;
 if(progress>=10||progress===0||candidates.some(t=>isDone(t)||nonneg(t.progress)>progress))return null;
 const {approvedLanguageSlotVersion,...original}=base;
 return {...original,languageSplit:parts,progress,done:false,
   languageEvidence:{...evidence,progress,completed:false},
   href:'/study/languages/standard/?latin='+encodeURIComponent(parts.latin.topicId)+'&french='+encodeURIComponent(parts.french.topicId)};
}

// Original-day Foundation records use dailyCurriculumEvidenceByDay rather than
// Recovery's recoveryFor marker. Rebuild only from saved, task-scoped answers.
export function reconcileOriginalCurriculumHistory(state,history){
 const existing=history&&typeof history==="object"?history:{};
 let out=existing;
 const ledger=state?.dailyCurriculumEvidenceByDay||{};
 const attemptLog=Array.isArray(state?.formalAttemptLog)?state.formalAttemptLog:[];
 const ids=new Set(["y8-practise","y8-mastery","year8-long-review"]);
 // Index only the affected V3 original task types. Do not rescan each
 // dated record or load the entire Daily planner during storage hydration.
 const byTask=new Map();
 for(const a of attemptLog){
   if(!['y8-standard-b','year9-light','languages-standard'].includes(a?.dailyTaskId)||a.formal!==true||a.repair||a.recoveryFor||!a.attemptId||!a.questionId||typeof a.correct!=='boolean'||!Number.isFinite(Date.parse(a.at)))continue;
   if(london(Date.parse(a.at))!==a.day)continue;
   const k=a.day+'|'+a.dailyTaskId,rows=byTask.get(k)||[];rows.push(a);byTask.set(k,rows);
 }
 const matching=(a,t)=>a.subject===t.assignedSubject&&Number(a.year)===Number(t.assignedYear)&&a.topicId===t.assignedTopic;
 const savedLight=t=>t?.id==='year9-light'&&t.dailyV3===true&&Number(t.assignedYear)===9&&Number(t.target)===15&&
   t.approvedSlotVersion===undefined&&!t.recovered&&!isDone(t)&&typeof t.assignedTopic==='string'&&typeof t.assignedSubject==='string'&&nonneg(t.progress)>0;
 for(const [date,row] of Object.entries(existing)){
   if(!validDate(date)||!tasksOf(row).length)continue;
   let changed=false,scopeRepaired=false;
   const tasks=row.tasks.map(task=>{
     const marks=byTask.get(date+'|'+task.id)||[];
     if(task.id==='languages-standard'&&validDate(state.today)&&date<state.today){
       const original=originalLegacyLanguageSitting(task,row,marks,date);
       if(original){changed=true;scopeRepaired=true;return original;}
     }
     // A historical zero-score placeholder cannot supersede the sole
     // demonstrably started original Year 9 Light sitting. Both snapshots
     // remain intact in the existing audit archive; no credit is invented.
     if(task.id==='year9-light'&&task.dailyV3===true&&task.planDate===date&&
        !task.recovered&&!isDone(task)&&nonneg(task.progress)===0&&marks.length>=1&&!marks.some(a=>matching(a,task))){
       const candidates=(row.preRestoreTasks||[]).filter(t=>savedLight(t)&&t.planDate===date&&marks.every(a=>matching(a,t)&&a.mode==='standard'));
       const unique=[...new Map(candidates.map(t=>[v3AssignmentSignature(t),t])).values()];
       if(unique.length===1){
         const original=unique[0],first=new Map(),attempts=new Set();
         for(const a of marks){
           if(attempts.has(a.attemptId))continue;attempts.add(a.attemptId);
           const id=String(a.questionId).split('@')[0];
           if(!first.has(id))first.set(id,a.correct===true&&!a.assisted&&!a.hintUsed&&!a.scaffolded);
         }
         const correct=[...first.values()].filter(Boolean).length;
         if(attempts.size===marks.length&&correct===Number(original.progress)&&correct<=Number(original.target)){
           changed=true;scopeRepaired=true;return original;
         }
       }
     }
     // Reconstruct only exact legacy Standard B pins, never a different
     // subject/topic or a versioned assignment's slot credit.
     if(task.id==='y8-standard-b'&&task.dailyV3===true&&task.planDate===date&&Number(task.assignedYear)===9&&
        task.approvedSlotVersion===undefined&&!task.supplyBlocked&&!task.recovered&&!isDone(task)){
       const pins=task.approvedQuestionIds,concepts=task.approvedConceptByQuestion||{};
       if(Array.isArray(pins)&&pins.length===10&&new Set(pins).size===10&&Object.keys(concepts).length===10&&
          pins.every(id=>typeof concepts[id]==='string'&&concepts[id])&&new Set(pins.map(id=>concepts[id])).size===10){
         const proof=pinnedCorrectionRound(marks.filter(a=>matching(a,task)&&a.mode==='standard'),concepts,date,task.id);
         if(proof.credited.size>nonneg(task.progress)){
           changed=true;return {...task,progress:proof.credited.size,done:proof.credited.size===10};
         }
       }
     }
     if(!ids.has(task.id)||isDone(task))return task;
     let topic=task.assignedTopic||task.reviewTopic||null;
     let subject=task.assignedSubject||task.reviewSubject||null;
     const href=String(task.href||"");
     const route=href.match(/^\/study\/(french|latin|biology|chemistry|physics)\/practise(?:\?|\/|$)/);
     if(!subject)subject=route?.[1]||null;
     if(!topic){
       const query=href.split("?")[1]||"";
       const param=query.split("&").find(x=>x.startsWith("topic="));
       if(param){try{topic=decodeURIComponent(param.slice(6))}catch{}}
     }
     const byTopic=ledger?.[date]?.[task.id]||{};
     if(!topic){
       // No original assignment? Use only a single explicitly tagged
       // curriculum topic from the saved day's own task evidence.
       const keys=Object.keys(byTopic);
       if(keys.length===1)topic=keys[0];
     }
     let count=0;
     if(topic){
       const bucket=byTopic[topic]||{};
       const foundation=Object.entries(bucket.foundation||{}).filter(([,v])=>v===true).length;
       const mastery=Object.entries(bucket.mastery||{}).filter(([,v])=>v===true).length;
       count=task.id==="y8-practise"?foundation:Math.min(10,foundation)+mastery;
     }
     // A separate original-day formal attempt history also proves genuine
     // work, including on devices that failed to retain the phase ledger.
     const attempts=attemptLog.filter(a=>a?.day===date&&!a.recoveryFor&&
       a.dailyTaskId===task.id&&a.formal!==false&&!a.repair&&a.questionId&&
       (!subject||a.subject===subject)&&(!topic||a.topicId===topic));
     const distinct=new Set(attempts.map(a=>a.attemptId||(
       a.at?String(a.questionId)+"@"+String(a.at):String(a.questionId)))).size;
     count=Math.max(count,distinct);
     const target=Math.max(1,nonneg(task.target));
     const progress=Math.min(target,Math.max(nonneg(task.progress),count));
     if(progress<=nonneg(task.progress))return task;
     changed=true;
     return {...task,progress,done:progress>=target,
       correctedFromCurriculumEvidence:true};
   });
   if(!changed)continue;
   const done=tasks.filter(isDone).length;
   const repaired=scopeRepaired?retainV3ScopeConflicts(row,{date,tasks},{...row,date,tasks,done,total:tasks.length,complete:done===tasks.length},date):
     mergeDailyRecordRow(row,{date,tasks},date);
   if(out===existing)out={...existing};
   out[date]=repaired;
 }
 return out;
}
