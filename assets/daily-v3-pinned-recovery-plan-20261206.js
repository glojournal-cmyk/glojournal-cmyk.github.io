import {pinnedCorrectionRound} from './daily-v3-pinned-practice-20261122.js?corrections=20261226b';
import {academicPlanInput,preservesDailyCapacity} from './recovery-cross-plan-reservations-20261206.js?runtime=3d252bedc0210001';
import {extras as requiredExtras} from './recovery-policy.js';
// Read-only V3 Recovery allocation. No writes, no route enablement or credit.
// Use the production academic whitelist, never a bank's self-declared status.
import {V3_ACADEMIC_WHITELIST} from './academic-registry.js?runtime=3d252bedc0210001';
import {RELEASED_SCIENCE_STANDARD_B} from './science-standard-b-release-20261206.js';
import {evaluateV3PinnedRecovery} from './daily-v3-recovery-evidence-candidate.js?runtime=3d252bedc0210001';
import {allocateApprovedSlots} from './approved-repetition-20261206.js?runtime=3d252bedc0210001';
const MANIFEST={languageGrammar:{latin:V3_ACADEMIC_WHITELIST.latin,french:V3_ACADEMIC_WHITELIST.french},
 year9Standard:[...V3_ACADEMIC_WHITELIST.y9,...RELEASED_SCIENCE_STANDARD_B],year9Due:V3_ACADEMIC_WHITELIST.y9};
const baseId=id=>String(id||'').split('@')[0];
const stop=reason=>({eligible:false,reason,items:[]});
const idsOf=t=>[...(t?.approvedQuestionIds||[]),...['latin','french'].flatMap(s=>t?.languageSplit?.[s]?.approvedQuestionIds||[])];
const pinsOf=t=>[t?.approvedConceptByQuestion,...['latin','french'].map(s=>t?.languageSplit?.[s]?.approvedConceptByQuestion)].flatMap(m=>Object.values(m||{}));
export const V3_RECOVERY_EXTRA_ITEMS=5;
// First submission on the original day remains untouched. A fresh concept
// may replace a missing credit in the *separate* recovery allocation.
// The five extra items are separate practice, not extra Daily credit.
export function planPinnedV3Recovery(input={}){
 let prepared;
 try{prepared=academicPlanInput(input,'pinned')}catch{return stop('plan-reservation-unavailable')}
 const {state={},date,today,taskId,dailyDrafts=[]}=prepared;
 const proof=evaluateV3PinnedRecovery({state,date,today,taskId,manifest:MANIFEST});
 if(!proof.eligible)return stop(proof.reason);
 if(proof.recoveryCorrect!==0)return stop('existing-recovery-requires-saved-plan');
 if(proof.originalCorrect>=10)return stop('already-complete');
 const row=state.dailyLog[date],task=row.tasks.find(t=>t.id===taskId);
 const parts=taskId==='languages-standard'?['latin','french'].map(subject=>({
   subject,year:8,topicId:task.languageSplit[subject].topicId,target:5,
   ids:task.languageSplit[subject].approvedQuestionIds,concepts:task.languageSplit[subject].approvedConceptByQuestion,
   entries:MANIFEST.languageGrammar[subject]
 })): [{subject:task.assignedSubject,year:9,topicId:task.assignedTopic,target:10,
   ids:task.approvedQuestionIds,concepts:task.approvedConceptByQuestion,entries:MANIFEST.year9Standard}];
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
    (task.scienceStandardB===true?e.releaseId===task.scienceReleaseId:!e.releaseId||part.ids.every(id=>e.concepts.some(g=>g.ids.includes(id)))));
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
  const correct=task.approvedLanguageSlotVersion===1?proof.originalBySubject[part.subject]:(task.approvedSlotVersion===1||task.approvedReviewSlotVersion===1)?proof.originalCorrect:round.credited.size;
  const needed=part.target-correct;
  // Prefer untouched original pins, then new approved concepts in the same topic.
  const priority=new Map(part.ids.map((id,i)=>[id,i]));
  const pool=entry.concepts.filter(g=>(task.approvedReviewSlotVersion!==1&&task.approvedLanguageSlotVersion!==1)||(!reservedConcepts.has(g.conceptId)&&!g.ids.some(id=>reservedIds.has(id)||reservedIds.has(g.originalById?.[id])))).map(group=>{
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
 for(const p of pools){
  if(!preservesDailyCapacity({state,today,topic:p.entry,available:p.pool.filter(q=>q.attempts<100000),items,dailyDrafts}))
   return stop('daily-assignment-capacity-held');
 }
 return {eligible:true,reason:'allocation-only',date,today,taskId,originalCorrect:proof.originalCorrect,
   remainingCredit:10-proof.originalCorrect,extraItems:requiredExtras(date),
   parts:pools.map(p=>({subject:p.part.subject,topicId:p.part.topicId,target:p.part.target,originalCorrect:p.correct,remainingCredit:p.needed})),
   items};
}
