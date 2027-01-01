import {issuedRecoveryEntry} from './daily-subject-scope-20261230.js?runtime=a168202701010001';
import {automaticListeningHold,first as firstRotation} from './selection.js';
const rotatedBiology=new Set(["bio-school-20260927-001", "bio-school-20260927-002", "bio-school-20260927-003", "bio-school-20260927-004", "bio-school-20260927-008-sb-4925f3a61cbb", "bio-school-20260927-010-sb-925c52420030", "bio-school-20260927-011-sb-6b77a8956621", "bio-school-20260927-015", "bio-school-20260927-016", "bio-school-20260927-017", "bio-school-20260927-018", "bio-school-20260927-020", "bio-school-20260927-021", "bio-school-20260927-022-sb-bf2b92a6dc77", "bio-school-20260927-023", "bio-school-20260927-028-sb-a938fec668ec", "bio-school-20260927-029", "bio-school-20260927-030", "bio-school-20260927-031-sb-bcc0ba707f5b", "bio-school-20260927-032-sb-7c0af1bcb107", "bio-school-20260927-034", "bio-school-20260927-038", "bio-school-20260927-041", "bio-school-20260927-042", "bio-y9-b2-many-sperm-cell-mitochondria-3c12ca2095-typed-sb-15866aff97ee"]);
import {pinnedCorrectionRound} from './daily-v3-pinned-practice-20261122.js?corrections=20261226b';
import {academicPlanInput} from './recovery-cross-plan-reservations-20261206.js?runtime=a168202701010001';
import {extras as requiredExtras,inWindow} from './recovery-policy.js';
import {mixedDailyTask,mixedDailyEvidence,mixedRecoveryScope,subjectDailyEntry} from './daily-subject-scope-20261230.js?runtime=a168202701010001';
// Read-only V3 Recovery allocation. No writes, no route enablement or credit.
// Use the production academic whitelist, never a bank's self-declared status.
import {V3_ACADEMIC_WHITELIST} from './academic-registry.js?runtime=a168202701010001';
import {RELEASED_SCIENCE_STANDARD_B} from './science-standard-b-release-20261206.js';
import {evaluateV3PinnedRecovery} from './daily-v3-recovery-evidence-candidate.js?runtime=a168202701010001';
import {allocateApprovedSlots} from './approved-repetition-20261206.js?runtime=a168202701010001';
const MANIFEST={languageGrammar:{latin:V3_ACADEMIC_WHITELIST.latin,french:V3_ACADEMIC_WHITELIST.french},
 year9Standard:[...V3_ACADEMIC_WHITELIST.y9,...RELEASED_SCIENCE_STANDARD_B],year9Due:V3_ACADEMIC_WHITELIST.y9};
