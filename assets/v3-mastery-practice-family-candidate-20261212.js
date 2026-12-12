// Review-only candidate. No planner, storage, rewards or live route imports.
// Daily presentation credit is distinct from a first independent assessment.
import {scoreApprovedDailySlots,validateApprovedDailySlots} from './daily-approved-slot-evidence-20261206.js';
import {independentRecallFormats} from './mastery-v2-20261018.js';
const taskIds=new Set(['y8-mastery-a','y8-mastery-b']);
const empty=()=>({valid:false,attempts:0,correct:0,completed:false,independentConcepts:0});
const londonDay=at=>{
 if(typeof at!=='string'||!Number.isFinite(Date.parse(at)))return null;
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(at)).map(x=>[x.type,x.value]));
 return [p.year,p.month,p.day].join('-');
};
export function evaluateMasteryPracticeCandidate({entry,slots,day,taskId,journal=[],reviewedFamilies}={}){
 const pending=reason=>({eligible:false,passed:false,reason,attempted:0,correct:0,independentCorrect:0});
 const result=(daily,assessment)=>({daily,assessment});
 if(!taskIds.has(taskId)||Number(entry?.year)!==8||typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||londonDay(day+'T12:00:00Z')!==day||!Array.isArray(journal)||
   !validateApprovedDailySlots({entry,slots,target:20}))return result(empty(),pending('invalid-assignment'));
 // Keep cross-task records for the common scorer's reservation checks.
 // Own records must be exact-mode and original London date.
 const scoped=journal.filter(e=>e?.day!==day||e.dailyTaskId!==taskId||
   (e.mode==='mastery'&&londonDay(e.at)===day&&typeof e.assisted==='boolean'&&typeof e.hintUsed==='boolean'&&typeof e.scaffolded==='boolean'));
 const daily=scoreApprovedDailySlots({entry,slots,target:20,day,taskId,journal:scoped});
 if(!daily.valid)return result(daily,pending('invalid-daily-proof'));
 // This mapping must come from a separately reviewed question-level
 // manifest. Never infer academic independence from raw concept IDs or
 // from a topic's aggregate capacity. No map => Daily practice only.
 if(reviewedFamilies?.academicQA!=='approved'||reviewedFamilies.topicId!==entry.topicId||
    reviewedFamilies.subject!==entry.subject||Number(reviewedFamilies.year)!==8||
    !reviewedFamilies.byQuestion||typeof reviewedFamilies.byQuestion!=='object')
   return result(daily,pending('family-map-unavailable'));
 const byQuestion=reviewedFamilies.byQuestion;
 for(const q of slots){
  const g=entry.concepts.find(g=>g.conceptId===q.conceptId&&g.ids?.includes(q.questionId));
  const approved=Object.hasOwn(byQuestion,q.questionId)?byQuestion[q.questionId]:null;
  if(!approved||typeof approved.family!=='string'||!approved.family.trim()||approved.family!==q.family||
     approved.format!==g?.format)return result(daily,pending('family-map-mismatch'));
 }
 // The original first assessment needs twenty distinct reviewed families.
 // Repetition rounds can fill Daily quota but can never repair this set.
 if(new Set(slots.map(q=>byQuestion[q.questionId].family)).size!==20||
    slots.some(q=>q.presentation!==1||q.repeated))
   return result(daily,pending('insufficient-distinct-families'));
 let attempted=0,correct=0,independentCorrect=0;
 for(const q of slots){
  const expected=['v3-daily-slot',day,taskId,q.slotId].join(':');
  const e=scoped.find(e=>e?.day===day&&e.dailyTaskId===taskId&&e.formal===true&&!e.repair&&!e.recoveryFor&&typeof e.correct==='boolean'&&e.attemptId===expected);
  if(!e||e.slotId!==q.slotId||e.questionId!==q.questionId||e.subject!==q.subject||
     Number(e.year)!==Number(q.year)||e.topicId!==q.topicId||e.format!==byQuestion[q.questionId].format||
     e.assisted!==false||e.hintUsed!==false||e.scaffolded!==false)continue;
  // Reuse common slot validation/reservation logic, including conflicts
  // with other Daily tasks. Ignore all retry events in this proof.
  const proof=scoreApprovedDailySlots({entry,slots:[q],target:1,day,taskId,journal:scoped.filter(x=>x?.day!==day||x.dailyTaskId!==taskId||x.attemptId===expected)});
  if(!proof.valid||proof.attempts!==1)continue;
  attempted++;
  if(e.correct&&proof.correct===1){correct++;if(independentRecallFormats.has(e.format))independentCorrect++;}
 }
 return result(daily,{eligible:true,passed:attempted===20&&correct>=17&&independentCorrect>=3,
   reason:attempted<20?'incomplete-independent-assessment':correct<17||independentCorrect<3?'threshold-not-met':'passed',
   attempted,correct,independentCorrect});
}
