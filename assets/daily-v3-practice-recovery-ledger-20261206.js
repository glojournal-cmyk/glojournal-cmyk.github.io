import {recoveryScope} from './academic-registry.js?runtime=3d252bedc0210001';
import {availablePracticeFamilies,reservedFamilies} from './recovery-cross-plan-reservations-20261206.js?runtime=3d252bedc0210001';
import {fail,planKey as key,savePlan,projectCompletion} from './recovery-core.js?runtime=3d252bedc0210001';
import * as recoveryClock from './recovery-policy.js';
import {reservedAcademicRecoveryItems,academicRecoveryReservationConflict} from './recovery-cross-plan-reservations-20261206.js?runtime=3d252bedc0210001';
// Immutable non-pinned V3 Recovery plan, independent first-mark evidence,
// and dated completion. Never awards mastery, XP, MP or today's credit.
import {planV3PracticeRecovery} from './daily-v3-practice-recovery-plan-20261206.js?runtime=3d252bedc0210001';
import {allocateApprovedSlots} from './approved-repetition-20261206.js?runtime=3d252bedc0210001';
import {evaluateV3PracticeRecovery} from './daily-v3-recovery-evidence-candidate.js?runtime=3d252bedc0210001';
import {V3_PINNED_RECOVERY_KEY} from './daily-v3-pinned-recovery-ledger-20261206.js?runtime=3d252bedc0210001';
export const V3_PRACTICE_RECOVERY_KEY='lux-v3-practice-recovery-plans-v1';
const dayOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const age=(a,b)=>dayOk(a)&&dayOk(b)?(Date.parse(a+'T12:00:00Z')-Date.parse(b+'T12:00:00Z'))/86400000:NaN;
const londonDay=stamp=>{
 if(typeof stamp!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(stamp)||!Number.isFinite(Date.parse(stamp)))return null;
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(stamp)).map(x=>[x.type,x.value]));
 return [p.year,p.month,p.day].join('-');
};
const baseId=id=>String(id||'').split('@')[0];
const clone=x=>JSON.parse(JSON.stringify(x));
function read(storage,k=V3_PRACTICE_RECOVERY_KEY){
 try{const raw=storage.getItem(k),data=raw===null?{}:JSON.parse(raw);return data&&typeof data==='object'&&!Array.isArray(data)?data:null}catch{return null}
}
function validate(record,{state={},date,today,taskId}){
 try{
  if(!record||record.version!==1||record.date!==date||record.taskId!==taskId||
    !recoveryClock.inWindow(record.createdOn,date,record.createdAt)||record.createdOn>today||londonDay(record.createdAt)!==record.createdOn)return fail('invalid-saved-practice-plan');
  const originalJournal=(state.formalAttemptLog||[]).filter(e=>e?.day===date&&!e.recoveryFor);
  const originalState={...state,formalAttemptLog:originalJournal};
  const {topics}=recoveryScope(date,today,state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId));
  const proof=evaluateV3PracticeRecovery({state:originalState,date,today,taskId,approvedTopics:topics});
  if(!proof.eligible)return fail(proof.reason);
  const task=state.dailyLog[date].tasks.find(t=>t.id===taskId),p=record.allocation;
  const topic=topics.find(t=>t.topicId===task.assignedTopic&&t.subject===task.assignedSubject&&Number(t.year)===Number(task.assignedYear));
  const mode=new URL(task.href,'https://local.invalid').searchParams.get('mode');
  if(record.href!==task.href||!p||p.date!==date||p.today!==record.createdOn||p.taskId!==taskId||p.subject!==topic.subject||p.year!==Number(topic.year)||p.topicId!==topic.topicId||
    p.mode!==mode||p.target!==Number(task.target)||p.originalCorrect!==proof.originalCorrect||p.remainingCredit!==p.target-proof.originalCorrect||![5,recoveryClock.extras(date)].includes(p.extraItems)||
    !Array.isArray(p.items)||p.items.length<p.remainingCredit+p.extraItems||
    p.originalSlotVersion!==proof.originalSlotVersion||p.originalAssignmentSignature!==proof.originalAssignmentSignature)return fail('original-practice-assignment-changed');
  const byId=new Map(topic.concepts.flatMap(g=>g.ids.map(id=>[id,g.conceptId])));
  const attempted=new Set(),correct=new Set(),ids=new Set(),concepts=new Set(),slots=new Set();
  for(const e of originalJournal){
   if(e?.formal!==true||e.repair===true||e.subject!==p.subject||e.topicId!==p.topicId||Number(e.year)!==p.year||londonDay(e.at)!==date)continue;
   const c=byId.get(baseId(e.questionId));if(!c)continue;attempted.add(c);
   if(e.dailyTaskId===taskId&&e.correct===true&&e.assisted!==true&&e.hintUsed!==true&&e.scaffolded!==true)correct.add(c);
  }
  if(JSON.stringify([...correct].sort())!==JSON.stringify(p.originalConcepts))return fail('original-practice-concepts-changed');
  const initial=p.items.slice(0,p.remainingCredit+p.extraItems),retries=p.items.slice(initial.length);
  if(initial.some(q=>q?.allocatedAt!==undefined)||retries.some(q=>!q||londonDay(q.allocatedAt)===null||
    !recoveryClock.inWindow(londonDay(q.allocatedAt),date,q.allocatedAt)||londonDay(q.allocatedAt)>today||Date.parse(q.allocatedAt)<Date.parse(record.createdAt)))
   return fail('invalid-retry-allocation-time');
  for(const q of p.items){
   const slot=q.slotId||q.questionId;
   if(!q||q.subject!==p.subject||q.year!==p.year||q.topicId!==p.topicId||byId.get(q.questionId)!==q.conceptId||
    slots.has(slot)||!['missing-credit','extra-practice'].includes(q.purpose))return fail('invalid-saved-practice-item');
   if(topic.recognitionOnly&&(q.repeated||slot!==q.questionId||q.presentation!==1))return fail('invalid-saved-practice-item');
   if(!q.repeated&&(ids.has(q.questionId)||concepts.has(q.conceptId)||attempted.has(q.conceptId)))return fail('invalid-saved-practice-item');
   slots.add(slot);
   if(!q.repeated){ids.add(q.questionId);concepts.add(q.conceptId)}
  }
  if(initial.filter(q=>q.purpose==='missing-credit').length!==p.remainingCredit||initial.filter(q=>q.purpose==='extra-practice').length!==p.extraItems)return fail('invalid-saved-practice-quota');
  return {eligible:true,record:clone(record)};
 }catch{return fail('invalid-saved-practice-plan')}
}
export function prepareV3PracticeRecovery(input={}){
 const {state={},date,today,taskId,storage,now}=input;
 if(!recoveryClock.inWindow(today,date,now)||londonDay(now)!==today)return fail('outside-window');
 const all=read(storage),pinned=read(storage,V3_PINNED_RECOVERY_KEY);
 if(!all||!pinned)return fail('practice-plan-storage-unavailable');
 const k=key(date,taskId);
 if(Object.hasOwn(all,k)){
  const checked=validate(all[k],input);if(!checked.eligible)return checked;
  try{if(academicRecoveryReservationConflict(checked.record.allocation.items,reservedAcademicRecoveryItems({storage,date,taskId,ownKey:V3_PRACTICE_RECOVERY_KEY})))return fail('conflicting-recovery-reservation')}
  catch{return fail('practice-plan-reservation-unavailable')}
  return checked;
 }
 const allocation=planV3PracticeRecovery(input);
 if(!allocation.eligible)return allocation;
 const task=state.dailyLog[date].tasks.find(t=>t.id===taskId);
 const record={version:1,date,taskId,createdOn:today,createdAt:now,href:task.href,allocation};
 const checked=validate(record,input);if(!checked.eligible)return checked;
 try{if(academicRecoveryReservationConflict(record.allocation.items,reservedAcademicRecoveryItems({storage,date,taskId,ownKey:V3_PRACTICE_RECOVERY_KEY})))return fail('conflicting-recovery-reservation')}
 catch{return fail('practice-plan-reservation-unavailable')}
 const error=savePlan({storage,read,name:V3_PRACTICE_RECOVERY_KEY,prior:all,key:k,record:record,error:'practice-plan',quota:true});
 if(error)return error;
 return checked;
}
export function scoreV3PracticeRecovery(input={}){
 const {state={},date,today,taskId,storage}=input;
 if(!recoveryClock.inWindow(today,date))return fail('outside-window');
 const all=read(storage);if(!all)return fail('practice-plan-storage-unavailable');
 const checked=validate(all[key(date,taskId)],input);if(!checked.eligible)return checked;
 const record=checked.record,p=record.allocation,topic=recoveryScope(date,today,state.dailyLog[date].tasks.find(t=>t.id===taskId)).topics.find(t=>t.topicId===p.topicId&&t.subject===p.subject&&Number(t.year)===p.year);
 try{
  if(academicRecoveryReservationConflict(p.items,reservedAcademicRecoveryItems({storage,date,today,taskId,ownKey:V3_PRACTICE_RECOVERY_KEY})))
   return fail('conflicting-recovery-reservation');
 }catch{return fail('practice-plan-reservation-unavailable')}
 const byId=new Map(topic.concepts.flatMap(g=>g.ids.map(id=>[id,g.conceptId])));
 const slotOf=q=>q.slotId||q.questionId;
 const pins=new Map(p.items.map(q=>[slotOf(q),q]));
 const first=new Map(),conflicts=new Set();
 for(const e of state.formalAttemptLog||[]){
  if(e?.formal!==true||e.repair===true||e.subject!==p.subject||e.topicId!==p.topicId||Number(e.year)!==p.year||
   !recoveryClock.inWindow(e.day,date,e.at)||e.day>today||londonDay(e.at)!==e.day||Date.parse(e.at)<Date.parse(record.createdAt))continue;
  const c=byId.get(baseId(e.questionId));if(!c)continue;
  if(e.dailyTaskId&&(e.dailyTaskId!==taskId||e.recoveryFor!==date)){conflicts.add(c);continue}
  const owners=p.items.filter(q=>q.conceptId===c&&(q.questionId===baseId(e.questionId)));
  const slot=e.slotId&&pins.has(e.slotId)?e.slotId:owners.length===1?slotOf(owners[0]):null;
  const q=slot?pins.get(slot):null;
  if(!q||q.questionId!==baseId(e.questionId)||q.conceptId!==c||e.dailyTaskId!==taskId||e.recoveryFor!==date||e.mode!==p.mode||typeof e.correct!=='boolean'||!e.attemptId||
    (p.originalSlotVersion===1&&(e.slotId!==slot||e.attemptId!==['v3-pinned-recovery',date,taskId,slot].join(':')))||
    Date.parse(e.at)<Date.parse(q.allocatedAt||record.createdAt))continue;
  const independent=e.assisted!==true&&e.hintUsed!==true&&e.scaffolded!==true;
  const mark={time:Date.parse(e.at),correct:e.correct===true&&independent,independent,id:e.attemptId};
  const prior=first.get(slot);
  if(!prior||mark.time<prior.time)first.set(slot,mark);
  else if(mark.time===prior.time&&(mark.id!==prior.id||mark.correct!==prior.correct||mark.independent!==prior.independent))first.set(slot,{time:mark.time,correct:false,independent:false,id:null});
 }
 for(const q of p.items)if(conflicts.has(q.conceptId)&&(p.originalSlotVersion===1||!q.repeated))first.set(slotOf(q),{correct:false,independent:false,conflict:true});
 const recoveryCorrect=Math.min(p.remainingCredit,p.items.filter(q=>q.purpose==='missing-credit'&&first.get(slotOf(q))?.correct).length);
 const progress=p.originalCorrect+recoveryCorrect,extraSubmitted=Math.min(5,p.items.filter(q=>q.purpose==='extra-practice'&&first.get(slotOf(q))?.independent).length);
 const conceptsCovered=[...new Set(p.items.filter(q=>first.get(slotOf(q))?.correct).map(q=>q.conceptId))];
 const remainingItems=p.items.filter(q=>(q.purpose!=='extra-practice'||recoveryClock.extras(date))&&!first.has(slotOf(q))).map(slotOf);
 const complete=progress===p.target&&extraSubmitted>=recoveryClock.extras(date);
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
  const last=recoveryClock.lastDay(date);
  const score=scoreV3PracticeRecovery({state:{...state,dailyLog:next},date,today:today<last?today:last,taskId,storage});
  if(!score.eligible||!score.complete)continue;
  next=projectCompletion(next,date,taskId,score,{target:score.target,
   original:score.record.allocation.originalCorrect,correct:score.recoveryCorrect});
 }
 return next;
}