const baseId=id=>String(id||'').split('@')[0];
const stop=reason=>({eligible:false,reason,items:[]});
const idsOf=t=>[...(t?.approvedQuestionIds||[]),...['latin','french'].flatMap(s=>t?.languageSplit?.[s]?.approvedQuestionIds||[])];
const pinsOf=t=>[t?.approvedConceptByQuestion,...['latin','french'].map(s=>t?.languageSplit?.[s]?.approvedConceptByQuestion)].flatMap(m=>Object.values(m||{}));
export const V3_RECOVERY_EXTRA_ITEMS=requiredExtras();
// First submission on the original day remains untouched. A fresh concept
// may replace a missing credit in the *separate* recovery allocation.
// The five extra items are separate practice, not extra Daily credit.
export function planPinnedV3Recovery(input={}){
 const task=input.state?.dailyLog?.[input.date]?.tasks?.find(t=>t.id===input.taskId);
 if(mixedDailyTask(task))return planMixedRecovery(input,task);
 let prepared;
 try{prepared=academicPlanInput(input,'pinned')}catch{return stop('plan-reservation-unavailable')}
 const {state={},date,today,taskId,dailyDrafts=[]}=prepared;
 const proof=evaluateV3PinnedRecovery({state,date,today,taskId,manifest:MANIFEST});
 if(!proof.eligible)return stop(proof.reason);
 if(proof.recoveryCorrect!==0)return stop('existing-recovery-requires-saved-plan');
 if(proof.originalCorrect>=10)return stop('already-complete');
 const row=state.dailyLog[date],legacyTask=row.tasks.find(t=>t.id===taskId);
 const parts=taskId==='languages-standard'?['latin','french'].map(subject=>({
   subject,year:8,topicId:legacyTask.languageSplit[subject].topicId,target:5,
   ids:legacyTask.languageSplit[subject].approvedQuestionIds,concepts:legacyTask.languageSplit[subject].approvedConceptByQuestion,
   entries:MANIFEST.languageGrammar[subject]
 })): [{subject:legacyTask.assignedSubject,year:9,topicId:legacyTask.assignedTopic,target:10,
   ids:legacyTask.approvedQuestionIds,concepts:legacyTask.approvedConceptByQuestion,entries:MANIFEST.year9Standard}];
 const journal=Array.isArray(state.formalAttemptLog)?state.formalAttemptLog:[];
 if(journal.some(e=>e?.dailyTaskId===taskId&&e.recoveryFor===date&&e.formal===true&&e.repair!==true))
  return stop('existing-recovery-requires-saved-plan');
 // Reserve every current-day assignment and the other missed-day cards,
 // including unattempted pins. Do not steal another task's approved supply.
 const others=[...(state.daily||[]),...row.tasks.filter(t=>t.id!==taskId),
  ...Object.entries(state.dailyLog||{}).filter(([d])=>d!==date&&d>=date&&d<=today)
    .flatMap(([,r])=>Array.isArray(r?.tasks)?r.tasks:[])];
 const reservedIds=new Set(others.flatMap(idsOf));
 const reservedConcepts=new Set(others.flatMap(pinsOf));
 const attempted=new Set(journal.filter(e=>e?.formal===true&&e.repair!==true&&e.questionId).map(e=>baseId(e.questionId)));
 for(const [id,count] of Object.entries(state.seenCorrect||{}))if(Number(count)>0)attempted.add(baseId(id));
 const pools=[],items=[],used=new Set();
 for(const part of parts){
  const entry=part.entries.find(e=>e.subject===part.subject&&Number(e.year)===part.year&&e.topicId===part.topicId&&
    (legacyTask.scienceStandardB===true?e.releaseId===legacyTask.scienceReleaseId:!e.releaseId||part.ids.every(id=>e.concepts.some(g=>g.ids.includes(id)))));
  if(!entry)return stop('unapproved-recovery-topic');
  const scoped=[];
  for(const e of journal){
   const id=baseId(e?.questionId);
   if(e?.day!==date||e.recoveryFor||e.dailyTaskId!==taskId||e.subject!==part.subject||
      Number(e.year)!==part.year||e.topicId!==part.topicId||e.formal!==true||e.repair===true||
      typeof e.correct!=='boolean'||!part.ids.includes(id))continue;
   scoped.push(e);
  }
  const round=pinnedCorrectionRound(scoped,part.concepts,date,taskId),first=round.first;
  const correct=legacyTask.approvedLanguageSlotVersion===1?proof.originalBySubject[part.subject]:(legacyTask.approvedSlotVersion===1||legacyTask.approvedReviewSlotVersion===1)?proof.originalCorrect:round.credited.size;
  const needed=part.target-correct;
  // Prefer untouched original pins, then new approved concepts in the same topic.
  const priority=new Map(part.ids.map((id,i)=>[id,i]));
  const pool=entry.concepts.map(group=>{
   const id=group.ids.find(x=>priority.has(x))||group.ids[0];
   const reserved=first.has(group.conceptId)||reservedConcepts.has(group.conceptId)||group.ids.some(x=>attempted.has(x)||reservedIds.has(x));
   return {questionId:id,conceptId:group.conceptId,subject:part.subject,year:part.year,topicId:part.topicId,attempts:reserved?100000:priority.get(id)??0};
  });
  if(!pool.length)return stop('insufficient-approved-credit-supply');
  pools.push({part,correct,needed,pool,entry});
 }
 if(pools.reduce((sum,p)=>sum+p.correct,0)!==proof.originalCorrect)return stop('historical-evidence-mismatch');
 const chosen=[];
 const take=(p,purpose)=>{
  const slots=allocateApprovedSlots(p.pool.map(q=>({...q,attempts:(q.attempts||0)+chosen.filter(id=>id===q.questionId).length*1000})),1);
  if(!slots)return false;
  const q=slots[0];
  const seen=chosen.filter(id=>id===q.questionId).length+1;
  chosen.push(q.questionId);
  items.push({questionId:q.questionId,conceptId:q.conceptId,subject:q.subject,year:q.year,topicId:q.topicId,purpose,repeated:seen>1,presentation:seen,slotId:seen===1?q.questionId:q.questionId+'#'+seen});
  return true;
 };
 for(const p of pools)for(let i=0;i<p.needed;i++)if(!take(p,'missing-credit'))return stop('insufficient-approved-credit-supply');
 for(let i=0;i<requiredExtras(date);i++){
  const choices=pools.map((_,j)=>pools[(i+j)%pools.length]).filter(p=>p.pool.length);
  if(!choices.some(p=>take(p,'extra-practice')))return stop('insufficient-approved-concepts');
 }
 return {eligible:true,reason:'allocation-only',date,today,taskId,originalCorrect:proof.originalCorrect,
   remainingCredit:10-proof.originalCorrect,extraItems:requiredExtras(date),
   parts:pools.map(p=>({subject:p.part.subject,topicId:p.part.topicId,target:p.part.target,originalCorrect:p.correct,remainingCredit:p.needed})),
   items};
}

