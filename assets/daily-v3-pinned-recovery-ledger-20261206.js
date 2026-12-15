import {reservedAcademicRecoveryItems,academicRecoveryReservationConflict} from './recovery-cross-plan-reservations-20261206.js';
// Fixed-plan V3 Recovery ledger. Separate from legacy receipts and the
// learner's main store. No XP/MP, no mutation of today's Daily or original row.
// The production route must not open a quiz before prepare() succeeds.
import {planPinnedV3Recovery,V3_RECOVERY_EXTRA_ITEMS} from './daily-v3-pinned-recovery-plan-20261206.js';
import {V3_ACADEMIC_WHITELIST} from './daily-v3-approved-content-20261122.js';
import {RELEASED_SCIENCE_STANDARD_B} from './science-standard-b-release-20261206.js';
import {evaluateV3PinnedRecovery} from './daily-v3-recovery-evidence-candidate.js';
export const V3_PINNED_RECOVERY_KEY='lux-v3-pinned-recovery-plans-v1';
const manifest={languageGrammar:{latin:V3_ACADEMIC_WHITELIST.latin,french:V3_ACADEMIC_WHITELIST.french},
 year9Standard:[...V3_ACADEMIC_WHITELIST.y9,...RELEASED_SCIENCE_STANDARD_B],year9Due:V3_ACADEMIC_WHITELIST.y9};
const dayOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const age=(a,b)=>dayOk(a)&&dayOk(b)?(Date.parse(a+'T12:00:00Z')-Date.parse(b+'T12:00:00Z'))/86400000:NaN;
const londonDay=stamp=>{
 if(typeof stamp!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(stamp)||!Number.isFinite(Date.parse(stamp)))return null;
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(stamp)).map(x=>[x.type,x.value]));
 return [p.year,p.month,p.day].join('-');
};
const fail=reason=>({eligible:false,reason,complete:false});
const copy=value=>JSON.parse(JSON.stringify(value));
const baseId=id=>String(id||'').split('@')[0];
const key=(date,taskId)=>date+'|'+taskId;
const tasksFor=(state,date,id)=>(state.dailyLog?.[date]?.tasks||[]).filter(t=>t.id===id);
function scope(task){
 const part=p=>({subject:p.subject,year:Number(p.year),topicId:p.topicId,target:Number(p.target),
  ids:p.approvedQuestionIds,concepts:p.approvedConceptByQuestion,...(p.approvedSlotVersion===1?{approvedSlotVersion:1,approvedSlots:p.approvedSlots,scienceReleaseId:p.scienceReleaseId||null}: {}),...(p.approvedReviewSlotVersion===1?{approvedReviewSlotVersion:1,approvedSlots:p.approvedSlots,href:p.href}: {})});
 return task.id==='languages-standard'?['latin','french'].map(s=>part({...task.languageSplit?.[s],...(task.approvedLanguageSlotVersion===1?{approvedSlotVersion:1}: {})})):
  [part({subject:task.assignedSubject,year:task.assignedYear,topicId:task.assignedTopic,target:task.target,
   approvedQuestionIds:task.approvedQuestionIds,approvedConceptByQuestion:task.approvedConceptByQuestion,approvedSlotVersion:task.approvedSlotVersion,approvedSlots:task.approvedSlots,scienceReleaseId:task.scienceReleaseId,approvedReviewSlotVersion:task.approvedReviewSlotVersion,href:task.href})];
}
function read(storage){
 try{
  const raw=storage.getItem(V3_PINNED_RECOVERY_KEY);
  const data=raw===null?{}:JSON.parse(raw);
  if(!data||typeof data!=='object'||Array.isArray(data))return null;
  return data;
 }catch{return null}
}
const priorPlansAsTasks=plans=>Object.values(plans).flatMap(p=>Array.isArray(p?.allocation?.items)&&p.allocation.items.every(q=>q&&typeof q.questionId==='string'&&typeof q.conceptId==='string')?[{
 approvedQuestionIds:p.allocation.items.map(q=>q.questionId),
 approvedConceptByQuestion:Object.fromEntries(p.allocation.items.map(q=>[q.questionId,q.conceptId]))
}]:[]);
function originalProof(state,date,today,taskId){
 // Original-day evidence is frozen in scope; recovery events never become
 // ordinary same-day credit. Later conflicting evidence is handled below.
 const journal=(state.formalAttemptLog||[]).filter(e=>e?.day===date&&!e.recoveryFor);
 return evaluateV3PinnedRecovery({state:{...state,formalAttemptLog:journal},date,today,taskId,manifest});
}
function validate(record,state,date,today,taskId){
 try{return validateRecord(record,state,date,today,taskId)}
 catch{return fail('invalid-saved-plan')}
}
function validateRecord(record,state,date,today,taskId){
 if(!record||record.version!==1||record.date!==date||record.taskId!==taskId||
    ![1,2].includes(age(record.createdOn,date))||record.createdOn>today||
    londonDay(record.createdAt)!==record.createdOn)return fail('invalid-saved-plan');
 const tasks=tasksFor(state,date,taskId),task=tasks[0],p=record.allocation;
 if(tasks.length!==1||!task||task.dailyV3!==true||task.planDate!==date||task.supplyBlocked===true||
    task.done===true||JSON.stringify(scope(task))!==JSON.stringify(record.scope)||
    Number(task.progress)!==record.originalCorrect)return fail('original-assignment-changed');
 const proof=originalProof(state,date,today,taskId);
 if(!proof.eligible||proof.originalCorrect!==record.originalCorrect)return fail('original-evidence-changed');
 if(!p||p.eligible!==true||p.date!==date||p.today!==record.createdOn||p.taskId!==taskId||
    p.originalCorrect!==record.originalCorrect||p.remainingCredit!==10-record.originalCorrect||
    p.extraItems!==V3_RECOVERY_EXTRA_ITEMS||!Array.isArray(p.parts)||!Array.isArray(p.items)||
    p.items.length<p.remainingCredit+V3_RECOVERY_EXTRA_ITEMS)return fail('invalid-saved-allocation');
 const initial=p.items.slice(0,p.remainingCredit+V3_RECOVERY_EXTRA_ITEMS),retries=p.items.slice(initial.length);
 if(initial.some(q=>q?.allocatedAt!==undefined)||retries.some(q=>!q||![1,2].includes(age(londonDay(q.allocatedAt),date))||
  londonDay(q.allocatedAt)>today||Date.parse(q.allocatedAt)<Date.parse(record.createdAt)))return fail('invalid-retry-allocation-time');
 const parts=scope(task);
 if(p.parts.length!==parts.length)return fail('invalid-saved-parts');
 const journal=(state.formalAttemptLog||[]).filter(e=>e?.day===date&&!e.recoveryFor&&e.dailyTaskId===taskId&&e.formal===true&&e.repair!==true);
 const slots=new Set();
 for(const part of parts){
  const pp=p.parts.find(x=>x.subject===part.subject&&x.topicId===part.topicId);
  const entry=(part.year===8?manifest.languageGrammar[part.subject]:manifest.year9Standard)?.find(t=>
   t.subject===part.subject&&Number(t.year)===part.year&&t.topicId===part.topicId&&t.academicQA==='approved'&&t.taughtVerified===true&&
   (task.scienceStandardB===true?t.releaseId===task.scienceReleaseId:true));
  if(!entry||!pp||pp.target!==part.target)return fail('unapproved-saved-part');
  const first=new Map();
  for(const e of journal){
   const id=baseId(e.questionId);
   if(e.subject!==part.subject||Number(e.year)!==part.year||e.topicId!==part.topicId||
      !part.ids.includes(id)||typeof e.correct!=='boolean'||londonDay(e.at)!==e.day)continue;
   const concept=part.concepts[id];
   if(!first.has(concept))first.set(concept,e.correct===true&&e.assisted!==true&&e.hintUsed!==true&&e.scaffolded!==true);
  }
  const correct=task.approvedLanguageSlotVersion===1?proof.originalBySubject[part.subject]:(task.approvedSlotVersion===1||task.approvedReviewSlotVersion===1)?proof.originalCorrect:[...first.values()].filter(Boolean).length;
  if(pp.originalCorrect!==correct||pp.remainingCredit!==part.target-correct)return fail('saved-part-credit-mismatch');
  const items=p.items.filter(q=>q.subject===part.subject&&q.topicId===part.topicId&&q.year===part.year);
  if(initial.filter(q=>q.subject===part.subject&&q.topicId===part.topicId&&q.year===part.year&&q.purpose==='missing-credit').length!==pp.remainingCredit)return fail('saved-part-quota-mismatch');
  for(const q of items){
   const slot=q.slotId||q.questionId;
   if(!['missing-credit','extra-practice'].includes(q.purpose)||slots.has(slot)||
      !entry.concepts.some(g=>g.conceptId===q.conceptId&&g.ids.includes(q.questionId)))
    return fail('invalid-or-repeated-saved-question');
   if(!q.repeated&&((task.approvedSlotVersion!==1&&task.approvedReviewSlotVersion!==1&&task.approvedLanguageSlotVersion!==1&&first.has(q.conceptId))||slots.has(q.questionId)))return fail('invalid-or-repeated-saved-question');
   slots.add(slot);
  }
 }
 if(slots.size!==p.items.length||initial.filter(q=>q.purpose==='extra-practice').length!==5||
    p.parts.reduce((n,x)=>n+x.originalCorrect,0)!==record.originalCorrect)return fail('invalid-saved-allocation');
 return {eligible:true,record:copy(record)};
}
// Storage failure is fail-closed. Never clear the learner's existing caches
// or history to make room. A separate durable plan must exist before work.
export function preparePinnedV3Recovery({state={},date,today,taskId,storage,now}={}){
 if(![1,2].includes(age(today,date))||londonDay(now)!==today)return fail('outside-window');
 const all=read(storage);
 if(!all)return fail('plan-storage-unavailable');
 const k=key(date,taskId);
 if(Object.hasOwn(all,k)){
  const checked=validate(all[k],state,date,today,taskId);if(!checked.eligible)return checked;
  try{if(academicRecoveryReservationConflict(checked.record.allocation.items,reservedAcademicRecoveryItems({storage,date,taskId,ownKey:V3_PINNED_RECOVERY_KEY})))return fail('conflicting-recovery-reservation')}
  catch{return fail('plan-reservation-unavailable')}
  return checked;
 }
 let reserved;
 try{reserved=reservedAcademicRecoveryItems({storage,date,taskId,ownKey:V3_PINNED_RECOVERY_KEY})}
 catch{return fail('plan-reservation-unavailable')}
 const plan=planPinnedV3Recovery({state:{...state,daily:[...(state.daily||[]),{
  approvedQuestionIds:reserved.map(q=>q.questionId),
  approvedConceptByQuestion:Object.fromEntries(reserved.map(q=>[q.questionId,q.conceptId]))
 }]},date,today,taskId});
 if(!plan.eligible)return plan;
 const task=tasksFor(state,date,taskId)[0];
 const record={version:1,date,taskId,createdOn:today,createdAt:now,originalCorrect:plan.originalCorrect,scope:copy(scope(task)),allocation:copy(plan)};
 const verified=validate(record,state,date,today,taskId);
 if(!verified.eligible)return verified;
 try{if(academicRecoveryReservationConflict(record.allocation.items,reservedAcademicRecoveryItems({storage,date,taskId,ownKey:V3_PINNED_RECOVERY_KEY})))return fail('conflicting-recovery-reservation')}
 catch{return fail('plan-reservation-unavailable')}
 const next={...all,[k]:record},payload=JSON.stringify(next);
 try{
  // Refuse to overwrite a changed map observed since allocation. This is
  // optimistic protection, not an atomic cross-tab lock.
  if(JSON.stringify(read(storage))!==JSON.stringify(all))return fail('plan-changed-reopen');
  storage.setItem(V3_PINNED_RECOVERY_KEY,payload);
  if(storage.getItem(V3_PINNED_RECOVERY_KEY)!==payload)return fail('plan-write-not-verified');
 }catch(error){return {...fail('plan-write-failed'),quotaExceeded:error?.name==='QuotaExceededError'||error?.name==='NS_ERROR_DOM_QUOTA_REACHED'}}
 return verified;
}
export function readPinnedV3Recovery({state={},date,today,taskId,storage}={}){
 if(![1,2].includes(age(today,date)))return fail('outside-window');
 const all=read(storage);
 if(!all)return fail('plan-storage-unavailable');
 return validate(all[key(date,taskId)],state,date,today,taskId);
}
// Derive from the existing formal answer journal. Missing credit is capped
// independently per language. Five extra items must be submitted formally
// and independently, but they never increase the Daily score.
// Failed credit items do not become correct by replaying the same ID.
export function scorePinnedV3Recovery({state={},date,today,taskId,storage}={}){
 const checked=readPinnedV3Recovery({state,date,today,taskId,storage});
 if(!checked.eligible)return checked;
 const {record}=checked,plan=record.allocation;
 const originalTask=tasksFor(state,date,taskId)[0];
 const versioned=originalTask?.approvedSlotVersion===1||originalTask?.approvedReviewSlotVersion===1||originalTask?.approvedLanguageSlotVersion===1;
 const slotOf=q=>q.slotId||q.questionId;
 const bySlot=new Map(plan.items.map(q=>[slotOf(q),q]));
 const byQuestion=new Map();
 for(const q of plan.items){const list=byQuestion.get(q.questionId)||[];list.push(q);byQuestion.set(q.questionId,list)}
 try{
  if(academicRecoveryReservationConflict(plan.items,reservedAcademicRecoveryItems({storage,date,taskId,ownKey:V3_PINNED_RECOVERY_KEY})))
   return fail('conflicting-recovery-reservation');
 }catch{return fail('plan-reservation-unavailable')}
 const journal=Array.isArray(state.formalAttemptLog)?state.formalAttemptLog:[];
 const first=new Map(),conflicts=new Set();
 for(const e of journal){
  const id=baseId(e?.questionId);
  const owners=byQuestion.get(id)||[];
  const slot=e?.slotId&&bySlot.has(e.slotId)?e.slotId:owners.length===1?slotOf(owners[0]):null;
  const q=slot?bySlot.get(slot):null;
  if(!q||id!==q.questionId||e.formal!==true||e.repair===true||![1,2].includes(age(e.day,date))||e.day>today||
    londonDay(e.at)!==e.day||Date.parse(e.at)<Date.parse(record.createdAt))continue;
  if(e.dailyTaskId&&(e.dailyTaskId!==taskId||e.recoveryFor!==date)){conflicts.add(slot);continue}
  if(Date.parse(e.at)<Date.parse(q.allocatedAt||record.createdAt)||e.dailyTaskId!==taskId||e.recoveryFor!==date||e.subject!==q.subject||Number(e.year)!==q.year||
    e.topicId!==q.topicId||typeof e.correct!=='boolean'||typeof e.attemptId!=='string'||!e.attemptId)continue;
  if(originalTask?.approvedLanguageSlotVersion===1&&(e.mode!=='standard'||e.assisted!==false||e.hintUsed!==false||e.scaffolded!==false))continue;
  if(originalTask?.approvedReviewSlotVersion===1&&(e.mode!==new URL(originalTask.href,'https://local.invalid').searchParams.get('mode')||e.assisted!==false||e.hintUsed!==false||e.scaffolded!==false))continue;
  if(versioned&&(e.slotId!==slot||e.questionId!==q.questionId||e.attemptId!==['v3-pinned-recovery',date,taskId,slot].join(':')))continue;
  const independent=e.assisted!==true&&e.hintUsed!==true&&e.scaffolded!==true;
  const prior=first.get(slot),time=Date.parse(e.at);
  const mark={time,correct:e.correct===true&&independent,independent,attemptId:e.attemptId};
  if(!prior||time<prior.time)first.set(slot,mark);
  else if(time===prior.time&&(prior.attemptId!==mark.attemptId||prior.correct!==mark.correct||prior.independent!==mark.independent))
   first.set(slot,{time,correct:false,independent:false,attemptId:null});
 }
 for(const slot of conflicts)first.set(slot,{correct:false,independent:false,conflict:true});
 const parts=plan.parts.map(p=>{
  const credit=plan.items.filter(q=>q.subject===p.subject&&q.topicId===p.topicId&&q.purpose==='missing-credit'&&first.get(slotOf(q))?.correct===true).length;
  return {...p,recoveryCorrect:Math.min(p.remainingCredit,credit),progress:p.originalCorrect+Math.min(p.remainingCredit,credit)};
 });
 const recoveryCorrect=parts.reduce((n,p)=>n+p.recoveryCorrect,0),progress=record.originalCorrect+recoveryCorrect;
 const extraSubmitted=Math.min(5,plan.items.filter(q=>q.purpose==='extra-practice'&&first.get(slotOf(q))?.independent===true).length);
 const remainingItems=plan.items.filter(q=>!first.has(slotOf(q))).map(slotOf);
 return {eligible:true,record,parts,originalCorrect:record.originalCorrect,recoveryCorrect,progress,
   extraSubmitted,extraRequired:5,remainingItems,complete:progress===10&&extraSubmitted===5,
   exhausted:remainingItems.length===0&&!(progress===10&&extraSubmitted===5)};
}