// Append fresh, independently approved concepts ONLY after every previously
// assigned item has a first mark (or a conflicting credit that blocks it).
// Never erase the original allocation or change a marked answer. A retry
// fills only the remaining deficits; the five extras are not credit.
export function extendV3PracticeRecovery(input={}){
 const {state={},date,today,taskId,storage,now}=input;
 if(!recoveryClock.inWindow(today,date,now)||londonDay(now)!==today)return fail('outside-window');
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
 const topic=recoveryScope(date,today,state.dailyLog[date].tasks.find(t=>t.id===taskId)).topics.find(t=>t.topicId===p.topicId&&t.subject===p.subject&&Number(t.year)===p.year);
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
 const missing=p.target-score.progress,extras=Math.max(0,recoveryClock.extras(date)-score.extraSubmitted);
 if(!topic.concepts.length)return fail('insufficient-approved-concepts');
 const priorSlots=new Set(p.items.map(q=>q.slotId||q.questionId));
 const counts=new Map();
 for(const q of p.items)counts.set(q.questionId,(counts.get(q.questionId)||0)+1);
 const {reservedIds,reservedConcepts}=reservedFamilies(others.filter(t=>t.id!==taskId||t.planDate!==date),reserved);
 for(const e of state.formalAttemptLog||[]){
  if(e?.formal!==true||e.repair===true||!e.dailyTaskId||e.day<date||e.day>today||
     (e.dailyTaskId===taskId&&(e.recoveryFor===date||e.day===date&&!e.recoveryFor)))continue;
  reservedIds.add(baseId(e.questionId));
  const c=byId.get(baseId(e.questionId));if(c)reservedConcepts.add(c);
 }
 const candidates=availablePracticeFamilies(topic,reservedIds,reservedConcepts,used,g=>counts.get(g.ids[0]));
 const supply=topic.recognitionOnly?candidates.filter(q=>!used.has(q.conceptId)):candidates;
 if(topic.recognitionOnly&&supply.length<missing+extras)return fail('insufficient-approved-concepts');
 const additions=(allocateApprovedSlots(supply,missing+extras,{distinct:topic.recognitionOnly})||[]).map((g,i)=>{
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
 const error=savePlan({storage,read,name:V3_PRACTICE_RECOVERY_KEY,prior:all,key:key(date,taskId),record:next,error:'practice-retry',quota:false});
 if(error)return error;
 return {...verified,added:additions.length};
}
