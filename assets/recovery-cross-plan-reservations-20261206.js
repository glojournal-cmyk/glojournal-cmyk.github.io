import * as recoveryClock from './recovery-policy.js';
import {year8SupplyGroups} from './year8-question-supply-manifest-20261111.js';
// Shared reservation boundary for both V3 academic practice ledgers.
// Plans from overlapping recovery dates must not reserve the same
// approved question or concept, even before any answer has been marked.
export const ACADEMIC_RECOVERY_KEYS=Object.freeze([
 'lux-v3-pinned-recovery-plans-v1','lux-v3-practice-recovery-plans-v1'
]);
const day=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const distance=(a,b)=>Math.abs(Date.parse(a+'T12:00:00Z')-Date.parse(b+'T12:00:00Z'))/86400000;
export function reservedAcademicRecoveryItems({storage,date,taskId,ownKey,preview=false}={}){
 if(!day(date)||!ACADEMIC_RECOVERY_KEYS.includes(ownKey))throw Error('invalid-reservation-scope');
 const reserved=[];
 for(const k of ACADEMIC_RECOVERY_KEYS){
  const raw=storage.getItem(k),map=raw===null?{}:JSON.parse(raw);
  if(!map||typeof map!=='object'||Array.isArray(map))throw Error('invalid-recovery-reservation-map');
  for(const [id,record] of Object.entries(map)){
   if(day(record?.date)&&!recoveryClock.intersects(record.date,date)){if(!preview&&!record.createdOn)recoveryClock.quarantine(k,id);continue}
   if(!record||!day(record.date)||typeof record.taskId!=='string'||id!==record.date+'|'+record.taskId)throw Error('invalid-recovery-reservation-record');
   if(!recoveryClock.intersects(record.date,date)||(k===ownKey&&record.date===date&&record.taskId===taskId))continue;
   const items=record.allocation?.items;
   if(!Array.isArray(items)||!items.length||items.some(q=>!q||typeof q.questionId!=='string'||!q.questionId||typeof q.conceptId!=='string'||!q.conceptId))
    throw Error('invalid-recovery-reservation-items');
   reserved.push(...items);
  }
 }
 return reserved;
}
export function academicRecoveryReservationConflict(items,otherItems){
 const ids=new Set(otherItems.map(q=>q.questionId)),concepts=new Set(otherItems.map(q=>q.conceptId));
 return items.some(q=>ids.has(q.questionId)||concepts.has(q.conceptId));
}