function planMixedRecovery({state,date,today,taskId},task){
 if(!inWindow(today,date)||task.done||task.supplyBlocked||task.planDate!==date)return stop('unavailable-assignment');
 const proof=mixedDailyEvidence(state,task,date);
 if(!proof.valid||proof.correct!==task.progress)return stop('historical-evidence-mismatch');
 if((state.formalAttemptLog||[]).some(e=>e?.dailyTaskId===taskId&&e.recoveryFor===date&&e.formal===true&&!e.repair))
  return stop('existing-recovery-requires-saved-plan');
 const parts=mixedRecoveryScope(task,date).map((part,index)=>{
  const originalCorrect=proof.sections[index].correct;
  return {subject:part.subject,year:part.year,target:part.target,originalCorrect,remainingCredit:part.target-originalCorrect,
   ...(part.mode==='daily-mastery'?{mode:part.mode,creditedFamilies:proof.sections[index].creditedFamilies}: {})};
 });
 if(!parts.length)return stop('unavailable-assignment');
 const reserved=new Set((state.daily||[]).flatMap(t=>t.mixedDailySections?.flatMap(p=>p.slots.map(q=>q.questionId))||[]));
 const items=[];
 const entries=new Map(parts.map(part=>[part,issuedRecoveryEntry(task,date,part)]));
 if(parts.some(part=>!entries.get(part)))return stop('unavailable-assignment');
 const attempted=new Set((state.formalAttemptLog||[]).filter(e=>e.day===date&&e.dailyTaskId===taskId&&!e.recoveryFor).map(e=>e.questionId));
 const ranks=new Map();
 for(const [part,entry] of entries){
  const family=new Map(entry.concepts.map(g=>[g.conceptId,g.sessionFamily||g.conceptId]));
  const pins=new Set(entry.concepts.filter(g=>g.newRecoveryPin).flatMap(g=>g.ids));
  if(date>=firstRotation&&part.subject==='biology'){
   for(const pin of task.mixedDailySections.find(s=>s.subject===part.subject).slots)
    if(rotatedBiology.has(pin.questionId))pins.add(pin.questionId);
  }
  const held=new Set(entry.concepts.filter(g=>g.ids.some(i=>reserved.has(i))).map(g=>g.sessionFamily||g.conceptId));
  ranks.set(part,{family,pins,held});
 }
 const take=(part,purpose)=>{
  const entry=entries.get(part);
  const previous=items.at(-1);
  const covered=new Set(part.creditedFamilies||[]);
  if(part.creditedFamilies)for(const item of items)covered.add(item.conceptId);
  const bank=entry.concepts.filter(group=>!covered.has(group.sessionFamily||group.conceptId)).flatMap(group=>group.ids.filter(id=>!automaticListeningHold(id)).map(questionId=>({questionId,conceptId:group.conceptId,topicId:group.topicId,
   attempts:Number(reserved.has(questionId))*10+items.filter(q=>q.conceptId===group.conceptId).length*20+
    Number(group.topicId===previous?.topicId)})));
  // Prefer an untouched, unreserved original extra. Keep the original
  // alternate pool for corrections. Markers and entitlement do not change.
  const {family,pins,held}=ranks.get(part);
  const used=new Set(items.map(q=>family.get(q.conceptId)));
  const allowed=bank.filter(q=>!pins.has(q.questionId)||(!attempted.has(q.questionId)&&!held.has(family.get(q.conceptId))));
  const available=pins.size?allowed.filter(q=>!used.has(family.get(q.conceptId))):allowed;
  const preferred=available.filter(q=>pins.has(q.questionId));
  const q=allocateApprovedSlots(preferred.length?preferred:available.length?available:bank.filter(q=>!pins.has(q.questionId)),1)?.[0];
  if(!q)return false;
  const count=1+items.filter(item=>item.questionId===q.questionId).length;
  items.push({questionId:q.questionId,conceptId:q.conceptId,topicId:q.topicId,subject:part.subject,year:part.year,
   purpose,presentation:count,repeated:count>1,slotId:count>1?q.questionId+'#'+count:q.questionId});
  return true;
 };
 for(const part of parts)for(let index=0;index<part.remainingCredit;index++)if(!take(part,'missing-credit'))return stop('insufficient-reviewed-questions');
 const extraItems=requiredExtras(date);
 for(let index=0;index<extraItems;index++)if(!take(parts[index%parts.length],'extra-practice'))return stop('insufficient-reviewed-questions');
 return {eligible:true,date,today,taskId,originalCorrect:proof.correct,remainingCredit:task.target-proof.correct,
  extraItems,parts,items};
}
