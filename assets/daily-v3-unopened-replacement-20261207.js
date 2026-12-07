// Explicit replacement only: an unopened date never had a personalised
// assignment. Do not infer lost progress or overwrite any historical trace.
import {V3_START_DATE,V3_TASK_SPEC,V3_TARGET,buildDailyV3} from './daily-tasks-v3-20261122.js';
const valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const age=(today,date)=>valid(today)&&valid(date)?(Date.parse(today+'T12:00:00Z')-Date.parse(date+'T12:00:00Z'))/86400000:NaN;
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
const fail=reason=>({eligible:false,reason});
export function unopenedV3ReplacementStatus({state={},date,today}={}){
 if(!valid(date)||date<V3_START_DATE||![1,2].includes(age(today,date))||state.today!==today)return fail('outside-window-or-stale-day');
 if(has(state.dailyLog,date)||(state.daily||[]).some(t=>t?.planDate===date))return fail('existing-assignment');
 if((state.formalAttemptLog||[]).some(e=>e?.recoveryFor===date||(e?.day===date&&e?.dailyTaskId)))return fail('existing-answer-evidence');
 for(const key of ['dailyVocabByDay','dailyCurriculumEvidenceByDay','dailyTopicAttemptsByDay','recoveryVocabByDay','recoveryTaskByDay','dailyCompleteAwarded','dailyGamePlayedByDay']){
  if(has(state[key],date))return fail('existing-dated-evidence');
 }
 return {eligible:true,reason:'explicit-replacement-only'};
}
export function prepareUnopenedV3Replacement({state={},date,today,legacyPlan,recoveryReservations,now}={}){
 const gate=unopenedV3ReplacementStatus({state,date,today});if(!gate.eligible)return gate;
 if(typeof now!=='string'||!Number.isFinite(Date.parse(now)))return fail('invalid-creation-time');
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(now)).map(x=>[x.type,x.value]));
 if([parts.year,parts.month,parts.day].join('-')!==today)return fail('invalid-creation-date');
 if(!Array.isArray(legacyPlan)||!recoveryReservations?.ready)return fail('replacement-supply-unavailable');
 // Reserve actual current-day pins and existing Recovery allocations, not
 // just questions that have already been answered.
 const ids=new Set(recoveryReservations.ids),concepts=new Set(recoveryReservations.concepts);
 for(const t of state.daily||[])for(const p of [t,...Object.values(t.languageSplit||{})]){
  for(const id of p.approvedQuestionIds||[])ids.add(id);
  for(const c of Object.values(p.approvedConceptByQuestion||{}))concepts.add(c);
 }
 let plan;try{
  plan=buildDailyV3({...state,today:date,daily:[]},legacyPlan,undefined,{ordinarySlotPilot:true,recoveryReservations:{...recoveryReservations,ids,concepts}});
 }catch{return fail('replacement-plan-invalid')}
 if(plan.length!==V3_TASK_SPEC.length||plan.reduce((n,t)=>n+t.target,0)!==V3_TARGET||
  plan.some((t,i)=>t.id!==V3_TASK_SPEC[i][0]||t.target!==V3_TASK_SPEC[i][1]||t.planDate!==date||t.dailyV3!==true||Number(t.progress||0)!==0||t.done===true))return fail('replacement-plan-invalid');
 // No historical recall credit can be inferred for a day never opened.
 // Block these cards until an explicit replacement recall policy exists.
 const tasks=plan.map(t=>({...t,recoveryFallback:true,replacementCreatedOn:today,replacementCreatedAt:now,
  progress:0,done:false,...(t.masteryCheck===true?{supplyBlocked:true,href:'/study',detail:'Historical retention assignment cannot be inferred.'}:{})}));
 return {eligible:true,reason:'replacement-prepared',row:{date,tasks,done:0,total:tasks.length,complete:false,recoveryFallback:true,replacementCreatedOn:today,replacementCreatedAt:now}};
}