// Current Daily only: an allocation created in the still-open 72-hour
// window owns its concepts. A completed historical allocation still keeps
// its reservation until the window ends. This is read-only.
export function currentDailyRecoveryReservations(storage,today,scope){
 const ids=new Set(),concepts=new Set(),vocab=new Set(),topics=new Set();
 if(!day(today)||today<'2026-12-06')return {ready:true,ids,concepts,vocab};
 try{
  for(const k of [...ACADEMIC_RECOVERY_KEYS,'lux-v3-vocab-recovery-plans-v1']){
   const isVocab=k==='lux-v3-vocab-recovery-plans-v1';
   const skipInvalidVocab=isVocab&&scope==='academic';
   const raw=storage.getItem(k);
   let map;
   try{map=raw===null?{}:JSON.parse(raw)}catch{map=null}
   if(!map||typeof map!=='object'||Array.isArray(map)){
    recoveryClock.quarantine(k,'map');if(skipInvalidVocab)continue;throw Error('invalid-recovery-map');
   }
   for(const [key,r] of Object.entries(map)){
    if(isVocab&&['latin','french'].includes(scope)&&['latin','french'].includes(r?.subject)&&scope!==r.subject&&key===r.date+'|'+r.subject)continue;
    if(day(r?.date)&&r.date<today&&!recoveryClock.inWindow(today,r.date)){
      if(!r.createdOn||!recoveryClock.inWindow(r.createdOn,r.date,r.createdAt))recoveryClock.quarantine(k,key);
      continue;
    }
    if(!r||!day(r.date)||!day(r.createdOn)||key!==r.date+'|'+(isVocab?r.subject:r.taskId)||
      !recoveryClock.inWindow(r.createdOn,r.date,r.createdAt)||r.createdOn<=r.date){
     recoveryClock.quarantine(k,key);if(skipInvalidVocab)continue;throw Error('invalid-recovery-record');
    }
    if(r.date>=today||r.createdOn>today||!recoveryClock.inWindow(today,r.date))continue;
    const items=isVocab?r.items:r.allocation?.items;
    if(!Array.isArray(items)||!items.length||items.some(q=>
      !q||typeof q.questionId!=='string'||!q.questionId||typeof (isVocab?q.concept:q.conceptId)!=='string')){
     recoveryClock.quarantine(k,key);if(skipInvalidVocab)continue;throw Error('invalid-recovery-items');
    }
    for(const q of items){
     if(!isVocab&&q.topicId)topics.add(q.topicId);
     ids.add(q.questionId);
     (isVocab?vocab:concepts).add(isVocab?q.concept:q.conceptId);
    }
   }
  }
  return {ready:true,ids,concepts,vocab,topics};
 }catch{return {ready:false,ids:new Set(),concepts:new Set(),vocab:new Set()}}
}
// Keep question identity in the existing persisted, date-locked draft.
// A different assignment may read its pins, but cannot write or release them.
export function activeDailyDraftQuestions(state,day,{drafts=globalThis.LuxPracticeDrafts?.entries()||[],taskId,exclude=false}={}){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day||''))return [];
 const tasks=new Set((state?.daily||[]).filter(t=>t.dailyV3&&t.planDate===day&&!t.done&&!t.supplyBlocked).map(t=>t.id));
 return drafts.flatMap(([key,draft])=>{
  let scope;try{scope=JSON.parse(key)}catch{return []}
  const id=scope?.[6];
  if(!Array.isArray(scope)||scope.length!==9||scope[2]!=='locked-task'||scope[8]!==day||
    !tasks.has(id)||(taskId!=null&&(exclude?id===taskId:id!==taskId))||
    draft?.daily!==true||draft.planDate!==day||draft.dailyTaskId!==id)return [];
  return Array.isArray(draft.base)?draft.base.filter(q=>typeof q?.id==='string'&&q.id&&q.formal!==false&&!q._repair):[];
 });
}
function includeOtherDailyDrafts(held,state,day,taskId){
 if(held.ready)for(const q of activeDailyDraftQuestions(state,day,{taskId,exclude:true})){
  held.ids.add(q.id.split('@')[0]);
  if(q.conceptId)held.concepts.add(q.conceptId);
  if(q._vocabConcept)held.vocab.add(q._vocabConcept);
 }
 return held;
}
// The vocabulary pool can include grammar IDs. Protect both issued pins
// and formal evidence so a later vocabulary session cannot revoke another card.
export function dailyVocabReservations(storage,day,subject,state){
 const held=currentDailyRecoveryReservations(storage,day,subject);
 if(!held.ready||!['latin','french'].includes(subject)||day<'2026-12-06')return held;
 const add=id=>{if(typeof id==='string'&&id)held.ids.add(id.split('@')[0])};
 for(const task of state?.daily||[]){
  if(task?.planDate!==day||!task.dailyV3||task.id===subject+'-vocab')continue;
  const part=task.languageSplit?.[subject]||(task.assignedSubject===subject?task:null);
  if(!part)continue;
  for(const id of part.approvedQuestionIds||[])add(id);
  for(const slot of part.approvedSlots||[])add(slot.questionId);
  for(const id of Object.values(part.approvedConceptByQuestion||{}))if(id)held.concepts.add(id);
 }
 for(const a of state?.formalAttemptLog||[]){
  if(a?.day!==day||!a.dailyTaskId||a.dailyTaskId===subject+'-vocab'||a.subject!==subject||
     a.formal!==true||a.recoveryFor||a.repair)continue;
  add(a.questionId);
  if(a.conceptId)held.concepts.add(a.conceptId);
 }
 return includeOtherDailyDrafts(held,state,day,subject+'-vocab');
}
export function dailyQuestionReserved(q,reservations){
 if(!reservations?.ready)return true;
 return reservations.ids.has(String(q?.id||'').split('@')[0])||
   reservations.concepts.has(q?.conceptId)||reservations.vocab.has(q?._vocabConcept);
}

