import {mathsPrefix,pinnedPrefix,readDraft} from './recovery-choice-guard-20261231.js?runtime=a160202612310001';
import * as recoveryClock from './recovery-policy.js';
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
function validItemIdentities(items){
 if(items.some(item=>!object(item)||typeof item.questionId!=='string'||!item.questionId))return false;
 if(new Set(items.map(item=>item.questionId)).size===items.length)return true;
 const counts=new Map(),slots=new Set();
 for(const item of items){
  const id=item.questionId;
  const count=(counts.get(id)||0)+1;
  const expected=count===1?id:id+'#'+count;
  const slot=item.slotId??id;
  if(slots.has(slot)||slot!==expected||
     (count>1&&item.repeated!==true)||(item.presentation!==undefined&&item.presentation!==count))return false;
  counts.set(id,count);slots.add(slot);
 }
 return true;
}
function validMap(k,map){
 if(!object(map))throw Error('Invalid V3 Recovery plan map: '+k);
 for(const [id,r] of Object.entries(map)){
  if(!object(r)||r.version!==1||!day(r.date)||!day(r.createdOn)||!Number.isFinite(Date.parse(r.createdAt))||
    !recoveryClock.inWindow(r.createdOn,r.date,r.createdAt))throw Error('Invalid saved Recovery record: '+id);
  const maths=k===V3_RECOVERY_PLAN_KEYS[3],vocab=k===V3_RECOVERY_PLAN_KEYS[2];
  if(id!==(maths?r.date:r.date+'|'+(vocab?r.subject:r.taskId))||
    (vocab&&!['latin','french'].includes(r.subject))||(!maths&&!vocab&&!taskIds.has(r.taskId)))throw Error('Invalid Recovery record identity: '+id);
  const items=itemsFor(k,r);
  if(!Array.isArray(items)||(!maths&&!items.length)||items.length>10000||!validItemIdentities(items))
    throw Error('Invalid Recovery item identities: '+id);
  if(maths&&(!Array.isArray(r.assignment)||r.assignment.length!==10||![0,5].includes(items.length)))throw Error('Invalid Maths Recovery assignment: '+id);
  if(maths&&(!Array.isArray(r.originalQuestionIds)||new Set(r.originalQuestionIds).size!==r.originalQuestionIds.length||
    r.originalQuestionIds.some(q=>typeof q!=='string'||!r.assignment.some(pair=>pair?.[0]===q))))throw Error('Invalid Maths original IDs: '+id);
 }
 return map;
}
function read(storage,k){
 const raw=storage.getItem(k);
 return validMap(k,raw===null?{}:JSON.parse(raw));
}
// Separate reassessments are portable, but never formal historical credit.
// Structural validation here; the assessment player re-marks every answer.
export const FRENCH_REASSESSMENT_KEY='lux-french-separate-reassessment-v1';
function validatedFrenchReassessments(map){
 if(!object(map)||Object.keys(map).length>1000)throw Error('Invalid French reassessment backup');
 for(const [key,r] of Object.entries(map)){
  const [date,id,...rest]=key.split('|'),target=id==='french-vocab'?30:id==='weakness-review'?10:0;
  if(!day(date)||!target||rest.length||!object(r)||typeof r.signature!=='string'||r.signature.length>100000||!Array.isArray(r.pins)||![target,target+5].includes(r.pins.length)||!Array.isArray(r.answers)||r.answers.length>r.pins.length)throw Error('Invalid French reassessment record: '+key);
  const t=JSON.parse(r.signature);
  const href=id==='french-vocab'?'/study/french/practise?daily=1&locked=1&year=8&mode=y8vocab&task=french-vocab':'/study/french/practise?daily=1&locked=1&year=8&mode=weak&task=weakness-review&topic=fr-y8-s01-quick-rules';
  if(!object(t)||t.id!==id||t.planDate!==date||t.dailyV3!==true||t.done||t.supplyBlocked||t.target!==target||!(t.progress>0&&t.progress<target)||t.href!==href||(id==='french-vocab'?t.vocabSplit!==true:t.assignedSubject!=='french'||t.assignedYear!==8||t.assignedTopic!=='fr-y8-s01-quick-rules'))throw Error('Invalid French reassessment assignment: '+key);
  const ids=new Set(),concepts=new Set();
  for(let i=0;i<r.pins.length;i++){
   const p=r.pins[i];
   if(!Array.isArray(p)||p.length!==5||typeof p[1]!=='string'||!p[1]||p[1].length>500||typeof p[2]!=='string'||!p[2]||p[2].length>500||p[0]!==String(i+1)+':'+p[1]||p[3]!==((id==='french-vocab'&&i>=20&&i<30)?9:8)||p[4]!== (i>=target))throw Error('Invalid French reassessment pin: '+key);
   if((id==='french-vocab'||i<target)&&(ids.has(p[1])||concepts.has(p[2])))throw Error('Repeated French reassessment core: '+key);
   ids.add(p[1]);concepts.add(p[2]);
  }
  for(let i=0;i<r.answers.length;i++){
   const a=r.answers[i];
   if(!object(a)||a.slot!==r.pins[i][0]||typeof a.answer!=='string'||!a.answer.trim()||a.answer.length>2000||typeof a.correct!=='boolean')throw Error('Invalid French reassessment answer: '+key);
  }
 }
 return map;
}
function readFrenchReassessments(storage){
 const raw=storage.getItem(FRENCH_REASSESSMENT_KEY);
 return validatedFrenchReassessments(raw===null?{}:JSON.parse(raw));
}
function mergeFrenchReassessments(old,incoming){
 const out={...old};
 for(const [key,r] of Object.entries(incoming)){
  if(!Object.hasOwn(old,key)){out[key]=r;continue}
  const a=old[key];
  const n=JSON.parse(a.signature).target;
  if(a.signature!==r.signature||!equal(a.pins.slice(0,n),r.pins.slice(0,n))||
     (a.pins.length===r.pins.length&&!equal(a.pins,r.pins))||!equal(a.answers.slice(0,Math.min(a.answers.length,r.answers.length)),r.answers.slice(0,Math.min(a.answers.length,r.answers.length))))throw Error('Conflicting French reassessment first answers: '+key);
  const longest=a.answers.length>=r.answers.length?a:r;
  out[key]={...longest,pins:a.pins.length>=r.pins.length?a.pins:r.pins};
 }
 return out;
}
// Only accept drafts bound to exact slots in the supplied validated plans.
// Staged as JSON strings by the existing linked-data transaction, never receipts.
function draftKeys(plans){
 const allowed=new Set();
 for(const [idx,k] of V3_RECOVERY_PLAN_KEYS.entries()){
  for(const r of Object.values(plans[k])){
   if(idx===3){
    for(const [id] of r.assignment)allowed.add(mathsPrefix+JSON.stringify([r.date,r.createdAt,r.releaseId,'original',id,id]));
    for(const q of r.extra)allowed.add(mathsPrefix+JSON.stringify([r.date,r.createdAt,r.releaseId,'extra',q.slotId||q.questionId,q.questionId]));
   }else{
    const task=idx===2?r.subject+'-vocab':r.taskId;
    for(const q of itemsFor(k,r))allowed.add(pinnedPrefix+JSON.stringify([r.date,task,q.slotId||q.questionId,q.questionId]));
   }
  }
 }
 return allowed;
}
export function exportV3RecoveryPlans(storage){
 const plans=Object.fromEntries(V3_RECOVERY_PLAN_KEYS.map(k=>[k,read(storage,k)]));
 const drafts=[];
 for(const key of draftKeys(plans)){
  const choice=readDraft(storage,key);
  if(choice!==null)drafts.push([key,choice]);
 }
 return {version:1,plans,frenchReassessment:readFrenchReassessments(storage),...(drafts.length?{pendingChoices:drafts}:{})};
}
function baseline(k,r){
 if(k===V3_RECOVERY_PLAN_KEYS[3]){
  // Only the set of originally submitted IDs is unordered. Never sort paper or extra slots.
  return {...r,originalQuestionIds:[...r.originalQuestionIds].sort()};
 }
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
 const staged=V3_RECOVERY_PLAN_KEYS.map(k=>[k,merge(k,read(storage,k),validMap(k,backup.plans[k]))]);
 if(Object.hasOwn(backup,'frenchReassessment'))staged.push([FRENCH_REASSESSMENT_KEY,mergeFrenchReassessments(readFrenchReassessments(storage),validatedFrenchReassessments(backup.frenchReassessment))]);
 if(Object.hasOwn(backup,'pendingChoices')){
  if(!Array.isArray(backup.pendingChoices))throw Error('Invalid Recovery draft list');
  const allowed=draftKeys(backup.plans);
  for(const pair of backup.pendingChoices){
   if(!Array.isArray(pair)||pair.length!==2||!allowed.delete(pair[0]))throw Error('Unrecognised or duplicate Recovery slot');
   const [key,value]=pair;
   if(typeof value!=='string'||!value.trim()||(key.startsWith(mathsPrefix)&&!/^[A-F]$/.test(value)))throw Error('Invalid Recovery draft');
   const local=readDraft(storage,key);
   if(local!==null&&local!==value)throw Error('Conflicting pending Recovery choices');
   if(local===null)staged.push([key,value]);
  }
 }
 return staged;
}
