import {publishProgress} from './recovery-core.js?runtime=3d252bedc0210001';
import * as recoveryClock from './recovery-policy.js';
// Explicit replacement only: an unopened date never had a personalised
// assignment. Do not infer lost progress or overwrite any historical trace.
import {V3_START_DATE,V3_TASK_SPEC,V3_TARGET,buildDailyV3} from './daily-tasks-v3-20261122.js?runtime=3d252bedc0210001';
import {approvedPracticeRecoveryTopics} from './daily-v3-practice-recovery-plan-20261206.js?runtime=3d252bedc0210001';
const replacementModes={'y8-standard-a':'standard','y8-mastery-a':'mastery','y8-mastery-b':'mastery','weakness-review':'weak','due-review':'weak','year9-light':'standard'};
// This is an explicitly new assignment, not a reconstruction of the
// original day's adaptive topic. Select only the existing item-level
// Recovery whitelist, before any dated row has been saved.
export function chooseReplacementPracticeScopes(plan,current,held){
 const used=new Set(),ids=new Set(held.ids),concepts=new Set(held.concepts);
 const reserve=t=>{
  if(t.assignedTopic)used.add(t.assignedTopic);
  for(const p of [t,...Object.values(t.languageSplit||{})]){
   if(p.topicId)used.add(p.topicId);
   for(const id of p.approvedQuestionIds||[])ids.add(id);
   for(const c of Object.values(p.approvedConceptByQuestion||{}))concepts.add(c);
  }
 };
 for(const t of current||[])reserve(t);
 const dynamic=t=>Object.hasOwn(replacementModes,t.id)&&
   !(Number(t.assignedYear)===9&&['weakness-review','due-review'].includes(t.id));
 for(const t of plan)if(!dynamic(t))reserve(t);
 const formats=new Set(['mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation']);
 const replacements=new Map();
 // Larger quotas first so the small pools remain available for smaller tasks.
 for(const t of plan.filter(dynamic).sort((a,b)=>b.target-a.target||a.id.localeCompare(b.id))){
  if(t.masteryCheck===true)continue;
  const year=t.id==='year9-light'?9:8,mode=replacementModes[t.id];
  const choices=approvedPracticeRecoveryTopics.filter(e=>e.academicQA==='approved'&&e.taughtVerified===true&&Number(e.year)===year&&!used.has(e.topicId)&&
    e.concepts?.length&&e.concepts.every(g=>formats.has(g.format)&&!concepts.has(g.conceptId)&&g.ids?.length&&!g.ids.some(id=>ids.has(id))))
   .sort((a,b)=>Number(b.topicId===t.assignedTopic)-Number(a.topicId===t.assignedTopic)||
     Math.min(b.concepts.length,t.target+5)-Math.min(a.concepts.length,t.target+5)||
     Number(b.subject===t.assignedSubject)-Number(a.subject===t.assignedSubject)||a.topicId.localeCompare(b.topicId));
  const entry=choices[0];
  if(!entry){replacements.set(t.id,{...t,supplyBlocked:true,href:'/study',detail:'No separately approved Recovery topic is available without reservation conflicts.'});continue}
  const label=entry.title||entry.topicId;
  const title=({'y8-standard-a':'Standard A','y8-mastery-a':'Mastery A','y8-mastery-b':'Mastery B','weakness-review':'Weakness Review','due-review':'Due Review','year9-light':'Year 9 Light'})[t.id];
  const next={...t,title:title+' · '+label,detail:'Replacement practice · '+t.target+' correct + five extra; no independent Mastery or historical recall award.',assignedSubject:entry.subject,assignedTopic:entry.topicId,assignedLabel:label,assignedYear:year,
   href:'/study/'+entry.subject+'/practise?daily=1&locked=1&year='+year+'&mode='+mode+'&task='+t.id+'&topic='+encodeURIComponent(entry.topicId),
   supplyBlocked:false,masteryCheck:false,replacementPractice:true};
  // Do not carry stale pins or review/focus scope from a different topic.
  for(const key of ['approvedQuestionIds','approvedConceptByQuestion','approvedSlots','approvedSlotVersion','reviewSubject','reviewTopic','focusSubject','focusTopic'])delete next[key];
  reserve(next);for(const g of entry.concepts){concepts.add(g.conceptId);for(const id of g.ids)ids.add(id)}
  replacements.set(t.id,next);
 }
 return plan.map(t=>replacements.get(t.id)||t);
}
const valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const age=(today,date)=>valid(today)&&valid(date)?(Date.parse(today+'T12:00:00Z')-Date.parse(date+'T12:00:00Z'))/86400000:NaN;
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
const fail=reason=>({eligible:false,reason});
export function historicalV3Trace(state={},date){
 if(has(state.dailyLog,date)||(state.today===date&&state.daily?.length)||(state.daily||[]).some(t=>t?.planDate===date))return 'existing-assignment';
 if((state.formalAttemptLog||[]).some(e=>e?.recoveryFor===date||(e?.day===date&&e?.dailyTaskId)))return 'existing-answer-evidence';
 for(const key of ['dailyVocabByDay','dailyCurriculumEvidenceByDay','dailyTopicAttemptsByDay','recoveryVocabByDay','recoveryTaskByDay','dailyCompleteAwarded','dailyGamePlayedByDay']){
  if(has(state[key],date))return 'existing-dated-evidence';
 }
 return null;
}
export function unopenedV3ReplacementStatus({state={},date,today}={}){
 if(!valid(date)||date<V3_START_DATE||!recoveryClock.inWindow(today,date)||state.today!==today)return fail('outside-window-or-stale-day');
 const trace=historicalV3Trace(state,date);if(trace)return fail(trace);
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
 const tasks=chooseReplacementPracticeScopes(plan,state.daily,{ids,concepts}).map(t=>({...t,recoveryFallback:true,replacementCreatedOn:today,replacementCreatedAt:now,
  progress:0,done:false,...(t.masteryCheck===true?{supplyBlocked:true,href:'/study',detail:'Historical retention assignment cannot be inferred.'}:{})}));
 return {eligible:true,reason:'replacement-prepared',row:{date,tasks,done:0,total:tasks.length,complete:false,recoveryFallback:true,replacementCreatedOn:today,replacementCreatedAt:now}};
}

