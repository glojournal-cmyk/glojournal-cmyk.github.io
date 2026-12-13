import {reservedAcademicRecoveryItems,academicRecoveryReservationConflict} from './recovery-cross-plan-reservations-20261206.js';
// Immutable non-pinned V3 Recovery plan, independent first-mark evidence,
// and dated completion. Never awards mastery, XP, MP or today's credit.
import {approvedPracticeRecoveryTopics,planV3PracticeRecovery,practiceRecoveryTopic,blockedPracticeFamilies} from './daily-v3-practice-recovery-plan-20261206.js';
import {allocateApprovedSlots} from './approved-repetition-20261206.js';
import {evaluateV3PracticeRecovery} from './daily-v3-recovery-evidence-candidate.js';
import {V3_PINNED_RECOVERY_KEY} from './daily-v3-pinned-recovery-ledger-20261206.js';
export const V3_PRACTICE_RECOVERY_KEY='lux-v3-practice-recovery-plans-v1';
const fail=reason=>({eligible:false,reason,complete:false});
const dayOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const age=(a,b)=>dayOk(a)&&dayOk(b)?(Date.parse(a+'T12:00:00Z')-Date.parse(b+'T12:00:00Z'))/86400000:NaN;
const londonDay=stamp=>{
 if(typeof stamp!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(stamp)||!Number.isFinite(Date.parse(stamp)))return null;
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(stamp)).map(x=>[x.type,x.value]));
 return [p.year,p.month,p.day].join('-');
};
const baseId=id=>String(id||'').split('@')[0];
const key=(date,taskId)=>date+'|'+taskId;
const clone=x=>JSON.parse(JSON.stringify(x));
function read(storage,k=V3_PRACTICE_RECOVERY_KEY){
 try{const raw=storage.getItem(k),data=raw===null?{}:JSON.parse(raw);return data&&typeof data==='object'&&!Array.isArray(data)?data:null}catch{return null}
}
function validate(record,{state={},date,today,taskId}){
 try{
  if(!record||record.version!==1||record.date!==date||record.taskId!==taskId||
    ![1,2].includes(age(record.createdOn,date))||record.createdOn>today||londonDay(record.createdAt)!==record.createdOn)return fail('invalid-saved-practice-plan');
  const originalJournal=(state.formalAttemptLog||[]).filter(e=>e?.day===date&&!e.recoveryFor);
  const originalState={...state,formalAttemptLog:originalJournal};
  const proof=evaluateV3PracticeRecovery({state:originalState,date,today,taskId,approvedTopics:approvedPracticeRecoveryTopics});
  if(!proof.eligible)return fail(proof.reason);
  const task=state.dailyLog[date].tasks.find(t=>t.id===taskId),p=record.allocation;
  const topic=practiceRecoveryTopic(task,date);
  if(!topic)return fail('unapproved-topic');
  const mode=new URL(task.href,'https://local.invalid').searchParams.get('mode');
  if(record.href!==task.href||!p||p.date!==date||p.today!==record.createdOn||p.taskId!==taskId||p.subject!==topic.subject||p.year!==Number(topic.year)||p.topicId!==topic.topicId||
    p.mode!==mode||p.target!==Number(task.target)||p.originalCorrect!==proof.originalCorrect||p.remainingCredit!==p.target-proof.originalCorrect||p.extraItems!==5||
    !Array.isArray(p.items)||p.items.length<p.remainingCredit+5||
    p.originalSlotVersion!==proof.originalSlotVersion||p.originalAssignmentSignature!==proof.originalAssignmentSignature)return fail('original-practice-assignment-changed');
  const byId=new Map(topic.concepts.flatMap(g=>g.ids.map(id=>[id,g.conceptId])));
  const attempted=new Set(),correct=new Set(),ids=new Set(),concepts=new Set(),slots=new Set();
  for(const e of originalJournal){
   if(e?.formal!==true||e.repair===true||e.subject!==p.subject||e.topicId!==p.topicId||Number(e.year)!==p.year||londonDay(e.at)!==date)continue;
   const c=byId.get(baseId(e.questionId));if(!c)continue;attempted.add(c);
   if(e.dailyTaskId===taskId&&e.correct===true&&e.assisted!==true&&e.hintUsed!==true&&e.scaffolded!==true)correct.add(c);
  }
  if(JSON.stringify([...correct].sort())!==JSON.stringify(p.originalConcepts))return fail('original-practice-concepts-changed');
  const initial=p.items.slice(0,p.remainingCredit+5),retries=p.items.slice(initial.length);
  if(initial.some(q=>q?.allocatedAt!==undefined)||retries.some(q=>!q||londonDay(q.allocatedAt)===null||
    ![1,2].includes(age(londonDay(q.allocatedAt),date))||londonDay(q.allocatedAt)>today||Date.parse(q.allocatedAt)<Date.parse(record.createdAt)))
   return fail('invalid-retry-allocation-time');
  for(const q of p.items){
   const slot=q.slotId||q.questionId;
   if(!q||q.subject!==p.subject||q.year!==p.year||q.topicId!==p.topicId||byId.get(q.questionId)!==q.conceptId||
    slots.has(slot)||!['missing-credit','extra-practice'].includes(q.purpose))return fail('invalid-saved-practice-item');
   if(!q.repeated&&(ids.has(q.questionId)||concepts.has(q.conceptId)||attempted.has(q.conceptId)))return fail('invalid-saved-practice-item');
   slots.add(slot);
   if(!q.repeated){ids.add(q.questionId);concepts.add(q.conceptId)}
  }
  if(initial.filter(q=>q.purpose==='missing-credit').length!==p.remainingCredit||initial.filter(q=>q.purpose==='extra-practice').length!==5)return fail('invalid-saved-practice-quota');
  return {eligible:true,record:clone(record)};
 }catch{return fail('invalid-saved-practice-plan')}
}
export function prepareV3PracticeRecovery(input={}){
 const {state={},date,today,taskId,storage,now}=input;
 if(![1,2].includes(age(today,date))||londonDay(now)!==today)return fail('outside-window');
 const all=read(storage),pinned=read(storage,V3_PINNED_RECOVERY_KEY);
 if(!all||!pinned)return fail('practice-plan-storage-unavailable');
 const k=key(date,taskId);
 if(Object.hasOwn(all,k)){
  const checked=validate(all[k],input);if(!checked.eligible)return checked;
  try{if(academicRecoveryReservationConflict(checked.record.allocation.items,reservedAcademicRecoveryItems({storage,date,taskId,ownKey:V3_PRACTICE_RECOVERY_KEY})))return fail('conflicting-recovery-reservation')}
  catch{return fail('practice-plan-reservation-unavailable')}
  return checked;
 }
 let reservedItems;
 try{reservedItems=reservedAcademicRecoveryItems({storage,date,taskId,ownKey:V3_PRACTICE_RECOVERY_KEY})}
 catch{return fail('practice-plan-reservation-unavailable')}
 const allocation=planV3PracticeRecovery({...input,reservedItems});
 if(!allocation.eligible)return allocation;
 const task=state.dailyLog[date].tasks.find(t=>t.id===taskId);
 const record={version:1,date,taskId,createdOn:today,createdAt:now,href:task.href,allocation};
 const checked=validate(record,input);if(!checked.eligible)return checked;
 try{if(academicRecoveryReservationConflict(record.allocation.items,reservedAcademicRecoveryItems({storage,date,taskId,ownKey:V3_PRACTICE_RECOVERY_KEY})))return fail('conflicting-recovery-reservation')}
 catch{return fail('practice-plan-reservation-unavailable')}
 const payload=JSON.stringify({...all,[k]:record});
 try{if(JSON.stringify(read(storage))!==JSON.stringify(all))return fail('plan-changed-reopen');
  storage.setItem(V3_PRACTICE_RECOVERY_KEY,payload);if(storage.getItem(V3_PRACTICE_RECOVERY_KEY)!==payload)return fail('practice-plan-write-not-verified')}
 catch{return fail('practice-plan-write-failed')}
 return checked;
}
export function scoreV3PracticeRecovery(input={}){
 const {state={},date,today,taskId,storage}=input;
 if(![1,2].includes(age(today,date)))return fail('outside-window');
 const all=read(storage);if(!all)return fail('practice-plan-storage-unavailable');
 const checked=validate(all[key(date,taskId)],input);if(!checked.eligible)return checked;
 const record=checked.record,p=record.allocation,topic=practiceRecoveryTopic(state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId),date);
 try{
  if(academicRecoveryReservationConflict(p.items,reservedAcademicRecoveryItems({storage,date,today,taskId,ownKey:V3_PRACTICE_RECOVERY_KEY})))
   return fail('conflicting-recovery-reservation');
 }catch{return fail('practice-plan-reservation-unavailable')}
 const byId=new Map(topic.concepts.flatMap(g=>g.ids.map(id=>[id,g.conceptId])));
 const slotOf=q=>q.slotId||q.questionId;
 const pins=new Map(p.items.map(q=>[slotOf(q),q]));
 const first=new Map(),conflicts=new Set();
 const originalTask=state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
 const versionedMastery=originalTask?.approvedMasteryPracticeVersion===1||originalTask?.approvedRetentionSlotVersion===1;
 if(versionedMastery){
  const reservedIds=new Set(),reservedConcepts=new Set();
  for(const e of state.formalAttemptLog||[]){
   if(e?.formal!==true||e.repair||!e.dailyTaskId||e.day<date||e.day>today||londonDay(e.at)!==e.day||
      (e.dailyTaskId===taskId&&(e.recoveryFor===date||e.day===date&&!e.recoveryFor)))continue;
   reservedIds.add(baseId(e.questionId));if(e.conceptId)reservedConcepts.add(e.conceptId);
  }
  const held=blockedPracticeFamilies(topic,reservedIds,reservedConcepts);
  for(const g of topic.concepts)if(held.has(g.sessionFamily||g.conceptId))conflicts.add(g.conceptId);
 }
 for(const e of state.formalAttemptLog||[]){
  if(e?.formal!==true||e.repair===true||e.subject!==p.subject||e.topicId!==p.topicId||Number(e.year)!==p.year||
   ![1,2].includes(age(e.day,date))||e.day>today||londonDay(e.at)!==e.day||Date.parse(e.at)<Date.parse(record.createdAt))continue;
  const c=byId.get(baseId(e.questionId));if(!c)continue;
  if(e.dailyTaskId&&(e.dailyTaskId!==taskId||e.recoveryFor!==date)){conflicts.add(c);continue}
  const owners=p.items.filter(q=>q.conceptId===c&&(q.questionId===baseId(e.questionId)));
  const slot=e.slotId&&pins.has(e.slotId)?e.slotId:owners.length===1?slotOf(owners[0]):null;
  const q=slot?pins.get(slot):null;
  if(!q||q.questionId!==baseId(e.questionId)||q.conceptId!==c||e.dailyTaskId!==taskId||e.recoveryFor!==date||e.mode!==p.mode||typeof e.correct!=='boolean'||!e.attemptId||
    (p.originalSlotVersion===1&&(e.slotId!==slot||e.attemptId!==['v3-pinned-recovery',date,taskId,slot].join(':')))||
    Date.parse(e.at)<Date.parse(q.allocatedAt||record.createdAt))continue;
  const independent=versionedMastery?e.assisted===false&&e.hintUsed===false&&e.scaffolded===false:e.assisted!==true&&e.hintUsed!==true&&e.scaffolded!==true;
  const mark={time:Date.parse(e.at),correct:e.correct===true&&independent,independent,id:e.attemptId};
  const prior=first.get(slot);
  if(!prior||mark.time<prior.time)first.set(slot,mark);
  else if(mark.time===prior.time&&(mark.id!==prior.id||mark.correct!==prior.correct||mark.independent!==prior.independent))first.set(slot,{time:mark.time,correct:false,independent:false,id:null});
 }
 for(const q of p.items)if(conflicts.has(q.conceptId)&&(p.originalSlotVersion===1||!q.repeated))first.set(slotOf(q),{correct:false,independent:false,conflict:true});
 const recoveryCorrect=Math.min(p.remainingCredit,p.items.filter(q=>q.purpose==='missing-credit'&&first.get(slotOf(q))?.correct).length);
 const progress=p.originalCorrect+recoveryCorrect,extraSubmitted=Math.min(5,p.items.filter(q=>q.purpose==='extra-practice'&&first.get(slotOf(q))?.independent).length);
 const conceptsCovered=[...new Set(p.items.filter(q=>first.get(slotOf(q))?.correct).map(q=>q.conceptId))];
 const remainingItems=p.items.filter(q=>!first.has(slotOf(q))).map(slotOf);
 const complete=progress===p.target&&extraSubmitted===5;
 return {eligible:true,record,progress,target:p.target,recoveryCorrect,extraSubmitted,remainingItems,complete,exhausted:!complete&&!remainingItems.length,masteryAwarded:false,conceptsCovered};
}
export function reconcileV3PracticeRecoveryHistory({state={},history=state.dailyLog,today,storage}={}){
 if(!dayOk(today)||!history)return history;
 const all=read(storage);if(!all)return history;
 let next=history;
 for(const [k,record] of Object.entries(all)){
  const date=record?.date,taskId=record?.taskId;
  if(!dayOk(date)||age(today,date)<1||k!==key(date,taskId))continue;
  const row=next[date],task=row?.tasks?.find(t=>t.id===taskId);if(!task||task.done===true)continue;
  const last=new Date(Date.parse(date+'T12:00:00Z')+172800000).toISOString().slice(0,10);
  const score=scoreV3PracticeRecovery({state:{...state,dailyLog:next},date,today:today<last?today:last,taskId,storage});
  if(!score.eligible||!score.complete)continue;
  const tasks=row.tasks.map(t=>t.id===taskId?{...t,progress:score.target,done:true,recovered:true,v3RecoveryCompleted:true,
   v3RecoveryOriginalCorrect:score.record.allocation.originalCorrect,v3RecoveryCorrect:score.recoveryCorrect,v3RecoveryExtraSubmitted:5}:t);
  const done=tasks.filter(t=>!t.supplyBlocked&&(t.id==='maths-daily'?t.done===true:t.done===true||Number(t.target)>0&&Number(t.progress)>=Number(t.target))).length;
  next={...next,[date]:{...row,tasks,done,total:tasks.length,complete:done===tasks.length}};
 }
 return next;
}

