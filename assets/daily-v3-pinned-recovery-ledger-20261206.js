import {issuedRecoveryEntry} from './daily-subject-scope-20261230.js?runtime=a166202612310001';
import {historyForDay,historyForTask} from './formal-history-date-index-20261228.js?runtime=a166202612310001';
import {pinnedCorrectionRound} from './daily-v3-pinned-practice-20261122.js?corrections=20261226b';
import {fail,planKey as key,savePlan,projectCompletion} from './recovery-core.js?runtime=a166202612310001';
import * as recoveryClock from './recovery-policy.js';
import {reservedAcademicRecoveryItems} from './recovery-cross-plan-reservations-20261206.js?runtime=a166202612310001';
// Fixed-plan V3 Recovery ledger. Separate from legacy receipts and the
// learner's main store. No XP/MP, no mutation of today's Daily or original row.
// The production route must not open a quiz before prepare() succeeds.
import {planPinnedV3Recovery,V3_RECOVERY_EXTRA_ITEMS} from './daily-v3-pinned-recovery-plan-20261206.js?runtime=a166202612310001';
import {V3_ACADEMIC_WHITELIST} from './academic-registry.js?runtime=a166202612310001';
import {RELEASED_SCIENCE_STANDARD_B} from './science-standard-b-release-20261206.js';
import {evaluateV3PinnedRecovery} from './daily-v3-recovery-evidence-candidate.js?runtime=a166202612310001';
import {mixedDailyTask,mixedDailyEvidence,mixedRecoveryScope,subjectDailyEntry,partIncludesQuestion} from './daily-subject-scope-20261230.js?runtime=a166202612310001';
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
const copy=value=>JSON.parse(JSON.stringify(value));
const baseId=id=>String(id||'').split('@')[0];
const tasksFor=(state,date,id)=>(state.dailyLog?.[date]?.tasks||[]).filter(t=>t.id===id);
function scope(task){
 if(mixedDailyTask(task))return mixedRecoveryScope(task,task.planDate);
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
 const journal=historyForDay(state.formalAttemptLog,date).filter(e=>e?.day===date&&!e.recoveryFor);
 const task=tasksFor(state,date,taskId)[0];
 if(mixedDailyTask(task)){
  const proof=mixedDailyEvidence({...state,formalAttemptLog:journal},task,date);
  return {eligible:proof.valid,originalCorrect:proof.correct,originalBySubject:Object.fromEntries(
   (proof.sections||[]).map((section,index)=>[task.mixedDailySections[index].subject,section.correct])),families:proof.sections?.[0]?.creditedFamilies};
 }
 return evaluateV3PinnedRecovery({state:{...state,formalAttemptLog:journal},date,today,taskId,manifest});
}
function validate(record,state,date,today,taskId){
 try{return validateRecord(record,state,date,today,taskId)}
 catch{return fail('invalid-saved-plan')}
}
function validateRecord(record,state,date,today,taskId){
 if(!record||record.version!==1||record.date!==date||record.taskId!==taskId||
    !recoveryClock.inWindow(record.createdOn,date,record.createdAt)||record.createdOn>today||
    londonDay(record.createdAt)!==record.createdOn)return fail('invalid-saved-plan');
 const tasks=tasksFor(state,date,taskId),task=tasks[0],p=record.allocation;
 if(tasks.length!==1||!task||task.dailyV3!==true||task.planDate!==date||task.supplyBlocked===true||
    task.done===true||JSON.stringify(scope(task))!==JSON.stringify(record.scope)||
    Number(task.progress)!==record.originalCorrect)return fail('original-assignment-changed');
 const proof=originalProof(state,date,today,taskId);
 if(!proof.eligible||proof.originalCorrect!==record.originalCorrect)return fail('original-evidence-changed');
 if(!p||p.eligible!==true||p.date!==date||p.today!==record.createdOn||p.taskId!==taskId||
    p.originalCorrect!==record.originalCorrect||p.remainingCredit!==task.target-record.originalCorrect||
    ![5,recoveryClock.extras(date)].includes(p.extraItems)||!Array.isArray(p.parts)||!Array.isArray(p.items)||
    p.items.length<p.remainingCredit+p.extraItems)return fail('invalid-saved-allocation');
 const initial=p.items.slice(0,p.remainingCredit+p.extraItems),retries=p.items.slice(initial.length);
 if(initial.some(q=>q?.allocatedAt!==undefined)||retries.some(q=>!q||!recoveryClock.inWindow(londonDay(q.allocatedAt),date,q.allocatedAt)||
  londonDay(q.allocatedAt)>today||Date.parse(q.allocatedAt)<Date.parse(record.createdAt)))return fail('invalid-retry-allocation-time');
 const parts=scope(task);
 if(p.parts.length!==parts.length)return fail('invalid-saved-parts');
 const journal=historyForTask(state.formalAttemptLog,date,taskId).filter(e=>e?.day===date&&!e.recoveryFor&&e.dailyTaskId===taskId&&e.formal===true&&e.repair!==true);
 const slots=new Set();
 const mixed=mixedDailyTask(task);
 for(const part of parts){
  const pp=p.parts.find(x=>x.subject===part.subject&&x.topicId===part.topicId);
  const entry=mixed?issuedRecoveryEntry(task,date,part):(part.year===8?manifest.languageGrammar[part.subject]:manifest.year9Standard)?.find(t=>
   t.subject===part.subject&&Number(t.year)===part.year&&t.topicId===part.topicId&&t.academicQA==='approved'&&t.taughtVerified===true&&
   (task.scienceStandardB===true?t.releaseId===task.scienceReleaseId:true));
  if(!entry||!pp||pp.target!==part.target)return fail('unapproved-saved-part');
  const scoped=[];
  for(const e of mixed?[]:journal){
   const id=baseId(e.questionId);
   if(e.subject!==part.subject||Number(e.year)!==part.year||e.topicId!==part.topicId||
      !part.ids.includes(id)||typeof e.correct!=='boolean'||londonDay(e.at)!==e.day)continue;
   scoped.push(e);
  }
  const correct=mixed||task.approvedLanguageSlotVersion===1?proof.originalBySubject[part.subject]:(task.approvedSlotVersion===1||task.approvedReviewSlotVersion===1)?proof.originalCorrect:pinnedCorrectionRound(scoped,part.concepts,date,taskId).credited.size;
  if(pp.originalCorrect!==correct||pp.remainingCredit!==part.target-correct)return fail('saved-part-credit-mismatch');
  if(part.mode==='daily-mastery'&&JSON.stringify(pp.creditedFamilies)!==JSON.stringify(proof.families))return fail('saved-mastery-credit-mismatch');
  const items=p.items.filter(q=>partIncludesQuestion(part,q));
  if(initial.filter(q=>partIncludesQuestion(part,q)&&q.purpose==='missing-credit').length!==pp.remainingCredit)return fail('saved-part-quota-mismatch');
  const presentations=new Map();
  for(const q of items){
   const slot=q.slotId||q.questionId,n=(presentations.get(q.questionId)||0)+1;
   if(!['missing-credit','extra-practice'].includes(q.purpose)||slots.has(slot)||
      !entry.concepts.some(g=>g.conceptId===q.conceptId&&g.ids.includes(q.questionId)&&(!mixed||q.topicId===g.topicId)))
    return fail('invalid-or-repeated-saved-question');
   // Approved questions can be reused from the original Daily sitting.
   // Recovery credit is a separate presentation, not the original mark.
   if(slot!==(n===1?q.questionId:q.questionId+'#'+n)||
      Boolean(q.repeated)!==(n>1)||(q.presentation!==undefined&&q.presentation!==n))return fail('invalid-or-repeated-saved-question');
   presentations.set(q.questionId,n);
   slots.add(slot);
  }
 }
 if(slots.size!==p.items.length||initial.filter(q=>q.purpose==='extra-practice').length!==p.extraItems||
    p.parts.reduce((n,x)=>n+x.originalCorrect,0)!==record.originalCorrect)return fail('invalid-saved-allocation');
 return {eligible:true,record:copy(record)};
}
// Storage failure is fail-closed. Never clear the learner's existing caches
// or history to make room. A separate durable plan must exist before work.
export function preparePinnedV3Recovery({state={},date,today,taskId,storage,now}={}){
 if(!recoveryClock.inWindow(today,date,now)||londonDay(now)!==today)return fail('outside-window');
 const all=read(storage);
 if(!all)return fail('plan-storage-unavailable');
 const k=key(date,taskId);
 if(Object.hasOwn(all,k)){
  const checked=validate(all[k],state,date,today,taskId);if(!checked.eligible)return checked;

  return checked;
 }
 const plan=planPinnedV3Recovery({state,date,today,taskId,storage});
 if(!plan.eligible)return plan;
 const task=tasksFor(state,date,taskId)[0];
 const record={version:1,date,taskId,createdOn:today,createdAt:now,originalCorrect:plan.originalCorrect,scope:copy(scope(task)),allocation:copy(plan)};
 const verified=validate(record,state,date,today,taskId);
 if(!verified.eligible)return verified;

 const error=savePlan({storage,read,name:V3_PINNED_RECOVERY_KEY,prior:all,key:k,record:record,error:'plan',quota:true});
 if(error)return error;
 return verified;
}
export function readPinnedV3Recovery({state={},date,today,taskId,storage}={}){
 if(!recoveryClock.inWindow(today,date))return fail('outside-window');
 const all=read(storage);
 if(!all)return fail('plan-storage-unavailable');
 return validate(all[key(date,taskId)],state,date,today,taskId);
}
// Derive from the existing formal answer journal. Missing credit is capped
// independently per language. Historical extra slots are optional and never increase credit.
// Failed credit items do not become correct by replaying the same ID.
export function scorePinnedV3Recovery({state={},date,today,taskId,storage}={}){
 const checked=readPinnedV3Recovery({state,date,today,taskId,storage});
 if(!checked.eligible)return checked;
 const {record}=checked,plan=record.allocation;
 const originalTask=tasksFor(state,date,taskId)[0];
 const versioned=mixedDailyTask(originalTask)||originalTask?.approvedSlotVersion===1||originalTask?.approvedReviewSlotVersion===1||originalTask?.approvedLanguageSlotVersion===1;
 const slotOf=q=>q.slotId||q.questionId;
 const bySlot=new Map(plan.items.map(q=>[slotOf(q),q]));
 const byQuestion=new Map();
 for(const q of plan.items){const list=byQuestion.get(q.questionId)||[];list.push(q);byQuestion.set(q.questionId,list)}

 const journal=historyForTask(state.formalAttemptLog,date,taskId,true);
 const first=new Map(),received=new Set();
 for(const e of journal){
  const id=baseId(e?.questionId);
  const owners=byQuestion.get(id)||[];
  const slot=e?.slotId&&bySlot.has(e.slotId)?e.slotId:owners.length===1?slotOf(owners[0]):null;
  const q=slot?bySlot.get(slot):null;
  if(!q||id!==q.questionId||e.formal!==true||e.repair===true||!recoveryClock.inWindow(e.day,date,e.at)||e.day>today||
    londonDay(e.at)!==e.day||Date.parse(e.at)<Date.parse(record.createdAt))continue;
  if(Date.parse(e.at)<Date.parse(q.allocatedAt||record.createdAt)||e.dailyTaskId!==taskId||e.recoveryFor!==date||e.subject!==q.subject||Number(e.year)!==q.year||
    e.topicId!==q.topicId||typeof e.correct!=='boolean'||typeof e.attemptId!=='string'||!e.attemptId)continue;
  if(originalTask?.approvedLanguageSlotVersion===1&&(e.mode!=='standard'||e.assisted!==false||e.hintUsed!==false||e.scaffolded!==false))continue;
  if(originalTask?.approvedReviewSlotVersion===1&&(e.mode!==new URL(originalTask.href,'https://local.invalid').searchParams.get('mode')||e.assisted!==false||e.hintUsed!==false||e.scaffolded!==false))continue;
  if(mixedDailyTask(originalTask)&&(e.mode!==record.scope.find(part=>partIncludesQuestion(part,q))?.mode||e.assisted!==false||e.hintUsed!==false||e.scaffolded!==false))continue;
  // Portable first-answer backups omit a redundant base slot ID. The exact
  // protected attempt identity still proves that presentation. A repeated
  // slot must retain its explicit suffix to match the allocation.
  if(versioned&&((e.slotId??e.questionId)!==slot||e.questionId!==q.questionId||
    e.attemptId!==['v3-pinned-recovery',date,taskId,slot].join(':')))continue;
  if(received.has(e.attemptId))continue;
  received.add(e.attemptId);
  const independent=e.assisted!==true&&e.hintUsed!==true&&e.scaffolded!==true;
  const prior=first.get(slot),time=Date.parse(e.at);
  const mark={time,correct:e.correct===true&&independent,independent,attemptId:e.attemptId};
  if(!prior||time<prior.time)first.set(slot,mark);
  else if(time===prior.time&&(prior.attemptId!==mark.attemptId||prior.correct!==mark.correct||prior.independent!==mark.independent))
   first.set(slot,{time,correct:false,independent:false,attemptId:null});
 }
 const parts=plan.parts.map(p=>{
  const correctItems=plan.items.filter(q=>q.subject===p.subject&&(!p.topicId||q.topicId===p.topicId)&&q.purpose==='missing-credit'&&first.get(slotOf(q))?.correct===true);
  const masteryEntry=p.creditedFamilies&&(mixedDailyTask(originalTask)?issuedRecoveryEntry(originalTask,date,{...p,mode:'daily-mastery'}):subjectDailyEntry(p.subject,p.year,'daily-mastery'));
  const recoveredFamilies=masteryEntry?[...new Set(correctItems.map(q=>{
   const group=masteryEntry.concepts.find(g=>g.conceptId===q.conceptId&&g.ids.includes(q.questionId));
   return group?.sessionFamily||q.conceptId;
  }))].filter(family=>!p.creditedFamilies.includes(family)):null;
  const credit=recoveredFamilies?.length??correctItems.length;
  return {...p,recoveryCorrect:Math.min(p.remainingCredit,credit),progress:p.originalCorrect+Math.min(p.remainingCredit,credit),
   ...(recoveredFamilies?{recoveredFamilies}: {})};
 });
 const recoveryCorrect=parts.reduce((n,p)=>n+p.recoveryCorrect,0),progress=record.originalCorrect+recoveryCorrect;
 const extraSubmitted=Math.min(5,plan.items.filter(q=>q.purpose==='extra-practice'&&first.get(slotOf(q))?.independent===true).length);
 const remainingItems=plan.items.filter(q=>(q.purpose!=='extra-practice'||recoveryClock.extras(date))&&!first.has(slotOf(q))).map(slotOf);
 const target=originalTask.target,complete=progress===target&&extraSubmitted>=recoveryClock.extras(date);
 return {eligible:true,record,parts,originalCorrect:record.originalCorrect,recoveryCorrect,progress,target,
   extraSubmitted,extraRequired:recoveryClock.extras(date),remainingItems,complete,exhausted:remainingItems.length===0&&!complete};
}