// Called only from an explicit Recovery action inside the shared Web Lock.
 // Read archives before preparing, insert atomically before exposing links,
 // and never replace a live original which appeared during the async check.
// Only race the read-only archive check, never a mutating operation.
async function boundedArchiveCheck(verify,date,ms){
 let timer;
 try{
  return await Promise.race([Promise.resolve().then(()=>verify(date)),new Promise((_,reject)=>{
   timer=setTimeout(()=>reject(Error('Recovery archive check timed out')),ms);
  })]);
 }finally{clearTimeout(timer)}
}
export async function createUnopenedV3Replacement({store,date,today,now,verifyArchives,buildLegacy,recoveryReservations,insert,archiveTimeoutMs=20000}={}){
 try{
  if(store?.persist?.hasHydrated?.()===false)return fail('store-not-ready');
  let state=store.getState(),gate=unopenedV3ReplacementStatus({state,date,today:today()});
  if(!gate.eligible)return gate;
  if(await boundedArchiveCheck(verifyArchives,date,archiveTimeoutMs)!==true)return fail('existing-archived-evidence');
  state=store.getState();const currentDay=today();
  gate=unopenedV3ReplacementStatus({state,date,today:currentDay});if(!gate.eligible)return gate;
  const result=prepareUnopenedV3Replacement({state,date,today:currentDay,legacyPlan:buildLegacy(state,date),recoveryReservations:recoveryReservations(currentDay),now:now()});
  if(!result.eligible)return result;
  if(await insert(result.row)!==true)return fail('existing-archived-assignment');
  state=store.getState();gate=unopenedV3ReplacementStatus({state,date,today:today()});
  if(!gate.eligible||today()!==currentDay)return fail('saved-reopen-to-verify');
  publishProgress(store,state,{dailyLog:{...state.dailyLog,[date]:result.row}});
  if(JSON.stringify(store.getState().dailyLog?.[date])!==JSON.stringify(result.row))return fail('saved-reopen-to-verify');
  return result;
 }catch{return fail('replacement-storage-unavailable')}
}
