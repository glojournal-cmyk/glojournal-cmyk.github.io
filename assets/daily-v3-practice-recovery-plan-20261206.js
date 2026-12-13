import {HISTORICAL_FRENCH_RECOVERY_APPROVED,HISTORICAL_QUICK_RULES_EXTRA} from './historical-french-recovery-approved-20261213.js';
import {resolveReviewedRetention} from './v3-reviewed-retention-slot-candidate-20261213.js';
import {resolveMasteryPracticeSlotTask} from './v3-mastery-practice-family-candidate-20261212.js';
// Fixed allocation for the non-pinned V3 practice tasks. Never treat an
// enabled question or a capacity certificate as independent Academic QA.
import {V3_ACADEMIC_WHITELIST} from './daily-v3-approved-content-20261122.js';
import {evaluateV3PracticeRecovery} from './daily-v3-recovery-evidence-candidate.js';
import {allocateApprovedSlots} from './approved-repetition-20261206.js';
export const approvedPracticeRecoveryTopics=Object.freeze([
 ...V3_ACADEMIC_WHITELIST.latin,...V3_ACADEMIC_WHITELIST.french.map(e=>e.topicId==='fr-y8-s01-quick-rules'?{...e,concepts:[...e.concepts,...HISTORICAL_QUICK_RULES_EXTRA]}:e),...V3_ACADEMIC_WHITELIST.y9,...HISTORICAL_FRENCH_RECOVERY_APPROVED
]);
// Versioned Latin source is available only for a verified versioned receipt.
export function practiceRecoveryTopic(task,date){
 if(task?.approvedRetentionSlotVersion!==undefined)return resolveReviewedRetention(task,date)?.entry||null;
 if(task?.approvedMasteryPracticeVersion!==undefined)return resolveMasteryPracticeSlotTask(task,date)?.entry||null;
 return approvedPracticeRecoveryTopics.find(t=>t.topicId===task?.assignedTopic&&t.subject===task?.assignedSubject&&Number(t.year)===Number(task?.assignedYear));
}
// Include nonselectable legacy variants as reservation aliases, not new supply.
export function blockedPracticeFamilies(topic,ids,concepts){
 const families=new Set();
 for(const g of [topic,...(topic.reservationEntries||[])].flatMap(t=>t.concepts||[])){
  if(concepts.has(g.conceptId)||g.ids.some(id=>ids.has(id)))families.add(g.sessionFamily||g.conceptId);
 }
 return families;
}
const fail=reason=>({eligible:false,reason,items:[]});
const baseId=id=>String(id||'').split('@')[0];
const dayOf=at=>{
 if(typeof at!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(at)||!Number.isFinite(Date.parse(at)))return null;
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(at)).map(x=>[x.type,x.value]));
 return [p.year,p.month,p.day].join('-');
};
const independent=e=>e.correct===true&&e.assisted!==true&&e.hintUsed!==true&&e.scaffolded!==true;
const taskPins=t=>[t?.approvedConceptByQuestion,...['latin','french'].map(s=>t?.languageSplit?.[s]?.approvedConceptByQuestion)].flatMap(m=>Object.values(m||{}));
const taskIds=t=>[...(t?.approvedQuestionIds||[]),...['latin','french'].flatMap(s=>t?.languageSplit?.[s]?.approvedQuestionIds||[])];
export function planV3PracticeRecovery({state={},date,today,taskId,reservedItems=[]}={}){
 const proof=evaluateV3PracticeRecovery({state,date,today,taskId,approvedTopics:approvedPracticeRecoveryTopics});
 if(!proof.eligible)return fail(proof.reason);
 const task=state.dailyLog[date].tasks.find(t=>t.id===taskId);
 const topic=practiceRecoveryTopic(task,date);
 if(!topic)return fail('unapproved-topic');
 if(proof.complete)return fail('already-complete');
 const journal=state.formalAttemptLog||[];
 if(journal.some(e=>e?.formal===true&&!e.repair&&e.recoveryFor===date&&e.dailyTaskId===taskId))return fail('existing-recovery-requires-saved-plan');
 const byId=new Map(topic.concepts.flatMap(g=>g.ids.map(id=>[id,g.conceptId])));
 const own=new Set(),blocked=new Set(),firstCorrect=new Set();
 const mode=new URL(task.href,'https://local.invalid').searchParams.get('mode');
 for(const e of journal){
  if(e?.formal!==true||e.repair===true||e.subject!==topic.subject||e.topicId!==topic.topicId||Number(e.year)!==Number(topic.year)||dayOf(e.at)!==e.day)continue;
  const concept=byId.get(baseId(e.questionId));if(!concept)continue;
  if(e.day===date&&!e.recoveryFor&&e.dailyTaskId===taskId){
   own.add(concept);
   if(independent(e))firstCorrect.add(concept);
  }
  if(e.day>=date&&e.day<=today)blocked.add(concept);
 }
 // Preserve all original progress, including credit awarded after a
 // genuine later correct practice attempt. No replay of those concepts.
 if(proof.originalSlotVersion!==1&&firstCorrect.size<proof.originalCorrect)return fail('historical-concept-mismatch');
 const otherTasks=[...(state.daily||[]),...state.dailyLog[date].tasks.filter(t=>t.id!==taskId),
  ...Object.entries(state.dailyLog||{}).filter(([d])=>d!==date&&d>=date&&d<=today).flatMap(([,r])=>Array.isArray(r?.tasks)?r.tasks:[])];
 const reservedIds=new Set([...otherTasks.flatMap(taskIds),...reservedItems.map(q=>q.questionId)]);
 const reservedConcepts=new Set([...otherTasks.flatMap(taskPins),...reservedItems.map(q=>q.conceptId)]);
 // Protect all other issued/unpinned Latin sibling topic families as well as
 // actual attempts in other tasks and recovery plans.
 if(task.approvedMasteryPracticeVersion===1||task.approvedRetentionSlotVersion===1){
  for(const t of otherTasks)if(!t?.approvedQuestionIds?.length){
   const a=topic.reservationEntries?.find(e=>e.topicId===t?.assignedTopic);
   for(const g of a?.concepts||[])reservedConcepts.add(g.conceptId);
  }
  for(const e of journal)if(e?.formal===true&&!e.repair&&e.day>=date&&e.day<=today&&e.dailyTaskId&&
    !(e.dailyTaskId===taskId&&(e.day===date&&!e.recoveryFor||e.recoveryFor===date)))reservedIds.add(baseId(e.questionId));
 }
 const blockedFamilies=blockedPracticeFamilies(topic,reservedIds,reservedConcepts);
 const used=topic.concepts.filter(g=>own.has(g.conceptId)||blocked.has(g.conceptId)||reservedConcepts.has(g.conceptId)||g.ids.some(id=>reservedIds.has(id)));
 const usedConcepts=new Set(used.map(g=>g.conceptId));
 const supply=topic.concepts.filter(g=>!usedConcepts.has(g.conceptId));
 const missing=Number(task.target)-proof.originalCorrect;
 const attemptCount=new Map();
 for(const e of journal){
  if(e?.formal!==true||e.repair===true||e.subject!==topic.subject||e.topicId!==topic.topicId)continue;
  const concept=byId.get(baseId(e.questionId));
  if(concept)attemptCount.set(concept,(attemptCount.get(concept)||0)+1);
 }
 const candidates=topic.concepts.filter(g=>!blockedFamilies.has(g.sessionFamily||g.conceptId)&&!reservedConcepts.has(g.conceptId)&&!g.ids.some(id=>reservedIds.has(id))).map(g=>({
  questionId:g.ids[0],conceptId:g.conceptId,subject:topic.subject,year:Number(topic.year),topicId:topic.topicId,
  attempts:(usedConcepts.has(g.conceptId)?100000:0)+(attemptCount.get(g.conceptId)||0)
 }));
 const slots=allocateApprovedSlots(candidates,missing+5);
 if(!slots)return fail('insufficient-approved-concepts');
 const items=slots.map((g,i)=>({questionId:g.questionId,slotId:g.slotId,repeated:g.repeated||usedConcepts.has(g.conceptId),presentation:g.presentation,conceptId:g.conceptId,subject:g.subject,year:g.year,topicId:g.topicId,purpose:i<missing?'missing-credit':'extra-practice'}));
 return {eligible:true,reason:slots.some(g=>g.repeated)?'approved-repetition':'fixed-practice-allocation',date,today,taskId,subject:topic.subject,year:Number(topic.year),topicId:topic.topicId,mode,
  target:Number(task.target),originalCorrect:proof.originalCorrect,remainingCredit:missing,extraItems:5,items,
  ...(proof.originalSlotVersion===1?{originalSlotVersion:1,originalAssignmentSignature:proof.originalAssignmentSignature}:{}),originalConcepts:[...firstCorrect].sort(),masteryAwarded:false};
}
