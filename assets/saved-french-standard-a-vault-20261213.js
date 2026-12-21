// Review-only compare-and-swap of a single untouched dated French card.
// Never regenerate a day, overwrite a changed row, or write on a missing
// vault. The caller still must hold a verified cross-tab submission barrier.
import {resolveOrdinaryPracticeSlotCandidate} from './daily-v3-ordinary-practice-slot-candidate-20261207.js?runtime=3d252bedc0210001';
const id='y8-standard-a',topic='fr-y8-s01-quick-rules';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function planFrenchVaultPatch({current,expected,proposal,day}={}){
 if(!current||!expected||current.date!==day||expected.date!==day||
    !Array.isArray(current.tasks)||!Array.isArray(expected.tasks)||
    !same(current,expected)||current.recoveryFallback||current.replacementCreatedAt||
    current.complete===true||current.tasks.length!==11||current.total!==11||
    new Set(current.tasks.map(t=>t.id)).size!==11||
    current.tasks.reduce((n,t)=>n+Number(t.target),0)!==175||
    proposal?.eligible!==true)return null;
 const old=current.tasks.find(t=>t.id===id),next=proposal.task;
 if(!old||old.assignedSubject!=='french'||old.assignedTopic!==topic||
    old.assignedYear!==8||old.target!==10||old.progress!==0||old.done===true||
    old.approvedSlotVersion!=null||old.approvedQuestionIds||old.approvedSlots||
    old.verifiedCorrectIds||old.recovered||old.supplyBlocked||
    !next||next.id!==id||next.planDate!==day||next.assignedTopic!==topic||
    next.assignedSubject!=='french'||next.assignedYear!==8||next.target!==10||
    next.progress!==0||next.done!==false||!resolveOrdinaryPracticeSlotCandidate(next,day))
   return null;
 const signature=t=>JSON.stringify([t.id,t.planDate,t.assignedSubject,t.assignedYear,t.assignedTopic,t.target,t.href]);
 if(!proposal.original||signature(old)!==signature(proposal.original))return null;
 // Keep all unrelated cards and summary fields byte-for-byte unchanged.
 const replacement={...old,href:next.href,detail:next.detail,savedFrenchRepairVersion:1,
  approvedSlotVersion:next.approvedSlotVersion,approvedReuse:next.approvedReuse,
  approvedSlots:next.approvedSlots,approvedQuestionIds:next.approvedQuestionIds,
  approvedConceptByQuestion:next.approvedConceptByQuestion};
 return {...current,tasks:current.tasks.map(t=>t===old?replacement:t)};
}
export async function compareAndSwapFrenchVault({db,day,expected,proposal,timeoutMs=5000}={}){
 if(!db||typeof db.transaction!=='function')throw Error('Dated vault unavailable');
 return new Promise((resolve,reject)=>{
  let tx,settled=false,expired=false,patched=null;
  const finish=(error,value)=>{
   if(settled)return;settled=true;clearTimeout(timer);
   error?reject(error):resolve(value);
  };
  const timer=setTimeout(()=>{expired=true;try{tx?.abort()}catch{};finish(Error('Dated vault transaction timed out; re-read before retry'))},timeoutMs);
  try{
   tx=db.transaction('dated-rows','readwrite');
   const table=tx.objectStore('dated-rows'),request=table.get(day);
   request.onsuccess=()=>{
    if(expired)return;
    patched=planFrenchVaultPatch({current:request.result,expected,proposal,day});
    if(patched)table.put(patched,day);
   };
   tx.oncomplete=()=>finish(null,patched);
   tx.onabort=tx.onerror=()=>finish(tx.error||Error('Dated vault write failed'));
  }catch(e){try{tx?.abort()}catch{};finish(e)}
 });
}

export function openExistingFrenchVault(indexedDB,ms=5000){
 return new Promise((resolve,reject)=>{
  let done=false,request;
  const finish=(error,value)=>{
   if(done){value?.close();return}done=true;clearTimeout(timer);
   error?reject(error):resolve(value);
  };
  const timer=setTimeout(()=>finish(Error('Dated vault open timed out')),ms);
  try{
   request=indexedDB.open('lux-daily-record-vault-v1');
   request.onupgradeneeded=()=>{try{request.transaction.abort()}catch{};finish(Error('Existing dated vault unavailable'))};
   request.onblocked=()=>finish(Error('Dated vault blocked'));
   request.onerror=()=>finish(request.error||Error('Dated vault unavailable'));
   request.onsuccess=()=>finish(null,request.result);
  }catch(error){finish(error)}
 });
}
// Reload reconciliation is narrowly scoped: the persisted vault version
// may repair an unstarted legacy pointer, never replace actual legacy work.
export function restoreFrenchVaultPointer(state,row,day){
 if(state?.today!==day||row?.date!==day||!Array.isArray(state.daily)||state.daily.length!==11)return null;
 const saved=row.tasks?.find(t=>t.id===id),current=state.daily.find(t=>t.id===id);
 if(!saved||saved.savedFrenchRepairVersion!==1||!resolveOrdinaryPracticeSlotCandidate(saved,day)||
    !current||current.planDate!==day||current.assignedTopic!==topic||current.assignedSubject!=='french'||
    current.assignedYear!==8||current.target!==10||current.progress!==0||current.done===true||
    current.approvedSlotVersion!=null||current.approvedQuestionIds||current.verifiedCorrectIds||
    current.recovered||current.supplyBlocked)return null;
 const oldHref=saved.href.replace(/&v3slots=1$/,'');
 if(current.href!==oldHref)return null;
 if((state.formalAttemptLog||[]).some(e=>(e?.day===day||e?.recoveryFor===day)&&
    (e.dailyTaskId===id||(!e.dailyTaskId&&e.subject==='french'&&e.topicId===topic))&&
    !String(e.attemptId||'').startsWith('v3-daily-slot:')))return null;
 const dated=state.dailyLog?.[day];
 if(dated?.date!==day||!Array.isArray(dated.tasks))return null;
 const before=dated.tasks.find(t=>t.id===id);
 if(!before||before.href!==oldHref&&before.href!==saved.href||
    before.assignedTopic!==topic||before.assignedSubject!=='french'||before.target!==10||
    (before.href===oldHref&&(before.progress!==0||before.done===true)))return null;
 // Do not restore an older fixed-slot snapshot over newer verified credit.
 const fixedBefore=before.href===saved.href;
 if(fixedBefore&&(!resolveOrdinaryPracticeSlotCandidate(before,day)||
    JSON.stringify(before.approvedSlots)!==JSON.stringify(saved.approvedSlots)))return null;
 const chosen=fixedBefore&&Number(before.progress)>Number(saved.progress)?before:saved;
 if(fixedBefore&&before.done===true&&chosen.done!==true)return null;
 const tasks=dated.tasks.map(t=>t===before?chosen:t);
 const done=tasks.filter(t=>t.done===true).length;
 return {daily:state.daily.map(t=>t===current?chosen:t),
   dailyLog:{...state.dailyLog,[day]:{...dated,tasks,done,total:tasks.length,complete:done===tasks.length}}};
}
