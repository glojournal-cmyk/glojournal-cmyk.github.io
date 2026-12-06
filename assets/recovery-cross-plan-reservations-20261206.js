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