export function dailyAcademicReservations(storage,day,state,taskId){
 const held=currentDailyRecoveryReservations(storage,day,'academic');
 return includeOtherDailyDrafts(held,state,day,taskId);
}

// Recheck the live reservation at the marking boundary. Existing Daily
// sessions/drafts may predate a Recovery allocation. Do not discard their
// previously checked work or treat the blocked question as answered.
export function dailySubmissionReservation({storage,day,taskId,state,question,recovery=false}={}){
 if(recovery||!taskId||question?._repair||question?.formal===false)return {allowed:true};
 const assignment=state?.daily?.find(t=>t.id===taskId&&t.planDate===day);
 if(assignment?.dailyV3!==true)return {allowed:true};
 const scope=question?._vocabConcept?question._dailyVocab||question.subject:'academic';
 const recoveryHeld=currentDailyRecoveryReservations(storage,day,scope);
 if(!recoveryHeld.ready)return {allowed:false,reason:'reservation-unavailable'};
 if(dailyQuestionReserved(question,recoveryHeld))return {allowed:false,reason:'reserved-for-recovery'};
 const held=question?._vocabConcept?dailyVocabReservations(storage,day,scope,state):includeOtherDailyDrafts(recoveryHeld,state,day,taskId);
 if(!held.ready)return {allowed:false,reason:'reservation-unavailable'};
 return dailyQuestionReserved(question,held)?{allowed:false,reason:'reserved-for-daily'}:{allowed:true};
}

// A replacement is permitted only from the current route's eligible pool,
// and only for an unchecked adaptive slot. Immutable pinned assignments
// must never be substituted by a client-side draft operation.
export function replaceReservedDailySlot({storage,day,taskId,state,base,question,candidates,sessionLog=[],approvedTopics=[],checked=false}={}){
 const fail=reason=>({replaced:false,reason});
 const task=state?.daily?.find(t=>t.id===taskId&&t.planDate===day);
 if(task?.dailyV3!==true||task.done||task.supplyBlocked||checked||
   !Array.isArray(base)||!Array.isArray(candidates)||!Array.isArray(sessionLog)||
   !question?.id||question._repair||question.formal===false)return fail('not-replaceable');
 if(task.languageSplit||task.approvedQuestionIds?.length||task.approvedConceptByQuestion&&Object.keys(task.approvedConceptByQuestion).length)
   return fail('pinned-assignment');
 const id=q=>String(q?.id||q?.questionId||'').split('@')[0];
 const index=base.findIndex(q=>q===question);
 if(index<0||base.filter(q=>id(q)===id(question)).length!==1||
   sessionLog.some(e=>id(e)===id(question)))return fail('already-checked-or-ambiguous');
 const held=question?._vocabConcept
  ?dailyVocabReservations(storage,day,question._dailyVocab||question.subject,state)
  :dailyAcademicReservations(storage,day,state,taskId);
 if(!held.ready)return fail('reservation-unavailable');
 if(!dailyQuestionReserved(question,held))return fail('no-longer-reserved');
 const vocab=question._dailyVocab;
 if(vocab&&(!['latin','french'].includes(vocab)||taskId!==vocab+'-vocab'||!question._vocabConcept||
   Boolean(question._dailyYear8)===Boolean(question._dailyYear9)))return fail('invalid-vocab-scope');
 const topic=!vocab&&approvedTopics.find(t=>t.topicId===task.assignedTopic&&t.subject===task.assignedSubject&&Number(t.year)===Number(task.assignedYear));
 if(!vocab&&(!topic||question.topicId!==topic.topicId))return fail('unverified-topic');
 const concepts=new Map((topic?.concepts||[]).flatMap(g=>g.ids.map(x=>[x,g.conceptId])));
 const concept=q=>vocab?(q?._vocabConcept||q?.vocabConcept):concepts.get(id(q));
 if(!concept(question))return fail('unverified-question');
 const prior=[...base,...sessionLog,...(state.formalAttemptLog||[]).filter(e=>e.day===day&&e.formal===true&&!e.repair)];
 const usedIds=new Set(prior.map(id)),usedConcepts=new Set(prior.map(concept).filter(Boolean));
 const replacement=candidates.find(q=>q?.id&&q.formal!==false&&!q._repair&&q.answer&&typeof q.answer==='object'&&
  !q.answer.reviewOnly&&!q.answer.practiceFeedbackOnly&&!['preview','disabled'].includes(q.status)&&
  (vocab?q._dailyVocab===vocab&&Boolean(q._dailyYear8)===Boolean(question._dailyYear8)&&Boolean(q._dailyYear9)===Boolean(question._dailyYear9):
   q.topicId===topic.topicId)&&
  concept(q)&&!usedIds.has(id(q))&&!usedConcepts.has(concept(q))&&
  !dailyQuestionReserved({...q,conceptId:vocab?q.conceptId:concept(q)},held));
 if(!replacement)return fail('no-eligible-replacement');
 return {replaced:true,base:base.map((q,i)=>i===index?replacement:q),question:replacement};
}

