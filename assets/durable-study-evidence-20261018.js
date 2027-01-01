import * as receiver from './first-answer-store-v2.js';
import {appendIndexed} from './formal-history-date-index-20261228.js?runtime=a168202701010001';
import {pendingRecoveryReview,recoveryReviewMark} from './recovery-review-receipt.js';
const sharedVault=globalThis[Symbol.for("lux.rc1.durable-study-evidence-20261018")]??={};
import * as recoveryClock from './recovery-policy.js';
import {combineProtectedFirstAnswers,protectedFirstAnswer} from './recovery-first-answer-backup-20261206.js?runtime=a168202701010001';
const moduleUrl=new URL(import.meta.url);
if(/^https?:$/.test(moduleUrl.protocol)&&moduleUrl.searchParams.get('runtime')!=='a168202701010001')
 throw Error('Reload the current Scholar Garden version before opening the answer journal.');
// Append-only question evidence journal independent of Safari localStorage.
// Does not alter or delete learning, XP, pets, or dated Daily Records.
const DB="lux-scholar-answer-evidence-v1",TABLE="activity";
// Optional in-memory trace, installed ONLY by the standalone Maths Daily
// diagnostic player (or its dedicated worker). No storage reads/writes here.
const mathsDiagnosticBuild="maths-ipad-20261228d";
const diagnosticNow=()=>globalThis.performance?.now?.()??Date.now();
function mathsTrace(operation,detail={},error){
 try{
   globalThis.__luxMathsDailyDiagnostic?.(operation,{build:mathsDiagnosticBuild,...detail},
     error?{name:String(error.name||"Error"),message:String(error.message||error)}:undefined);
 }catch{}
}
const day=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s);
const valid=e=>e&&e.questionId&&e.subject&&typeof e.correct==="boolean"&&
 typeof e.at==="string"&&(day(e.day)||day(e.recoveryFor))&&e.formal!==false&&
 (!e.repair||(e.correct===true&&["latin","french"].includes(e.dailyVocab)&&!e.recoveryFor));
const key=e=>String(e.attemptId||[e.at,e.subject,e.questionId,e.dailyTaskId||"",e.recoveryFor||""].join(":"));
// Compact, checked local fallback. Especially important on iPad if IndexedDB
// closes, is blocked, or the Safari page unloads after marking an answer.
const FALLBACK="lux-marked-answer-fallback-v1";
// The rollback retains the reader and only stops new fallback issuance.
const EXTEND_PROTECTED_FALLBACK=true;
const validLocal=row=>row?.reviewStatus!=null||row?.adultGrade!=null
 ? pendingRecoveryReview(row)&&(!row.adultGrade||!!recoveryReviewMark(row)) : valid(row);
function strictLocalRows(){
 if(typeof localStorage==='undefined')return [];
 const raw=localStorage.getItem(FALLBACK),rows=JSON.parse(raw??'[]');
 if(!Array.isArray(rows)||!rows.every(validLocal))throw Error('Existing local answers cannot be verified');
 return rows;
}
const FIELD_NAMES=["at","day","attemptId","questionId","correct","subject","year",
 "topicId","formal","repair","format","mode","dailyTaskId","dailyVocab",
 "vocabConcept","recoveryFor","slotId","rubricVersion","marksEarned","marksPossible",
 // Preserve Maths first-A-F-attempt and assistance flags even when IndexedDB
 // is unavailable and Safari falls back to its compact local answer journal.
 "bankVersion","selectedOptionId","assisted","hintUsed","scaffolded",
 "reviewStatus","response","reviewPrompt","adultGrade"];
