// Shared reservation boundary for both V3 academic practice ledgers.
// Plans from overlapping recovery dates must not reserve the same
// approved question or concept, even before any answer has been marked.
export const ACADEMIC_RECOVERY_KEYS=Object.freeze([
 'lux-v3-pinned-recovery-plans-v1','lux-v3-practice-recovery-plans-v1'
]);
const day=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const distance=(a,b)=>Math.abs(Date.parse(a+'T12:00:00Z')-Date.parse(b+'T12:00:00Z'))/86400000;
export function reservedAcademicRecoveryItems({storage,date,taskId,ownKey}={}){
 if(!day(date)||!ACADEMIC_RECOVERY_KEYS.includes(ownKey))throw Error('invalid-reservation-scope');
 const reserved=[];
 for(const k of ACADEMIC_RECOVERY_KEYS){
  const raw=storage.getItem(k),map=raw===null?{}:JSON.parse(raw);
  if(!map||typeof map!=='object'||Array.isArray(map))throw Error('invalid-recovery-reservation-map');
  for(const [id,record] of Object.entries(map)){
   if(!record||!day(record.date)||typeof record.taskId!=='string'||id!==record.date+'|'+record.taskId)throw Error('invalid-recovery-reservation-record');
   if(distance(record.date,date)>2||(k===ownKey&&record.date===date&&record.taskId===taskId))continue;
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

// Current Daily only: an allocation created in the still-open two-day
// window owns its concepts. A completed historical allocation still keeps
// its reservation until the window ends. This is read-only.
export function currentDailyRecoveryReservations(storage,today){
 const ids=new Set(),concepts=new Set(),vocab=new Set();
 if(!day(today)||today<'2026-12-06')return {ready:true,ids,concepts,vocab};
 try{
  for(const k of [...ACADEMIC_RECOVERY_KEYS,'lux-v3-vocab-recovery-plans-v1']){
   const raw=storage.getItem(k),map=raw===null?{}:JSON.parse(raw);
   if(!map||typeof map!=='object'||Array.isArray(map))throw Error('invalid-recovery-map');
   const isVocab=k==='lux-v3-vocab-recovery-plans-v1';
   for(const [key,r] of Object.entries(map)){
    if(!r||!day(r.date)||!day(r.createdOn)||key!==r.date+'|'+(isVocab?r.subject:r.taskId)||
      ![1,2].includes(distance(r.createdOn,r.date))||r.createdOn<=r.date)throw Error('invalid-recovery-record');
    if(r.date>=today||r.createdOn>today||distance(today,r.date)>2)continue;
    const items=isVocab?r.items:r.allocation?.items;
    if(!Array.isArray(items)||!items.length)throw Error('invalid-recovery-items');
    for(const q of items){
     if(!q||typeof q.questionId!=='string'||!q.questionId||typeof (isVocab?q.concept:q.conceptId)!=='string')throw Error('invalid-recovery-item');
     ids.add(q.questionId);
     (isVocab?vocab:concepts).add(isVocab?q.concept:q.conceptId);
    }
   }
  }
  return {ready:true,ids,concepts,vocab};
 }catch{return {ready:false,ids:new Set(),concepts:new Set(),vocab:new Set()}}
}
export function dailyQuestionReserved(q,reservations){
 if(!reservations?.ready)return true;
 return reservations.ids.has(String(q?.id||'').split('@')[0])||
   reservations.concepts.has(q?.conceptId)||reservations.vocab.has(q?._vocabConcept);
}

// Recheck the live reservation at the marking boundary. Existing Daily
// sessions/drafts may predate a Recovery allocation. Do not discard their
// previously checked work or treat the blocked question as answered.
export function dailySubmissionReservation({storage,day,taskId,state,question,recovery=false}={}){
 if(recovery||!taskId||question?._repair||question?.formal===false)return {allowed:true};
 const assignment=state?.daily?.find(t=>t.id===taskId&&t.planDate===day);
 if(assignment?.dailyV3!==true)return {allowed:true};
 const held=currentDailyRecoveryReservations(storage,day);
 if(!held.ready)return {allowed:false,reason:'reservation-unavailable'};
 return dailyQuestionReserved(question,held)?{allowed:false,reason:'reserved-for-recovery'}:{allowed:true};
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
 const held=currentDailyRecoveryReservations(storage,day);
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
export async function withV3RecoveryWriteLock(action,locks=globalThis.navigator?.locks){
 if(typeof locks?.request!=='function')return {eligible:false,reason:'recovery-write-lock-unavailable'};
 let entered=false;
 try{
  return await locks.request(V3_RECOVERY_WRITE_LOCK,{mode:'exclusive',ifAvailable:true},async lock=>{
   if(!lock)return {eligible:false,reason:'recovery-write-busy'};
   entered=true;
   return await action();
  });
 }catch(error){
  if(entered)throw error;
  return {eligible:false,reason:'recovery-write-lock-unavailable'};
 }
}