// All V3 plan mutation buttons share one origin-scoped exclusive Web Lock.
// No localStorage spinlock: check/write is not atomic across browser tabs.
// Fail closed when locking is unavailable or another mutation is active.
export const V3_RECOVERY_WRITE_LOCK='lux-v3-recovery-plan-write-v1';
// Bound acquisition only. Once entered, keep the lock until the actual
// transaction settles. A delayed callback can never write after refusal.
export function acquireStudyLock(locks,name,run,ms=3000){
 return new Promise((resolve,reject)=>{
  let waiting=true;
  const timer=setTimeout(()=>{
   waiting=false;reject(new Error('Study lock unavailable'));
  },ms);
  const finish=()=>{waiting=false;clearTimeout(timer)};
  try{
   Promise.resolve(locks.request(name,{mode:'exclusive',ifAvailable:true},lock=>{
    if(!waiting)return;
    finish();
    return run(lock);
   })).then(value=>{finish();resolve(value)},err=>{finish();reject(err)});
  }catch(error){finish();reject(error)}
 });
}
export async function withV3RecoveryWriteLock(action,locks=globalThis.navigator?.locks){
 if(typeof locks?.request!=='function')return {eligible:false,reason:'recovery-write-lock-unavailable'};
 let entered=false;
 try{
  return await acquireStudyLock(locks,V3_RECOVERY_WRITE_LOCK,async lock=>{
   if(!lock)return {eligible:false,reason:'recovery-write-busy'};
   entered=true;
   return await action();
  });
 }catch(error){
  if(entered)throw error;
  return {eligible:false,reason:'recovery-write-lock-unavailable'};
 }
}

// A first allocation and an extension must reserve the same entire family.
export function availablePracticeFamilies(topic,reservedIds,reservedConcepts,used,attempts){
 return topic.concepts.filter(g=>!reservedConcepts.has(g.conceptId)&&!g.ids.some(id=>reservedIds.has(id))).map(g=>({
  questionId:g.ids[0],conceptId:g.conceptId,subject:topic.subject,year:Number(topic.year),topicId:topic.topicId,
  attempts:(used.has(g.conceptId)?100000:0)+(attempts(g)||0)
 }));
}