const sameEvidence=(a,b)=>FIELD_NAMES.every(k=>k==='adultGrade'?JSON.stringify(a[k]??null)===JSON.stringify(b[k]??null):(a[k]??null)===(b[k]??null));
function fallbackRead(){
 try{
  const rows=JSON.parse(localStorage.getItem(FALLBACK)||"[]");
  return Array.isArray(rows)?rows.filter(validLocal):[];
 }catch{return []}
}
function fallbackSave(entry){
 try{return receiver.addActivity(key(entry),entry)}catch{return false}
}
const workbookFirstAnswer=row=>row?.subject==='physics'&&String(row.questionId||'').startsWith('physics-thermal-20261230-workbook-')
export function withSaveDeadline(work,ms=3500,message="IndexedDB answer journal timeout"){
 return new Promise((resolve,reject)=>{
  let settled=false;
  const timer=setTimeout(()=>{
   if(!settled){settled=true;reject(Error(message));}
  },ms);
  Promise.resolve(work).then(
   value=>{if(!settled){settled=true;clearTimeout(timer);resolve(value)}},
   error=>{if(!settled){settled=true;clearTimeout(timer);reject(error)}}
  );
 });
}
const deadline=withSaveDeadline;
// WebKit can leave an open request pending after the app resumes. Retire
// that request and open a new connection without replacing the database.
async function open(){
 await receiver.ensure();await receiver.verifyActive()
 return receiver.openEvidence()
}
function warn(error){try{window.dispatchEvent(new CustomEvent("scholar:storage-status",{
 detail:{saved:false,durableEvidence:false,error:String(error?.message||error)}
}))}catch{}}
export async function saveMarkedAnswer(entry){try{await receiver.ensure()}catch(e){warn(e);return false}
 if(!valid(entry)||String(entry.attemptId||'').startsWith('v3-daily-slot:'))return Promise.resolve(false);
 // Vocabulary answers are checked synchronously before the async IDB write.
 // This prevents a correct word from being lost on Safari pagehide.
 if(protectedFirstAnswer(entry))return receiver.protect(entry,false).then(e=>!!e).catch(error=>{warn(error);return false})
 const existing=JSON.parse(localStorage.getItem('lux-activity-v2:'+key(entry))||'null');
 if(existing&&!sameEvidence(existing,entry)){warn(Error("Conflicting answer receipt"));return Promise.resolve(false)}
 let aborted=false,active,conflict=false;
 const protectedVocab=!!entry.dailyVocab&&fallbackSave(entry);
 const write=open().then(db=>new Promise((resolve,reject)=>{
   if(aborted){reject(Error("Late journal open"));return}
   const tx=active=db.transaction(TABLE,"readwrite");

   const table=tx.objectStore(TABLE),id=key(entry);
   const prior=table.get(id);
   prior.onsuccess=()=>{
     if(aborted)return;
     if(!prior.result)table.add({...entry,id});
     else if(!sameEvidence(prior.result,entry)){
       conflict=true;
       tx.abort();
     }
   };
   tx.oncomplete=()=>resolve(true);
   tx.onerror=()=>reject(tx.error||Error("Answer write failed"));
   tx.onabort=()=>reject(tx.error||Error("Answer write aborted"));
 }));
 return deadline(write).catch(error=>{
   aborted=true;try{active?.abort()}catch{}
   if(conflict){warn(Error("Conflicting durable answer receipt"));return false}
   const preserved=protectedVocab||fallbackSave(entry);
   if(!preserved)warn(error);
   return preserved;
 });
}
// Reclaim only a byte-verified local representation of receipts already
// durably archived in the existing journal. Unique fallback rows must first
// be inserted, not discarded. A conflict, timeout, or concurrent local write
// leaves the entire original fallback intact.
export async function archiveVerifiedAnswerFallback(){return 0} // v1 stays read-only
export async function hasDatedAnswerTrace(date){
 return (await readMarkedAnswers()).some(e=>e.recoveryFor===date||(e.day===date&&e.dailyTaskId))
}
function workerRequest(operation,entry,prefixes=null,saveOp=null){
 const tracing=typeof globalThis.__luxMathsDailyDiagnostic==='function';
 const url=new URL('./first-answer-worker-20261212.js?runtime=a168202701010001',import.meta.url);
 if(tracing)url.searchParams.set('mathsdiag',mathsDiagnosticBuild);
 const started=diagnosticNow();
 mathsTrace("Worker start",{operation,saveOp});
 let worker;
 try{worker=new Worker(url,{type:'module'})}catch(error){mathsTrace("Worker constructor failed",{operation,ms:Math.round(diagnosticNow()-started)},error);throw error}
 const result=new Promise((resolve,reject)=>{
   worker.onmessage=({data})=>{
     if(tracing&&data?.mathsDiagnostic){
       const {operation:stage,detail,error}=data.mathsDiagnostic;
       mathsTrace("Worker / "+stage,{...detail,parentOp:saveOp},error);
       return;
     }
     data.error?reject(Error(data.error)):resolve(data.value);
   };
   worker.onerror=event=>{mathsTrace("Worker error event",{operation},Error(event.message||'Answer journal worker unavailable'));reject(Error('Answer journal worker unavailable'))};
   worker.onmessageerror=()=>{const error=Error("Worker message could not be decoded");mathsTrace("Worker message decode error",{operation,saveOp},error);reject(error)};
   worker.postMessage({operation,entry,prefixes,...(tracing?{mathsDiagnostic:true}:{})});
   mathsTrace("Worker request posted",{operation,saveOp});
 });
 const bounded=deadline(result,15000);
 // Observe existing outcome; do not change its deadline or result.
 if(tracing)void bounded.then(
   value=>mathsTrace("Worker result",{operation,saveOp,ms:Math.round(diagnosticNow()-started),received:value!=null}),
   error=>mathsTrace("Worker failed",{operation,saveOp,ms:Math.round(diagnosticNow()-started)},error));
 return bounded.finally(()=>worker.terminate());
}
function keyRanges(prefixes){
 if(prefixes==null)return [undefined];
 if(!Array.isArray(prefixes)||!prefixes.length||prefixes.some(p=>typeof p!=="string"||!p.length))throw Error("Invalid answer journal key scope");
 return [...new Set(prefixes)].map(p=>IDBKeyRange.bound(p,p+"\uffff"));
}
export async function readJournalRows(prefixes=null){return receiver.combined(prefixes)}
async function readWithReconnect(prefixes=null){
 const exact=Array.isArray(prefixes)&&prefixes.length>0&&prefixes.every(p=>/^(maths-(daily|recovery|recovery-extra)|v3-(daily-slot|pinned-recovery)):/.test(p))
 return receiver.combined(prefixes,exact)
}
// All readers use one ordered snapshot, independent of route hydration.
// Pair primary keys and values in the same transaction. An openCursor()
// round trip per answer exceeded the WebKit read deadline on large journals.
function openCheckedEvidence(){
 if(typeof indexedDB==='undefined')return Promise.resolve(null);
 if(sharedVault.checkedOpening)return sharedVault.checkedOpening;
 let opening;
 opening=new Promise((resolve,reject)=>{
   let settled=false,absent=false;
   const finish=(error,db=null)=>{
     if(settled){db?.close();return}
     settled=true;clearTimeout(timer);
     error?reject(error):resolve(db);
   };
   const timer=setTimeout(()=>finish(Error("Checked answer open timed out")),3500);
   try{
     const req=indexedDB.open('lux-checked-sittings-v1');
     req.onupgradeneeded=()=>{absent=true;req.transaction.abort()};
     req.onerror=()=>finish(absent?null:req.error||Error("Checked answers unavailable"));
     req.onblocked=()=>finish(Error("Checked answers blocked"));
     req.onsuccess=()=>{
       const db=req.result;
       if(settled){db.close();return}
       const reset=()=>{if(sharedVault.checkedOpening===opening)sharedVault.checkedOpening=null};
       db.onversionchange=()=>{db.close();reset()};db.onclose=reset;
       finish(null,db);
     };
   }catch(e){finish(e)}
 }).then(db=>{if(!db&&sharedVault.checkedOpening===opening)sharedVault.checkedOpening=null;return db},
 error=>{if(sharedVault.checkedOpening===opening)sharedVault.checkedOpening=null;throw error});
 sharedVault.checkedOpening=opening;
 return opening;
}
export async function retireCheckedEvidence(){
 const connection=sharedVault.checkedOpening;sharedVault.checkedOpening=null;
 if(connection)try{(await connection)?.close()}catch{}
}
export async function readCheckedEvidence(prefixes=null){
 const connection=openCheckedEvidence(),db=await connection;
 // Only a never-admitted profile can lack a checked journal. Failure to
 // open an active one is not proof that the learner has no receipts.
 const storage=globalThis.localStorage;
 if(!storage&&(!db||typeof window!=='undefined'))throw Error('Checked storage unavailable');
 const active=storage?.getItem('sg-v2-active')!=null;
 if(!db){
   if(active)throw Error('Checked journal missing after activation');
   return [];
 }
 if(active&&
    (db.version!==2||!db.objectStoreNames.contains('positions')||!db.objectStoreNames.contains('answers'))){
   await retireCheckedEvidence();throw Error('Incomplete checked journal');
 }
 return new Promise((resolve,reject)=>{
   let tx,done=false;
   const finish=(error,rows=[])=>{
     if(done)return;
     done=true;clearTimeout(timer);
     if(error){
       if(sharedVault.checkedOpening===connection)sharedVault.checkedOpening=null;
       try{db.close()}catch{}
       reject(error);
     }else resolve(rows);
   };
   const timer=setTimeout(()=>{try{tx?.abort()}catch{}finish(Error("Checked answer read timed out"))},3500);
   try{
     tx=db.transaction("answers","readonly");
     const answers=tx.objectStore("answers");
     const reads=keyRanges(prefixes).map(range=>({keys:answers.getAllKeys(range),values:answers.getAll(range)}));
     tx.oncomplete=()=>{
       if(done)return;
       try{
         const ids=reads.flatMap(read=>read.keys.result),rows=reads.flatMap(read=>read.values.result);
         if(ids.length!==rows.length)throw Error("Inconsistent checked answer snapshot");
         finish(null,rows.filter((e,i)=>e?.schema===2&&ids[i]===e.attemptId&&e.day&&e.dailyTaskId&&e.questionId&&e.at));
       }catch(error){finish(error)}
     };
     tx.onerror=tx.onabort=()=>finish(tx.error||Error("Checked answer read aborted"));
   }catch(e){finish(e)}
 });
}
export async function readPendingRecoveryReviews(){
 const rows=await readWithReconnect();
 return combineProtectedFirstAnswers(rows.filter(row=>row?.reviewStatus==='pending'),strictLocalRows().filter(row=>row?.reviewStatus==='pending')).filter(row=>!row.adultGrade);
}
export async function readMarkedAnswers(prefixes=null){
 let dbEntries=[];
 try{
   dbEntries=await readWithReconnect(prefixes);
 }catch(error){
   mathsTrace("Journal read fallback exhausted",{},error);
   warn(error);throw error;
 }
 // A page can close after atomic check-in and before the regular evidence mirror.
 // Never let a checkpoint override a formal first answer.
 let checked=[];
 try{
   checked=await readCheckedEvidence(prefixes);
 }catch(error){mathsTrace("Checked evidence read failed",{},error);warn(error);throw error}
 const inScope=e=>prefixes===null||prefixes.some(prefix=>key(e).startsWith(prefix));
 const local=strictLocalRows().filter(inScope);
 const localIDs=new Set(local.filter(protectedFirstAnswer).map(key));
 const paired=combineProtectedFirstAnswers(dbEntries.filter(e=>localIDs.has(key(e))),local);
 const rows=[...dbEntries.filter(e=>!localIDs.has(key(e))),...local.filter(e=>!protectedFirstAnswer(e)),...paired].map(e=>e?.reviewStatus==='pending'?recoveryReviewMark(e):e).filter(e=>valid(e)&&inScope(e));
 const seen=new Map();
 for(const entry of rows)if(!seen.has(key(entry)))seen.set(key(entry),entry);
 for(const e of checked)if(valid(e)&&!seen.has(key(e)))seen.set(key(e),e);
 return [...seen.values()].sort((a,b)=>a.at.localeCompare(b.at));
}
// The Maths player consumes canonical date-specific attempt identities.
 // Home/import/reporting still use the unscoped complete journal reader.
