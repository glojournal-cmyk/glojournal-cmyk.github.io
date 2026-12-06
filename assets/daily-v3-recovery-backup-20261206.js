// Linked storage backup for the four immutable V3 Recovery allocations.
// No restore operation grants credit; individual scorers still require
// original dated assignment, approved supply and formal answer evidence.
export const V3_RECOVERY_PLAN_KEYS=Object.freeze([
 'lux-v3-pinned-recovery-plans-v1','lux-v3-practice-recovery-plans-v1',
 'lux-v3-vocab-recovery-plans-v1','lux-v3-maths-recovery-plans-v1'
]);
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const canonical=x=>Array.isArray(x)?x.map(canonical):object(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const day=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>='2026-12-06'&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const taskIds=new Set(['languages-standard','y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light']);
function itemsFor(k,r){
 if(k===V3_RECOVERY_PLAN_KEYS[3])return r.extra;
 if(k===V3_RECOVERY_PLAN_KEYS[2])return r.items;
 return r.allocation?.items;
}
function validMap(k,map){
 if(!object(map))throw Error('Invalid V3 Recovery plan map: '+k);
 for(const [id,r] of Object.entries(map)){
  if(!object(r)||r.version!==1||!day(r.date)||!day(r.createdOn)||!Number.isFinite(Date.parse(r.createdAt))||
    ![86400000,172800000].includes(Date.parse(r.createdOn+'T12:00:00Z')-Date.parse(r.date+'T12:00:00Z')))throw Error('Invalid saved Recovery record: '+id);
  const maths=k===V3_RECOVERY_PLAN_KEYS[3],vocab=k===V3_RECOVERY_PLAN_KEYS[2];
  if(id!==(maths?r.date:r.date+'|'+(vocab?r.subject:r.taskId))||
    (vocab&&!['latin','french'].includes(r.subject))||(!maths&&!vocab&&!taskIds.has(r.taskId)))throw Error('Invalid Recovery record identity: '+id);
  const items=itemsFor(k,r);
  if(!Array.isArray(items)||!items.length||items.length>10000||items.some(q=>!object(q)||typeof q.questionId!=='string'||!q.questionId)||
    new Set(items.map(q=>q.questionId)).size!==items.length)throw Error('Invalid Recovery item identities: '+id);
  if(maths&&(!Array.isArray(r.assignment)||r.assignment.length!==10||items.length!==5))throw Error('Invalid Maths Recovery assignment: '+id);
 }
 return map;
}
function read(storage,k){
 const raw=storage.getItem(k);
 return validMap(k,raw===null?{}:JSON.parse(raw));
}
export function exportV3RecoveryPlans(storage){
 return {version:1,plans:Object.fromEntries(V3_RECOVERY_PLAN_KEYS.map(k=>[k,read(storage,k)]))};
}
function baseline(k,r){
 if(k===V3_RECOVERY_PLAN_KEYS[3])return r;
 if(k===V3_RECOVERY_PLAN_KEYS[2]){const {items,...rest}=r;return rest}
 const {items,...allocation}=r.allocation;return {...r,allocation};
}
function merge(k,existing,incoming){
 const out={...existing};
 for(const [id,r] of Object.entries(incoming)){
  if(!Object.hasOwn(existing,id)){out[id]=r;continue}
  const old=existing[id];
  if(equal(old,r))continue;
  if(!equal(baseline(k,old),baseline(k,r)))throw Error('Conflicting Recovery assignment: '+id);
  const a=itemsFor(k,old),b=itemsFor(k,r),n=Math.min(a.length,b.length);
  if(!equal(a.slice(0,n),b.slice(0,n)))throw Error('Conflicting Recovery first allocation: '+id);
  out[id]=a.length>=b.length?old:r;
 }
 return out;
}
// Pure staging. Caller must use the existing verified-write/rollback
// transaction for all linked data before replacing the main store.
export function stageV3RecoveryPlanRestore(storage,backup){
 if(backup==null)return []; // old backup: never erase newer recovery plans
 if(!object(backup)||backup.version!==1||!object(backup.plans)||
   Object.keys(backup.plans).length!==V3_RECOVERY_PLAN_KEYS.length||
   V3_RECOVERY_PLAN_KEYS.some(k=>!Object.hasOwn(backup.plans,k)))throw Error('Invalid V3 Recovery backup');
 return V3_RECOVERY_PLAN_KEYS.map(k=>[k,merge(k,read(storage,k),validMap(k,backup.plans[k]))]);
}
