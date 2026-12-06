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