export function readMathsMarkedAnswers(date,{recovery=false}={}){
 if(!day(date))return Promise.reject(Error("Invalid Maths evidence date"));
 const prefixes=["maths-daily:"+date+":"];
 if(recovery)prefixes.push("maths-recovery:"+date+":","maths-recovery-extra:"+date+":");
 return readMarkedAnswers(prefixes);
}
export function mergeMarkedEvidence(current,archived){
 const base=Array.isArray(current)?current:[],seen=new Set(base.map(key)),extra=[];
 for(const entry of archived||[]){
   if(!valid(entry)||seen.has(key(entry)))continue;
   seen.add(key(entry));const {id:unused,...clean}=entry;extra.push(clean);
 }
 return extra.length?appendIndexed(base,extra,true):base;
}

// Keep the exact first choice through one reconnect. An earlier transaction
// may have committed during suspension, so every retry reads before inserting.


export async function saveFirstMathsAnswer(answer,{recoverPending=false}={}){
 if(!valid(answer)||answer.dailyTaskId!=='maths-daily'||answer.subject!=='maths'||
    answer.year!==9||answer.formal!==true||answer.repair||answer.assisted||
    answer.hintUsed||answer.scaffolded||answer.recoveryFor||
    !['A','B','C','D','E','F'].includes(answer.selectedOptionId)){
   throw Error('Invalid Maths Daily answer.');
 }
 const attemptId=['maths-daily',answer.day,answer.questionId].join(':');
 const entry={...answer,attemptId,id:attemptId};
 return receiver.protect(entry,true);
}