// The archive may restore a previously completed plan after the 48-hour
// window closes, but scoring still considers ONLY events from that window.
// Incomplete sessions never write partial marks into the original baseline;
// in particular 10 correct with extra practice unfinished is not "done".
export function reconcilePinnedV3RecoveryHistory({state={},history=state.dailyLog,today,storage}={}){
 if(!dayOk(today)||!history||typeof history!=='object')return history;
 const all=read(storage);
 if(!all)return history;
 let result=history;
 for(const [k,record] of Object.entries(all)){
  const date=record?.date,taskId=record?.taskId;
  if(!dayOk(date)||date<'2026-12-06'||age(today,date)<1||k!==key(date,taskId))continue;
  const row=result[date],tasks=row?.tasks;
  if(!Array.isArray(tasks)||tasks.filter(t=>t.id===taskId).length!==1)continue;
  const task=tasks.find(t=>t.id===taskId);
  if(task.done===true)continue;
  const lastDay=new Date(Date.parse(date+'T12:00:00Z')+2*86400000).toISOString().slice(0,10);
  const through=today<lastDay?today:lastDay;
  const score=scorePinnedV3Recovery({state:{...state,dailyLog:result},date,today:through,taskId,storage});
  if(!score.eligible||!score.complete)continue;
  const updated=tasks.map(t=>t.id===taskId?{...t,progress:10,done:true,recovered:true,
   v3RecoveryOriginalCorrect:score.originalCorrect,v3RecoveryCorrect:score.recoveryCorrect,
   v3RecoveryExtraSubmitted:score.extraSubmitted,v3RecoveryCompleted:true}:t);
  const done=updated.filter(t=>t.supplyBlocked!==true&&(t.id==='maths-daily'?t.done===true:
    t.done===true||(Number(t.target)>0&&Number(t.progress)>=Number(t.target)))).length;
  result={...result,[date]:{...row,tasks:updated,done,total:updated.length,complete:done===updated.length}};
 }
 return result;
}