// Preview and commit share the exact reservation boundary. The writer
// repeats this read under the existing lock before verifying the saved plan.
export function academicPlanInput(input,kind){
 const {storage,state={},date,today,taskId}=input;
 if(!storage)return input;
 const practice=kind==='practice';
 const held=reservedAcademicRecoveryItems({storage,date,taskId,
   ownKey:ACADEMIC_RECOVERY_KEYS[practice?1:0],preview:true});
 const dailyDrafts=activeDailyDraftQuestions(state,today);
 for(const q of dailyDrafts){
  const questionId=q.id.split('@')[0];
  held.push({questionId,conceptId:q.conceptId||questionId});
 }
 if(practice)return {...input,reservedItems:[...(input.reservedItems||[]),...held],dailyDrafts};
 if(!held.length)return {...input,dailyDrafts};
 const pins={approvedQuestionIds:held.map(q=>q.questionId),
   approvedConceptByQuestion:Object.fromEntries(held.map(q=>[q.questionId,q.conceptId]))};
 return {...input,dailyDrafts,state:{...state,daily:[...(state.daily||[]),pins]}};
}

export function reservedFamilies(tasks,items=[]){
 const reservedIds=new Set(items.map(q=>q.questionId));
 const reservedConcepts=new Set(items.map(q=>q.conceptId));
 for(const t of tasks)for(const part of [t,...Object.values(t?.languageSplit||{})]){
  for(const id of part?.approvedQuestionIds||[])reservedIds.add(id);
  for(const c of Object.values(part?.approvedConceptByQuestion||{}))reservedConcepts.add(c);
  for(const slot of part?.approvedSlots||[]){
   if(slot.questionId)reservedIds.add(slot.questionId);
   if(slot.conceptId)reservedConcepts.add(slot.conceptId);
  }
 }
 return {reservedIds,reservedConcepts};
}

// An unopened Recovery has no reservation. When creating a real allocation,
// keep enough free approved families for any already-issued adaptive Daily
// on that topic. Explicit pins and saved drafts are protected separately.
export function preservesDailyCapacity({state,today,topic,available,items,dailyDrafts=[],reservedItems=[]}){
 const adaptive=(state.daily||[]).filter(t=>t.planDate===today&&t.dailyV3&&
  t.assignedTopic===topic.topicId&&t.assignedSubject===topic.subject&&Number(t.assignedYear)===Number(topic.year)&&
  !t.done&&!t.supplyBlocked&&!t.approvedQuestionIds?.length&&!t.approvedSlots?.length);
 if(!adaptive.length)return true;
 const canonical=new Map(topic.concepts.flatMap(g=>g.ids.map(id=>[id,g.conceptId])));
 const savedFamilies=new Set(dailyDrafts.filter(q=>q.topicId===topic.topicId)
  .map(q=>canonical.get(q.id.split('@')[0])).filter(Boolean));
 const needed=Math.max(0,adaptive.reduce((sum,t)=>sum+Math.max(0,Number(t.target)-Number(t.progress||0)),0)-savedFamilies.size);
 const selected=new Set(items.map(q=>q.conceptId));
 // Daily supply is independently certified; Recovery approval is a narrower
 // permission. Count Daily families by question identity, not Recovery whitelist.
 if(topic.topicId==='phys-y8-energy-stores-transfers'&&topic.subject==='physics'&&Number(topic.year)===8){
  const groups=year8SupplyGroups[topic.topicId]?.[1]||[];
  const recoveryIds=new Set(items.map(q=>q.questionId));
  const selectedIds=new Set(topic.concepts.filter(g=>selected.has(g.conceptId)).flatMap(g=>g.ids));
  const pinned=reservedFamilies(state.daily||[],reservedItems);
  const heldConceptIds=new Set(topic.concepts.filter(g=>pinned.reservedConcepts.has(g.conceptId)).flatMap(g=>g.ids));
  const attemptedIds=new Set((state.formalAttemptLog||[]).filter(a=>a.day===today&&a.formal===true&&!a.repair&&!a.recoveryFor&&a.questionId).map(a=>a.questionId.split('@')[0]));
  const draftIds=new Set(dailyDrafts.map(q=>q.id.split('@')[0]));
  const free=groups.filter(g=>!g.some(id=>recoveryIds.has(id)||selectedIds.has(id)||pinned.reservedIds.has(id)||heldConceptIds.has(id)||draftIds.has(id)||attemptedIds.has(id)));
  return free.length>=needed;
 }
 return available.filter(q=>!selected.has(q.conceptId)).length>=needed;
}