export async function readFirstMathsAnswer(answer,saveOp=null){
 return readExactFirstAnswer(['maths-daily',answer.day,answer.questionId].join(':'),saveOp);
}
async function readExactFirstAnswer(id){
 await receiver.ensure();return receiver.readFirst(id,{generation:receiver.admitted()})
}
export async function readMathsDiagnosticJournalCount(){
 if(typeof globalThis.__luxMathsDailyDiagnostic!=='function')throw Error("Maths diagnostic not active");
 const connection=sharedVault.opening;
 if(!connection)throw Error("No existing journal connection");
 const started=diagnosticNow();
 const count=await deadline(connection.then(db=>new Promise((resolve,reject)=>{
   const tx=db.transaction(TABLE,'readonly'),request=tx.objectStore(TABLE).count();
   tx.oncomplete=()=>resolve(request.result);
   tx.onerror=tx.onabort=()=>reject(tx.error||Error("Journal count failed"));
 })),3500,"Journal count timed out");
 mathsTrace("Manual journal count",{rows:count,ms:Math.round(diagnosticNow()-started)});
 return count;
}

// Atomic first answer for a fixed, separately allocated V3 Recovery item.
// Unlike the legacy put() journal, this never replaces a marked answer.
// Do not fall back to an unverified overwrite if IndexedDB is unavailable.
export async function saveFirstPinnedRecoveryAnswer(answer){
 const vocab=['french-vocab','latin-vocab'].includes(answer?.dailyTaskId);
 const validVocab=vocab&&answer.dailyTaskId===answer.subject+'-vocab'&&
   answer.mode==='y8vocab'&&typeof answer.vocabConcept==='string'&&
   answer.vocabConcept.startsWith(answer.subject+'-y'+answer.year+'-vocab-')&&
   answer.vocabConcept.length>(answer.subject+'-y'+answer.year+'-vocab-').length&&!answer.dailyVocab;
 if((!valid(answer)&&!pendingRecoveryReview(answer))||!(validVocab||['languages-standard','y8-standard-b','weakness-review','due-review','y8-standard-a','y8-mastery-a','y8-mastery-b','year9-light'].includes(answer.dailyTaskId))||
    !day(answer.recoveryFor)||!day(answer.day)||answer.formal!==true||answer.repair!==false||
    answer.assisted!==false||answer.hintUsed!==false||answer.scaffolded!==false||
    !['latin','french','chemistry','biology','physics'].includes(answer.subject)||
    ![8,9].includes(answer.year)||!answer.topicId||!answer.mode||
    !recoveryClock.inWindow(answer.day,answer.recoveryFor,answer.at))
   throw Error('Invalid pinned Recovery answer.');
 const slot=answer.slotId||answer.questionId;
 const attemptId=['v3-pinned-recovery',answer.recoveryFor,answer.dailyTaskId,slot].join(':');
 const entry={...answer,attemptId,id:attemptId};
 if(entry.adultGrade)throw Error('Adult grades require a separate authorised decision.');
 if(entry.reviewStatus!=null)combineProtectedFirstAnswers([entry]);
 return receiver.protect(entry,entry.reviewStatus==null);
}