// Append only the remaining deficits, never replace a first answer.
export function extendPinnedV3Recovery(input={}){
 const {state={},date,today,taskId,storage,now}=input;
 if(![1,2].includes(age(today,date))||londonDay(now)!==today)return fail('outside-window');
 const score=scorePinnedV3Recovery(input);if(!score.eligible)return score;
 if(score.complete)return fail('already-complete');
 if(!score.exhausted)return fail('finish-current-allocation-first');
 const all=read(storage);if(!all)return fail('plan-storage-unavailable');
 let reserved;
 try{reserved=reservedAcademicRecoveryItems({storage,date,taskId,ownKey:V3_PINNED_RECOVERY_KEY})}
 catch{return fail('plan-reservation-unavailable')}
 const record=score.record,plan=record.allocation,used=new Set(plan.items.map(q=>q.conceptId));
 const allTasks=[...(state.daily||[]),...Object.entries(state.dailyLog||{}).filter(([d])=>d>=date&&d<=today).flatMap(([,row])=>row?.tasks||[])];
 const reservedIds=new Set();
 for(const t of allTasks){
  for(const id of [...(t?.approvedQuestionIds||[]),...['latin','french'].flatMap(s=>t?.languageSplit?.[s]?.approvedQuestionIds||[])])reservedIds.add(id);
 }
 for(const q of reserved){used.add(q.conceptId);reservedIds.add(q.questionId)}
 const additions=[],pools=[];
 const originalTask=tasksFor(state,date,taskId)[0];
 const versioned=originalTask?.approvedSlotVersion===1||originalTask?.approvedReviewSlotVersion===1||originalTask?.approvedLanguageSlotVersion===1;
 // Existing allocated presentations may be retried only within this task.
 // Other dated tasks and other Recovery plans remain hard reservations.
 const others=[...(state.daily||[]),...Object.entries(state.dailyLog||{}).filter(([d])=>d>=date&&d<=today).flatMap(([,row])=>row?.tasks||[])].filter(t=>!(t.id===taskId&&t.planDate===date));
 const otherIds=new Set([...reserved.map(q=>q.questionId),...others.flatMap(t=>[...(t.approvedQuestionIds||[]),...['latin','french'].flatMap(x=>t.languageSplit?.[x]?.approvedQuestionIds||[])])]);
 const otherConcepts=new Set([...reserved.map(q=>q.conceptId),...others.flatMap(t=>[...Object.values(t.approvedConceptByQuestion||{}),...['latin','french'].flatMap(x=>Object.values(t.languageSplit?.[x]?.approvedConceptByQuestion||{}))])]);
 for(const e of state.formalAttemptLog||[]){if(e?.formal===true&&!e.repair&&e.day>=date&&e.day<=today&&londonDay(e.at)===e.day&&e.dailyTaskId&&!(e.dailyTaskId===taskId&&(e.recoveryFor===date||(!e.recoveryFor&&e.day===date))))otherIds.add(baseId(e.questionId));}
 for(const part of record.scope){
  const historical=tasksFor(state,date,taskId)[0];
  const entry=(part.year===8?manifest.languageGrammar[part.subject]:manifest.year9Standard).find(t=>t.subject===part.subject&&Number(t.year)===part.year&&t.topicId===part.topicId&&
   (historical?.scienceStandardB===true?t.releaseId===historical.scienceReleaseId:true));
  if(!entry)return fail('unapproved-saved-part');
  const byId=new Map(entry.concepts.flatMap(g=>g.ids.map(id=>[id,g.conceptId])));
  for(const id of reservedIds){const c=byId.get(id);if(c)used.add(c)}
  for(const e of state.formalAttemptLog||[]){
   if(e?.subject!==part.subject||e.topicId!==part.topicId||e.formal!==true||e.repair===true||e.day<date||e.day>today||londonDay(e.at)!==e.day)continue;
   const c=byId.get(baseId(e.questionId));if(c)used.add(c);
  }
  const progress=score.parts.find(p=>p.subject===part.subject&&p.topicId===part.topicId).progress;
  const safeGroups=versioned?entry.concepts.filter(g=>!otherConcepts.has(g.conceptId)&&!g.ids.some(id=>otherIds.has(id)||otherIds.has(g.originalById?.[id]))):entry.concepts;
  pools.push({part,groups:safeGroups,missing:part.target-progress});
 }
 const take=(pool,purpose)=>{
  const p=pool.part,prior=[...plan.items,...additions];
  let g=pool.groups.find(g=>!used.has(g.conceptId)),questionId=g?.ids[0];
  if(!g&&versioned){
   const candidates=pool.groups.flatMap(g=>g.ids.map(id=>({g,id,count:prior.filter(q=>q.questionId===id).length})));
   candidates.sort((a,b)=>a.count-b.count||a.id.localeCompare(b.id));
   const chosen=candidates.find(x=>x.id!==prior.at(-1)?.questionId)||candidates[0];
   if(chosen){g=chosen.g;questionId=chosen.id;}
  }
  if(!g)return false;
  used.add(g.conceptId);
  const n=prior.filter(q=>q.questionId===questionId).length+1;
  additions.push({questionId,conceptId:g.conceptId,subject:p.subject,year:p.year,topicId:p.topicId,purpose,allocatedAt:now,...(versioned?{presentation:n,repeated:n>1,slotId:n===1?questionId:questionId+'#'+n}:{})});return true;
 };
 for(const pool of pools)for(let i=0;i<pool.missing;i++)if(!take(pool,'missing-credit'))return fail('insufficient-fresh-approved-retry-supply');
 for(let i=score.extraSubmitted;i<5;i++)if(!pools.some(pool=>take(pool,'extra-practice')))return fail('insufficient-fresh-approved-retry-supply');
 const next={...record,allocation:{...plan,items:[...plan.items,...additions]}};
 const checked=validate(next,state,date,today,taskId);if(!checked.eligible)return checked;
 try{if(academicRecoveryReservationConflict(next.allocation.items,reservedAcademicRecoveryItems({storage,date,taskId,ownKey:V3_PINNED_RECOVERY_KEY})))return fail('conflicting-recovery-reservation')}
 catch{return fail('plan-reservation-unavailable')}
 const payload=JSON.stringify({...all,[key(date,taskId)]:next});
 try{if(JSON.stringify(read(storage))!==JSON.stringify(all))return fail('plan-changed-reopen');
  storage.setItem(V3_PINNED_RECOVERY_KEY,payload);if(storage.getItem(V3_PINNED_RECOVERY_KEY)!==payload)return fail('plan-retry-write-not-verified')}
 catch(error){return {...fail('plan-retry-write-failed'),quotaExceeded:error?.name==='QuotaExceededError'||error?.name==='NS_ERROR_DOM_QUOTA_REACHED'}}
 return {...checked,added:additions.length};
}