// Append fresh, independently approved concepts ONLY after every previously
// assigned item has a first mark (or a conflicting credit that blocks it).
// Never erase the original allocation or change a marked answer. A retry
// fills only the remaining deficits; the five extras are not credit.
export function extendV3PracticeRecovery(input={}){
 const {state={},date,today,taskId,storage,now}=input;
 if(![1,2].includes(age(today,date))||londonDay(now)!==today)return fail('outside-window');
 const score=scoreV3PracticeRecovery(input);
 if(!score.eligible)return score;
 if(score.complete)return fail('already-complete');
 if(!score.exhausted)return fail('finish-current-allocation-first');
 const all=read(storage);
 if(!all)return fail('practice-plan-storage-unavailable');
 let reserved;
 try{reserved=reservedAcademicRecoveryItems({storage,date,taskId,ownKey:V3_PRACTICE_RECOVERY_KEY})}
 catch{return fail('practice-plan-reservation-unavailable')}
 const record=score.record,p=record.allocation;
 const topic=practiceRecoveryTopic(state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId),date);
 const byId=new Map(topic.concepts.flatMap(g=>g.ids.map(id=>[id,g.conceptId])));
 const used=new Set(p.items.map(q=>q.conceptId));
 for(const e of state.formalAttemptLog||[]){
  if(e?.formal!==true||e.repair===true||e.subject!==p.subject||e.topicId!==p.topicId||e.day<date||e.day>today||londonDay(e.at)!==e.day)continue;
  const c=byId.get(baseId(e.questionId));if(c)used.add(c);
 }
 const others=[...(state.daily||[]),...Object.entries(state.dailyLog||{}).filter(([d])=>d>=date&&d<=today).flatMap(([,row])=>row?.tasks||[])];
 for(const t of others){
  for(const id of [...(t?.approvedQuestionIds||[]),...['latin','french'].flatMap(s=>t?.languageSplit?.[s]?.approvedQuestionIds||[])]){const c=byId.get(id);if(c)used.add(c)}
 }
 for(const q of reserved){
  used.add(q.conceptId);
  const c=byId.get(q.questionId);if(c)used.add(c);
 }
 const missing=p.target-score.progress,extras=5-score.extraSubmitted;
 if(!topic.concepts.length)return fail('insufficient-approved-concepts');
 const priorSlots=new Set(p.items.map(q=>q.slotId||q.questionId));
 const counts=new Map();
 for(const q of p.items)counts.set(q.questionId,(counts.get(q.questionId)||0)+1);
 const reservedIds=new Set(reserved.map(q=>q.questionId)),reservedConcepts=new Set(reserved.map(q=>q.conceptId));
 for(const t of others){
  if(t.id===taskId&&t.planDate===date)continue;
  for(const part of [t,...Object.values(t.languageSplit||{})]){
   for(const id of part.approvedQuestionIds||[])reservedIds.add(id);
   for(const c of Object.values(part.approvedConceptByQuestion||{}))reservedConcepts.add(c);
  }
 }
 for(const e of state.formalAttemptLog||[]){
  if(e?.formal!==true||e.repair===true||!e.dailyTaskId||e.day<date||e.day>today||
     (e.dailyTaskId===taskId&&(e.recoveryFor===date||e.day===date&&!e.recoveryFor)))continue;
  reservedIds.add(baseId(e.questionId));
  const c=byId.get(baseId(e.questionId));if(c)reservedConcepts.add(c);
 }
 if(state.dailyLog?.[date]?.tasks?.some(t=>t.id===taskId&&(t.approvedMasteryPracticeVersion===1||t.approvedRetentionSlotVersion===1))){
  for(const t of others)if(!(t.id===taskId&&t.planDate===date)&&!t?.approvedQuestionIds?.length){
   const a=topic.reservationEntries?.find(e=>e.topicId===t?.assignedTopic);
   for(const g of a?.concepts||[])reservedConcepts.add(g.conceptId);
  }
 }
 const blockedFamilies=blockedPracticeFamilies(topic,reservedIds,reservedConcepts);
 const candidates=topic.concepts.filter(g=>!blockedFamilies.has(g.sessionFamily||g.conceptId)&&!reservedConcepts.has(g.conceptId)&&!g.ids.some(id=>reservedIds.has(id))).map(g=>({
  questionId:g.ids[0],conceptId:g.conceptId,subject:p.subject,year:p.year,topicId:p.topicId,
  attempts:(used.has(g.conceptId)?100000:0)+(counts.get(g.ids[0])||0)
 }));
 const additions=(allocateApprovedSlots(candidates,missing+extras)||[]).map((g,i)=>{
  let presentation=(counts.get(g.questionId)||0)+1,slotId=presentation===1?g.questionId:g.questionId+'#'+presentation;
  while(priorSlots.has(slotId)){presentation++;slotId=g.questionId+'#'+presentation}
  counts.set(g.questionId,presentation);priorSlots.add(slotId);
  return {questionId:g.questionId,slotId,repeated:presentation>1||used.has(g.conceptId),presentation,conceptId:g.conceptId,
   subject:p.subject,year:p.year,topicId:p.topicId,
   purpose:i<missing?'missing-credit':'extra-practice',allocatedAt:now};
 });
 if(additions.length!==missing+extras)return fail('insufficient-approved-concepts');
 const next={...record,allocation:{...p,items:[...p.items,...additions]}};
 const verified=validate(next,input);if(!verified.eligible)return verified;
 try{if(academicRecoveryReservationConflict(next.allocation.items,reservedAcademicRecoveryItems({storage,date,taskId,ownKey:V3_PRACTICE_RECOVERY_KEY})))return fail('conflicting-recovery-reservation')}
 catch{return fail('practice-plan-reservation-unavailable')}
 const payload=JSON.stringify({...all,[key(date,taskId)]:next});
 try{if(JSON.stringify(read(storage))!==JSON.stringify(all))return fail('plan-changed-reopen');
  storage.setItem(V3_PRACTICE_RECOVERY_KEY,payload);if(storage.getItem(V3_PRACTICE_RECOVERY_KEY)!==payload)return fail('practice-retry-write-not-verified')}
 catch{return fail('practice-retry-write-failed')}
 return {...verified,added:additions.length};
}