// First answer for a released Maths Recovery slot. Separate key namespace
// from ordinary Maths Daily and from the five non-credit extra questions.
export async function saveFirstMathsRecoveryAnswer(answer){
 const slot=answer.slotId||answer.questionId;
 if(!valid(answer)||answer.subject!=='maths'||answer.year!==9||answer.dailyTaskId!=='maths-daily'||
  answer.formal!==true||answer.repair!==false||answer.assisted!==false||answer.hintUsed!==false||answer.scaffolded!==false||
  !day(answer.day)||!day(answer.recoveryFor)||!answer.bankVersion||!['A','B','C','D','E','F'].includes(answer.selectedOptionId)||
  !recoveryClock.inWindow(answer.day,answer.recoveryFor,answer.at)||
  !['maths-recovery','maths-recovery-extra'].some(prefix=>answer.attemptId===[prefix,answer.recoveryFor,slot].join(':')))
  throw Error('Invalid Maths Recovery answer.');
 const row={...answer,id:answer.attemptId};
 return receiver.protect(row,true);
}


// Strict snapshot for portable first answers, independent of the rolling
// 92-day ordinary replay limit. A failed database read cannot be called a
// complete backup. No generic put() is used for immutable first marks.
// First-mark writer for an ordinary fixed Daily slot. No XP/MP or task mutation.
// Validation is shared with portable backup, and the transaction is insert-only.
export async function saveFirstApprovedDailySlot(answer){
 const entry=combineProtectedFirstAnswers([answer])[0];
 if(!entry||!entry.attemptId.startsWith('v3-daily-slot:')||answer.recoveryFor||
   answer.formal!==true||answer.repair!==false||answer.assisted!==false||
   answer.hintUsed!==false||answer.scaffolded!==false)throw Error('Invalid Daily slot answer');
 const row={...entry,id:entry.attemptId};
 // A queued database writer can stall every readwrite transaction in WebKit,
 // even with disjoint stores. Reuse the same verified, per-ID protocol as
 // Maths. No Web Locks -> insert-only IDB; local quota -> same IDB envelope.
 return receiver.protect(row,true);
}
// The ordinary fixed-slot player must not interpret a failed IndexedDB
// read as an empty journal. Restrict the read to its own namespace so an
// unrelated historical Recovery row cannot prevent this task from opening.
export async function readFirstApprovedDailySlots(date,taskId){
 const prefix=day(date)&&taskId?'v3-daily-slot:'+date+':'+taskId+':':'v3-daily-slot:';
 return readScopedProtectedFirstAnswers([prefix]);
}
export async function readScopedProtectedFirstAnswers(prefixes){
 const matches=row=>prefixes.some(prefix=>key(row).startsWith(prefix));
 return combineProtectedFirstAnswers((await readWithReconnect(prefixes)).filter(matches),strictLocalRows().filter(matches));
}
export async function readProtectedFirstAnswers(){
 const rows=await receiver.combined(null,true);
 return combineProtectedFirstAnswers(rows,strictLocalRows());
}
export async function restoreProtectedFirstAnswers(entries){
 const incoming=combineProtectedFirstAnswers(entries);
 combineProtectedFirstAnswers(await readProtectedFirstAnswers(),incoming);
 if(!incoming.length)return [];
 const db=await open();
 // One transaction: either all missing first marks are added, or none.
 // Existing answers cannot be overwritten by backup restore.
 await deadline(new Promise((resolve,reject)=>{
  const tx=db.transaction(['control','first-answers'],'readwrite'),table=tx.objectStore('first-answers');
  let conflict=null;
  const req=table.getAll();
  req.onsuccess=()=>{
   try{
    const existing=req.result||[],merged=combineProtectedFirstAnswers(existing,strictLocalRows(),incoming);
    const current=new Map(existing.map(row=>[key(row),row]));
    for(const e of merged){
     const old=current.get(e.attemptId);
     if(!old)table.add({...e,id:e.attemptId});
     else if(e.adultGrade&&!old.adultGrade)table.put({...old,adultGrade:e.adultGrade});
    }
   }catch(error){conflict=error;tx.abort()}
  };
  tx.oncomplete=()=>resolve(true);
  tx.onabort=()=>reject(conflict||tx.error||Error('First-answer restore aborted'));
  tx.onerror=()=>reject(conflict||tx.error||Error('First-answer restore failed'));
 }),10000);
 const readback=await readProtectedFirstAnswers();
 const verified=combineProtectedFirstAnswers(readback,incoming);
 const rowsById=new Map(readback.map(e=>[e.attemptId,e]));
 if(verified.some(e=>JSON.stringify(rowsById.get(e.attemptId))!==JSON.stringify(e)))throw Error('First-answer restore readback incomplete');
 return readback;
}

