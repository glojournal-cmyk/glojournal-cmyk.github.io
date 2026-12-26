import {availablePracticeFamilies,academicPlanInput,preservesDailyCapacity,reservedFamilies} from './recovery-cross-plan-reservations-20261206.js?runtime=3d252bedc0210001';
import {extras as requiredExtras} from './recovery-policy.js';
// Fixed allocation for the non-pinned V3 practice tasks. Never treat an
// enabled question or a capacity certificate as independent Academic QA.
import {evaluateV3PracticeRecovery} from './daily-v3-recovery-evidence-candidate.js?runtime=3d252bedc0210001';
import {allocateApprovedSlots} from './approved-repetition-20261206.js?runtime=3d252bedc0210001';
import {approvedPracticeRecoveryTopics,recoveryScope} from './academic-registry.js?runtime=3d252bedc0210001';
export {approvedPracticeRecoveryTopics};
const fail=reason=>({eligible:false,reason,items:[]});
const baseId=id=>String(id||'').split('@')[0];
const dayOf=at=>{
 if(typeof at!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(at)||!Number.isFinite(Date.parse(at)))return null;
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(at)).map(x=>[x.type,x.value]));
 return [p.year,p.month,p.day].join('-');
};
const independent=e=>e.correct===true&&e.assisted!==true&&e.hintUsed!==true&&e.scaffolded!==true;
export function planV3PracticeRecovery(input={}){
 let prepared;
 try{prepared=academicPlanInput(input,'practice')}catch{return fail('practice-plan-reservation-unavailable')}
 const {state={},date,today,taskId,reservedItems=[],dailyDrafts=[]}=prepared;
 const original=state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
 const {topics,recognitionHeld}=recoveryScope(date,today,original);
 if(recognitionHeld)return {...fail('recognition-not-mastery'),recognitionHeld};
 const proof=evaluateV3PracticeRecovery({state,date,today,taskId,approvedTopics:topics});
 if(!proof.eligible)return fail(proof.reason);
 const task=state.dailyLog[date].tasks.find(t=>t.id===taskId);
 const topic=topics.find(t=>t.topicId===task.assignedTopic&&t.subject===task.assignedSubject&&Number(t.year)===Number(task.assignedYear));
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
 if(proof.originalSlotVersion!==1&&proof.originalDailyEvidence!==true&&firstCorrect.size<proof.originalCorrect)return fail('historical-concept-mismatch');
 const otherTasks=[...(state.daily||[]),...state.dailyLog[date].tasks.filter(t=>t.id!==taskId),
  ...Object.entries(state.dailyLog||{}).filter(([d])=>d!==date&&d>=date&&d<=today).flatMap(([,r])=>Array.isArray(r?.tasks)?r.tasks:[])];
 // Parent-authorised outage recovery: reuse historical Daily pins as
 // separate Recovery presentations, but retain active Daily and Recovery locks.
 const reuseHistorical=['y8-standard-a','weakness-review','due-review'].includes(taskId)&&
 ['phys-y8-energy-stores-transfers','bio-y8-balanced-diet','la-y8-stage-1-vocabulary'].includes(topic.topicId);
 const {reservedIds,reservedConcepts}=reservedFamilies(reuseHistorical?(state.daily||[]):otherTasks,reservedItems);
 const used=topic.concepts.filter(g=>own.has(g.conceptId)||blocked.has(g.conceptId)||reservedConcepts.has(g.conceptId)||g.ids.some(id=>reservedIds.has(id)));
 const usedConcepts=new Set(used.map(g=>g.conceptId));
 const missing=Number(task.target)-proof.originalCorrect;
 const attemptCount=new Map();
 for(const e of journal){
  if(e?.formal!==true||e.repair===true||e.subject!==topic.subject||e.topicId!==topic.topicId)continue;
  const concept=byId.get(baseId(e.questionId));
  if(concept)attemptCount.set(concept,(attemptCount.get(concept)||0)+1);
 }
 const candidates=availablePracticeFamilies(topic,reservedIds,reservedConcepts,usedConcepts,g=>attemptCount.get(g.conceptId));
 const supply=topic.recognitionOnly?candidates.filter(q=>!usedConcepts.has(q.conceptId)):candidates;
 const required=missing+requiredExtras(date);
 if(topic.recognitionOnly&&supply.length<required)
  return {...fail('insufficient-approved-concepts'),available:supply.length,required,remainingCredit:missing,
    excluded:topic.concepts.filter(g=>usedConcepts.has(g.conceptId)).map(g=>g.ids[0])};
 // Keep the full Daily capacity guard, but try smaller Recovery pools when
 // the initial distinct-first allocation would consume today's capacity.
 let slots=allocateApprovedSlots(supply,required,{distinct:topic.recognitionOnly});
 const available=candidates.filter(q=>!usedConcepts.has(q.conceptId));
 if(slots&&!topic.recognitionOnly&&!preservesDailyCapacity({state,today,topic,available,items:slots,dailyDrafts,reservedItems})){
  const ranked=[...supply].sort((a,b)=>Number(!usedConcepts.has(a.conceptId))-Number(!usedConcepts.has(b.conceptId))||a.attempts-b.attempts||a.questionId.localeCompare(b.questionId));
  for(let n=Math.min(ranked.length,required);n>=1;n--){
   const trial=allocateApprovedSlots(ranked.slice(0,n),required);
   if(trial&&preservesDailyCapacity({state,today,topic,available,items:trial,dailyDrafts,reservedItems})){slots=trial;break;}
  }
 }
 if(!slots)return fail('insufficient-approved-concepts');
 const items=slots.map((g,i)=>({questionId:g.questionId,slotId:g.slotId,repeated:g.repeated||usedConcepts.has(g.conceptId),presentation:g.presentation,conceptId:g.conceptId,subject:g.subject,year:g.year,topicId:g.topicId,purpose:i<missing?'missing-credit':'extra-practice'}));
 if(!preservesDailyCapacity({state,today,topic,available,items,dailyDrafts,reservedItems}))return fail('daily-assignment-capacity-held');
 return {eligible:true,reason:slots.some(g=>g.repeated)?'approved-repetition':'fixed-practice-allocation',date,today,taskId,subject:topic.subject,year:Number(topic.year),topicId:topic.topicId,mode,
  target:Number(task.target),originalCorrect:proof.originalCorrect,remainingCredit:missing,extraItems:requiredExtras(date),items,
  ...(proof.originalSlotVersion===1?{originalSlotVersion:1,originalAssignmentSignature:proof.originalAssignmentSignature}:{}),originalConcepts:[...firstCorrect].sort(),masteryAwarded:false};
}