// The archive may restore a previously completed plan after the 72-hour
// window closes, but scoring still considers ONLY events from that window.
// Incomplete sessions never write partial marks into the original baseline;
// completion depends on the original target only.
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
  const lastDay=recoveryClock.lastDay(date);
  const through=today<lastDay?today:lastDay;
  const score=scorePinnedV3Recovery({state:{...state,dailyLog:result},date,today:through,taskId,storage});
  if(!score.eligible||!score.complete)continue;
  result=projectCompletion(result,date,taskId,score,{target:score.target,
   original:score.originalCorrect,correct:score.recoveryCorrect});
 }
 return result;
}

// Append only the remaining deficits, never replace a first answer.
export function extendPinnedV3Recovery(input={}){
 const {state={},date,today,taskId,storage,now}=input;
 if(!recoveryClock.inWindow(today,date,now)||londonDay(now)!==today)return fail('outside-window');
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
 const mixed=mixedDailyTask(originalTask);
 const versioned=mixed||originalTask?.approvedSlotVersion===1||originalTask?.approvedReviewSlotVersion===1||originalTask?.approvedLanguageSlotVersion===1;
 // Existing allocated presentations may be retried only within this task.
 // Other dated tasks and other Recovery plans remain hard reservations.
 const others=[...(state.daily||[]),...Object.entries(state.dailyLog||{}).filter(([d])=>d>=date&&d<=today).flatMap(([,row])=>row?.tasks||[])].filter(t=>!(t.id===taskId&&t.planDate===date));
 const otherIds=new Set([...reserved.map(q=>q.questionId),...others.flatMap(t=>[...(t.approvedQuestionIds||[]),...['latin','french'].flatMap(x=>t.languageSplit?.[x]?.approvedQuestionIds||[])])]);
 const otherConcepts=new Set([...reserved.map(q=>q.conceptId),...others.flatMap(t=>[...Object.values(t.approvedConceptByQuestion||{}),...['latin','french'].flatMap(x=>Object.values(t.languageSplit?.[x]?.approvedConceptByQuestion||{}))])]);
 for(const e of state.formalAttemptLog||[]){if(e?.formal===true&&!e.repair&&e.day>=date&&e.day<=today&&londonDay(e.at)===e.day&&e.dailyTaskId&&!(e.dailyTaskId===taskId&&(e.recoveryFor===date||(!e.recoveryFor&&e.day===date))))otherIds.add(baseId(e.questionId));}
 for(const part of record.scope){
  const historical=tasksFor(state,date,taskId)[0];
  const entry=mixed?subjectDailyEntry(part.subject,part.year,part.mode):(part.year===8?manifest.languageGrammar[part.subject]:manifest.year9Standard).find(t=>t.subject===part.subject&&Number(t.year)===part.year&&t.topicId===part.topicId&&
   (historical?.scienceStandardB===true?t.releaseId===historical.scienceReleaseId:true));
  if(!entry)return fail('unapproved-saved-part');
  const byId=new Map(entry.concepts.flatMap(g=>g.ids.map(id=>[id,g.conceptId])));
  for(const id of reservedIds){const c=byId.get(id);if(c)used.add(c)}
  for(const e of state.formalAttemptLog||[]){
   if(e?.subject!==part.subject||e.topicId!==part.topicId||e.formal!==true||e.repair===true||e.day<date||e.day>today||londonDay(e.at)!==e.day)continue;
   const c=byId.get(baseId(e.questionId));if(c)used.add(c);
  }
  const result=score.parts.find(p=>p.subject===part.subject&&p.topicId===part.topicId);
  const progress=result.progress;
  const credited=new Set([...(result.creditedFamilies||[]),...(result.recoveredFamilies||[])]);
  const safeGroups=entry.concepts.filter(group=>!credited.has(group.sessionFamily||group.conceptId));
  pools.push({part,groups:safeGroups,missing:part.target-progress});
 }
 const take=(pool,purpose)=>{
  const p=pool.part,prior=[...plan.items,...additions];
  let g=pool.groups.find(g=>!used.has(g.conceptId)),questionId=g?.ids[0];
  if(!g&&!versioned){g=pool.groups.find(g=>!prior.some(q=>q.conceptId===g.conceptId));questionId=g?.ids[0];}
  if(!g&&versioned){
   const candidates=pool.groups.flatMap(g=>g.ids.map(id=>({g,id,count:prior.filter(q=>q.questionId===id).length})));
   candidates.sort((a,b)=>a.count-b.count||a.id.localeCompare(b.id));
   const chosen=candidates.find(x=>x.id!==prior.at(-1)?.questionId)||candidates[0];
   if(chosen){g=chosen.g;questionId=chosen.id;}
  }
  if(!g)return false;
  used.add(g.conceptId);
  const n=prior.filter(q=>q.questionId===questionId).length+1;
  additions.push({questionId,conceptId:g.conceptId,subject:p.subject,year:p.year,topicId:mixed?g.topicId:p.topicId,purpose,allocatedAt:now,...(versioned?{presentation:n,repeated:n>1,slotId:n===1?questionId:questionId+'#'+n}:{})});return true;
 };
 for(const pool of pools)for(let i=0;i<pool.missing;i++)if(!take(pool,'missing-credit'))return fail('insufficient-fresh-approved-retry-supply');
 for(let i=score.extraSubmitted;i<recoveryClock.extras(date);i++)if(!pools.some(pool=>take(pool,'extra-practice')))return fail('insufficient-fresh-approved-retry-supply');
 const next={...record,allocation:{...plan,items:[...plan.items,...additions]}};
 const checked=validate(next,state,date,today,taskId);if(!checked.eligible)return checked;

 const error=savePlan({storage,read,name:V3_PINNED_RECOVERY_KEY,prior:all,key:key(date,taskId),record:next,error:'plan-retry',quota:true});
 if(error)return error;
 return {...checked,added:additions.length};
}