// Serialize the short synchronous draft check without Web Locks. No schema
// changes or journal writes here. A late callback must never stage a choice.
export async function serialRecoveryDraft(run){
 const db=await open();
 return new Promise((resolve,reject)=>{
  let live=true,tx,value;
  const fail=()=>{if(!live)return;live=false;clearTimeout(timer);reject(Error('Cannot secure the original Recovery choice.'))};
  const timer=setTimeout(()=>{fail();try{tx?.abort()}catch{}},3000);
  try{
   tx=db.transaction(TABLE,'readwrite');
   tx.onabort=tx.onerror=fail;
   tx.oncomplete=()=>{if(live){live=false;clearTimeout(timer);resolve(value)}};
   tx.objectStore(TABLE).count().onsuccess=()=>{
    if(!live)return;
    try{value=run()}catch{fail()}
   };
  }catch{fail()}
 });
}

// Bridge the interval between committing a portable backup and the optional
// journal backfill. Missing first answers use the existing verified local
// receipt format, never a second award or a new answer namespace.
export function withRestoreReceiptLock(run){return receiver.restoreLock(run)}
export function stageRestoreReceipts(existing,incoming){
 const prior=new Map(existing.map(r=>[r.attemptId,r]));
 const merged=combineProtectedFirstAnswers(existing,...incoming);
 const added=merged.filter(r=>!prior.has(r.attemptId)||JSON.stringify(prior.get(r.attemptId))!==JSON.stringify(r));
 if(!added.length)return [];
 if(!added.every(validLocal))throw Error('Invalid restore authority')
 return added.map(e=>['lux-first-answer-v2:'+e.attemptId,e])
}
