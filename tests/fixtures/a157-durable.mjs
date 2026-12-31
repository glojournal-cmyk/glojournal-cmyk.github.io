import {appendIndexed} from '../../assets/formal-history-date-index-20261228.js?runtime=a157202612310001';
import {pendingRecoveryReview,recoveryReviewMark} from '../../assets/recovery-review-receipt.js';
const sharedVault=globalThis[Symbol.for("lux.rc1.durable-study-evidence-20261018")]??={};
import * as recoveryClock from '../../assets/recovery-policy.js';
import {combineProtectedFirstAnswers,protectedFirstAnswer} from '../../assets/recovery-first-answer-backup-20261206.js?runtime=a157202612310001';
const moduleUrl=new URL(import.meta.url);
if(/^https?:$/.test(moduleUrl.protocol)&&moduleUrl.searchParams.get('runtime')!=='a157202612310001')
 throw Error('Reload the current Scholar Garden version before opening the answer journal.');
// Append-only question evidence journal independent of Safari localStorage.
// Does not alter or delete learning, XP, pets, or dated Daily Records.
const DB="lux-scholar-answer-evidence-v1",TABLE="marked";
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
 try{
  if(typeof localStorage==="undefined")return false;
  const rows=JSON.parse(localStorage.getItem(FALLBACK)??"[]"),id=key(entry);
  if(!Array.isArray(rows)||!rows.every(validLocal))return false;
  const prior=rows.find(e=>key(e)===id);
  if(prior)return sameEvidence(prior,entry);
  const compact={};
  for(const field of FIELD_NAMES)if(entry[field]!=null)compact[field]=entry[field];
  if(entry.reviewStatus==='pending')compact.correct=null;
  const out=[...rows,compact].sort((a,b)=>a.at.localeCompare(b.at));
  const serialized=JSON.stringify(out);
  localStorage.setItem(FALLBACK,serialized);
  return localStorage.getItem(FALLBACK)===serialized;
 }catch{return false}
}
// Existing compact receipt journal is also the Maths Daily durable local
// journal. The origin lock prevents concurrent Maths pages from choosing
// different first answers or dropping each other's receipts. Do not queue a
// delayed mutation after an acquisition refusal.
const MATHS_RECEIPT_LOCK="lux-maths-first-answer-fallback-v1";
async function withMathsReceiptLock(run){
 const locks=globalThis.navigator?.locks;
 if(typeof locks?.request!=="function")throw Error("Maths receipt lock unavailable");
 let waiting=true,timer;
 return new Promise((resolve,reject)=>{
   timer=setTimeout(()=>{waiting=false;reject(Error("Maths receipt lock unavailable"))},3000);
   try{
     Promise.resolve(locks.request(MATHS_RECEIPT_LOCK,{mode:"exclusive",ifAvailable:true},lock=>{
       if(!waiting)return;
       waiting=false;clearTimeout(timer);
       if(!lock)throw Error("Another page is saving a Maths receipt. Retry the original choice.");
       return run();
     })).then(value=>{clearTimeout(timer);resolve(value)},error=>{clearTimeout(timer);reject(error)});
   }catch(error){waiting=false;clearTimeout(timer);reject(error)}
 });
}
function strictFirstAnswerFallback(id){
 const raw=localStorage.getItem(FALLBACK),rows=JSON.parse(raw??"[]");
 if(!Array.isArray(rows)||!rows.every(validLocal))throw Error("Existing answer fallback could not be verified");
 const matches=rows.filter(row=>key(row)===id);
 if(!matches.length)return null;
 // Return the canonical protected first mark; no IDB id on a local receipt.
 const known=combineProtectedFirstAnswers(matches);
 if(known.length!==1||known[0].attemptId!==id)throw Error("Conflicting local first answer");
 return known[0];
}
const workbookFirstAnswer=row=>row?.subject==='physics'&&String(row.questionId||'').startsWith('physics-thermal-20261230-workbook-')&&
 ['v3-daily-slot:','v3-pinned-recovery:'].some(prefix=>String(row.attemptId||'').startsWith(prefix));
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
function open(){
 if(typeof indexedDB==="undefined"){
   mathsTrace("IDB open unavailable",{},Error("IndexedDB unavailable"));
   return Promise.reject(Error("IndexedDB unavailable"));
 }
 if(sharedVault.opening){mathsTrace("IDB reuse connection promise");return sharedVault.opening}
 const connect=()=>new Promise((resolve,reject)=>{
   const started=diagnosticNow();
   mathsTrace("IDB open start");
   let req;
   try{req=indexedDB.open(DB,1)}catch(error){mathsTrace("IDB open threw",{ms:Math.round(diagnosticNow()-started)},error);throw error}
   let expired=false;
   const timer=setTimeout(()=>{
     expired=true;
     mathsTrace("IDB open timeout",{ms:Math.round(diagnosticNow()-started)},Error("IndexedDB answer journal timeout"));
     reject(Error("IndexedDB answer journal timeout"));
   },5000);
   req.onblocked=()=>mathsTrace("IDB open blocked",{ms:Math.round(diagnosticNow()-started)});
   req.onupgradeneeded=()=>{mathsTrace("IDB upgrade needed");if(!req.result.objectStoreNames.contains(TABLE))
     req.result.createObjectStore(TABLE,{keyPath:"id"})};
   req.onsuccess=()=>{
     clearTimeout(timer);
     const db=req.result;
     if(expired){mathsTrace("IDB late open closed",{ms:Math.round(diagnosticNow()-started)});db.close();return}
     mathsTrace("IDB open success",{ms:Math.round(diagnosticNow()-started)});
     const reset=()=>{if(sharedVault.opening===connection)sharedVault.opening=null};
     db.onversionchange=()=>{mathsTrace("IDB version change");db.close();reset()};
     db.onclose=()=>{mathsTrace("IDB connection closed");reset()};
     resolve(db);
   };
   req.onerror=()=>{clearTimeout(timer);const error=req.error||Error("Answer journal unavailable");mathsTrace("IDB open error",{ms:Math.round(diagnosticNow()-started)},error);reject(error)};
 });
 const connection=connect().catch(connect).catch(error=>{
   if(sharedVault.opening===connection)sharedVault.opening=null;
   throw error;
 });
 sharedVault.opening=connection;
 return connection;
}
function warn(error){try{window.dispatchEvent(new CustomEvent("scholar:storage-status",{
 detail:{saved:false,durableEvidence:false,error:String(error?.message||error)}
}))}catch{}}
export function saveMarkedAnswer(entry){
 if(!valid(entry)||String(entry.attemptId||'').startsWith('v3-daily-slot:'))return Promise.resolve(false);
 // Vocabulary answers are checked synchronously before the async IDB write.
 // This prevents a correct word from being lost on Safari pagehide.
 const existing=fallbackRead().find(e=>key(e)===key(entry));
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
export async function archiveVerifiedAnswerFallback(){
 let raw,rows,active,expired=false;
 try{
   raw=localStorage.getItem(FALLBACK);
   if(raw===null)return 0;
   rows=JSON.parse(raw);
   if(!Array.isArray(rows)||!rows.length||!rows.every(validLocal)||
      new Set(rows.map(key)).size!==rows.length)return 0;
   const exact=(stored,source)=>stored&&Object.keys(source).every(k=>
     JSON.stringify(stored[k])===JSON.stringify(source[k]));
   const db=await open();
   const write=new Promise((resolve,reject)=>{
     const tx=active=db.transaction(TABLE,"readwrite"),table=tx.objectStore(TABLE);
     tx.oncomplete=()=>resolve(true);
     tx.onerror=()=>reject(tx.error||Error("Fallback archive write failed"));
     tx.onabort=()=>reject(tx.error||Error("Fallback archive conflict or abort"));
     for(const source of rows){
       const id=key(source),req=table.get(id);
       req.onsuccess=()=>{
         if(expired)return;
         if(req.result===undefined)table.add({...source,id});
         else if(!exact(req.result,source))tx.abort();
       };
     }
   });
   await deadline(write,10000,"Fallback archive write timed out");
   active=null;
   const verified=await deadline(new Promise((resolve,reject)=>{
     const tx=active=db.transaction(TABLE,"readonly"),req=tx.objectStore(TABLE).getAll();
     tx.oncomplete=()=>{
       const archived=new Map((req.result||[]).map(row=>[row.id,row]));
       resolve(rows.every(row=>exact(archived.get(key(row)),row)));
     };
     tx.onerror=()=>reject(tx.error||Error("Fallback archive read failed"));
     tx.onabort=()=>reject(tx.error||Error("Fallback archive read aborted"));
   }),10000,"Fallback archive verification timed out");
   if(!verified)return 0;
   const cleanup=()=>{
     if(localStorage.getItem(FALLBACK)!==raw)return 0;
     // The archive has every original field, committed and read back. Keep
     // all pending choices except exact, now redundant Maths staging records.
     localStorage.removeItem(FALLBACK);
     for(const row of rows.filter(row=>String(row.attemptId||"").startsWith("maths-daily:"))){
       try{
         const pendingKey="lux-maths-daily-pending-v1:"+row.day+":"+row.questionId;
         const held=JSON.parse(localStorage.getItem(pendingKey)||"null");
         if(held?.choice===row.selectedOptionId&&held.at===row.at)localStorage.removeItem(pendingKey);
       }catch{}
     }
     return rows.length;
   };
   // Use the same origin lock as the protected writers.
   if(rows.some(protectedFirstAnswer)&&typeof globalThis.navigator?.locks?.request==="function")
     return await withMathsReceiptLock(cleanup);
   return cleanup();
 }catch{
   expired=true;try{active?.abort()}catch{}
   return 0;
 }
}
// A replacement requires a strict absence check, not the normal best-effort
// journal replay (which can return an empty list on storage failure).
export async function hasDatedAnswerTrace(date){
 const matches=e=>e?.recoveryFor===date||(e?.day===date&&e?.dailyTaskId);
 const raw=localStorage.getItem(FALLBACK),fallback=raw===null?[]:JSON.parse(raw);
 if(!Array.isArray(fallback))throw Error('Unverified answer fallback');
 if(fallback.some(matches))return true;
 const db=await open();
 return deadline(new Promise((resolve,reject)=>{
  const tx=db.transaction(TABLE,'readonly'),request=tx.objectStore(TABLE).openCursor();
  let found=false;
  request.onsuccess=()=>{
   const cursor=request.result;if(!cursor)return;
   if(matches(cursor.value)){found=true;return}
   cursor.continue();
  };
  tx.oncomplete=()=>resolve(found);
  tx.onerror=()=>reject(tx.error||Error('Answer trace read failed'));
  tx.onabort=()=>reject(tx.error||Error('Answer trace read aborted'));
 }),10000);
}
// A suspended page can keep its IndexedDB connection stalled. A dedicated
// worker can reopen the same database and replay the same insert-only write.
function workerRequest(operation,entry,prefixes=null,saveOp=null){
 const tracing=typeof globalThis.__luxMathsDailyDiagnostic==='function';
 const url=new URL('./first-answer-worker-20261212.js?runtime=a157202612310001',import.meta.url);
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
export async function readJournalRows(prefixes=null){
 const started=diagnosticNow();mathsTrace("Journal scoped read start",{scoped:prefixes!==null});
 const db=await open();
 const read=deadline(new Promise((resolve,reject)=>{
   const tx=db.transaction(TABLE,'readonly'),store=tx.objectStore(TABLE),requests=keyRanges(prefixes).map(range=>store.getAll(range));
   mathsTrace("Journal readonly transaction started");
   tx.oncomplete=()=>{const rows=requests.flatMap(req=>req.result||[]);mathsTrace("Journal readonly completed",{ms:Math.round(diagnosticNow()-started),rows:rows.length});resolve(rows)};
   tx.onerror=tx.onabort=()=>{const error=tx.error||Error('Answer read aborted');mathsTrace("Journal readonly "+(tx.error?'error':'abort'),{ms:Math.round(diagnosticNow()-started)},error);reject(error)};
 }),3500);
 if(typeof globalThis.__luxMathsDailyDiagnostic==='function')void read.catch(error=>mathsTrace("Journal scoped read failed",{ms:Math.round(diagnosticNow()-started)},error));
 return read;
}
async function readWithReconnect(prefixes=null){
 try{return await readJournalRows(prefixes)}
 catch(error){
   if(typeof Worker!=='function')throw error;
   return workerRequest('read',null,prefixes);
 }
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
 if(!db)return [];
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
   if(!fallbackRead().length)warn(error);
 }
 // A page can close after atomic check-in and before the regular evidence mirror.
 // Never let a checkpoint override a formal first answer.
 let checked=[];
 try{
   checked=await readCheckedEvidence(prefixes);
 }catch(error){mathsTrace("Checked evidence read failed",{},error);warn(error)}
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

async function insertFirstAnswer(entry,onStall){
 if(sharedVault.preferWorkerWrites){
   mathsTrace("Insert prefers worker");
   try{return await workerRequest('insert',entry)}
   catch(error){mathsTrace("Preferred worker failed",{},error);sharedVault.preferWorkerWrites=false}
 }
 for(let attempt=0;attempt<2;attempt++){
   let db,tx,connection;
   const started=diagnosticNow(),attemptNumber=attempt+1;
   mathsTrace("First insert attempt",{attempt:attemptNumber});
   try{
     connection=open();
     db=await connection;
     return await deadline(new Promise((resolve,reject)=>{
       tx=db.transaction(TABLE,'readwrite');
       mathsTrace("First insert transaction started",{attempt:attemptNumber});
       const table=tx.objectStore(TABLE);
       const request=table.get(entry.id);
       let first;
       if(typeof globalThis.__luxMathsDailyDiagnostic==='function')request.addEventListener('error',()=>mathsTrace("First existing-row get error",{attempt:attemptNumber},request.error));
       request.onsuccess=()=>{
         first=request.result||entry;
         mathsTrace("First existing-row get success",{attempt:attemptNumber,found:!!request.result});
         if(!request.result){
           const add=table.add(entry);
           mathsTrace("First insert add requested",{attempt:attemptNumber});
           if(typeof globalThis.__luxMathsDailyDiagnostic==='function'){
             add.addEventListener('success',()=>mathsTrace("First insert add success",{attempt:attemptNumber}));
             add.addEventListener('error',()=>mathsTrace("First insert add error",{attempt:attemptNumber},add.error));
           }
         }
       };
       tx.oncomplete=()=>{mathsTrace("First insert transaction COMPLETE",{attempt:attemptNumber,ms:Math.round(diagnosticNow()-started)});resolve(first)};
       tx.onabort=()=>{const error=tx.error||Error('Answer save aborted');mathsTrace("First insert transaction ABORT",{attempt:attemptNumber,ms:Math.round(diagnosticNow()-started)},error);reject(error)};
       tx.onerror=()=>{const error=tx.error||Error('Answer save failed');mathsTrace("First insert transaction ERROR",{attempt:attemptNumber,ms:Math.round(diagnosticNow()-started)},error);reject(error)};
     }),3000);
   }catch(error){
     mathsTrace("First insert attempt failed",{attempt:attemptNumber,ms:Math.round(diagnosticNow()-started),transactionStarted:!!tx},error);
     try{tx?.abort()}catch{}
     // Retire only the failed connection. A replacement's opening promise may
     // reject or remain unresolved; awaiting it here would block worker fallback.
     if(db){if(sharedVault.opening===connection)sharedVault.opening=null;db.close()}
     if(attempt===1)throw error;
     // A second writer to the same blocked database can hold the receipt
     // lock for another 18s. Only the locked, journal-first path may
     // reconcile an uncertain commit before starting that worker.
     if(tx && onStall && error?.message==="IndexedDB answer journal timeout"){
       const saved=await onStall(error);
       if(saved)return saved;
     }
     if(typeof window!=='undefined'&&typeof Worker==='function'){
       try{
         const first=await workerRequest('insert',entry);
         sharedVault.preferWorkerWrites=true;
         return first;
       }catch(error){mathsTrace("Insert worker fallback failed",{},error)}
     }
   }
 }
}

// Maths Daily has a canonical primary key. An atomic add is sufficient to
// protect the first answer: a duplicate MUST fail, never replace the winner.
// Avoid a readwrite get -> onsuccess -> add chain and explicitly request commit
// where supported. Independently verify the actual stored row, including when
// an acknowledgement is lost. Other Daily/Recovery writers are unchanged.
let mathsOperationSequence=0;
const nextMathsOp=()=> (typeof window==='undefined'?'worker-':'page-')+(++mathsOperationSequence);
async function addMathsFirstAnswer(entry,saveOp){
 const op=nextMathsOp(),started=diagnosticNow();
 let connection,db,tx,request,requestError,stage='open';
 const trace=(label,detail={},error)=>mathsTrace(label,{saveOp,op,ms:Math.round(diagnosticNow()-started),...detail},error);
 try{
   connection=open();db=await connection;stage='readwrite';
   await deadline(new Promise((resolve,reject)=>{
     try{
       tx=db.transaction(TABLE,'readwrite');
       tx.oncomplete=()=>{trace("Maths add transaction COMPLETE");resolve(true)};
       tx.onabort=()=>{const error=requestError||tx.error||Error("Maths add transaction aborted");trace("Maths add transaction ABORT",{},error);reject(error)};
       tx.onerror=()=>{trace("Maths add transaction error",{},requestError||tx.error||Error("Maths add request failed"))};
       trace("Maths add transaction started");
       // No asynchronous callback is needed to enqueue the sole write.
       request=tx.objectStore(TABLE).add(entry);stage='add';
       request.onsuccess=()=>{stage='commit';trace("Maths add request success")};
       request.onerror=()=>{requestError=request.error||Error("Maths add request failed");trace("Maths add request error",{},requestError)};
       if(typeof tx.commit==='function'){
         try{tx.commit();trace("Maths explicit commit requested")}
         catch(error){trace("Maths explicit commit unavailable; awaiting transaction outcome",{},error)}
       }
     }catch(error){reject(error)}
   }),3000,'Maths first-answer write timed out');
   trace("Maths add promise settled");
 }catch(error){
   trace("Maths add rejected",{stage},error);
   try{tx?.abort()}catch{}
   if(db&&error?.name!=='ConstraintError'){
     if(sharedVault.opening===connection)sharedVault.opening=null;
     try{db.close()}catch{}
   }
   throw error;
 }
}

export async function saveFirstMathsAnswer(answer,{recoverPending=false}={}){
 if(!valid(answer)||answer.dailyTaskId!=='maths-daily'||answer.subject!=='maths'||
    answer.year!==9||answer.formal!==true||answer.repair||answer.assisted||
    answer.hintUsed||answer.scaffolded||answer.recoveryFor||
    !['A','B','C','D','E','F'].includes(answer.selectedOptionId)){
   throw Error('Invalid Maths Daily answer.');
 }
 const attemptId=['maths-daily',answer.day,answer.questionId].join(':');
 const entry={...answer,attemptId,id:attemptId},saveOp=nextMathsOp();
 return saveProtectedFirstAnswer(entry,()=>saveMathsViaJournal(entry,saveOp,recoverPending),saveOp);
}

async function saveProtectedFirstAnswer(entry,saveViaJournal,saveOp=null,journalFirst=false){
 const {attemptId}=entry;
 // On the physical iPad the exact readonly lookup succeeds while the
 // readwrite transaction never verifies. Use the existing compact fallback
 // as a durable formal first-answer receipt, not a draft, with the same ID
 // already understood by Home, backup, restore and verified archival.
 const canLocal=typeof localStorage!=="undefined"&&typeof globalThis.navigator?.locks?.request==="function";
 if(canLocal){
   const local=await withMathsReceiptLock(async()=>{
     const prior=strictFirstAnswerFallback(attemptId);
     if(prior&&!journalFirst){mathsTrace("Existing durable Maths local receipt recovered",{saveOp,found:true});return prior}
     // Never treat an unavailable read as absence. A prior committed IDB row
     // wins. Exact readonly lookup is the ONLY IDB dependency for a new mark.
     const stored=await readExactFirstAnswer(attemptId,saveOp);
     const latest=strictFirstAnswerFallback(attemptId);
     if(stored){
       if(latest)return combineProtectedFirstAnswers([stored],[latest])[0];
       mathsTrace("Existing durable journal first answer recovered",{saveOp,found:true});return stored;
     }
     if(latest)return latest;
     // Validate canonical data before writing, then use the existing
     // insert-only byte-verified local fallback. No history/state hydration.
     const canonical=combineProtectedFirstAnswers([entry])[0];
     if(!canonical||canonical.attemptId!==attemptId)throw Error("Invalid protected receipt");
     if(journalFirst){
       if(!EXTEND_PROTECTED_FALLBACK)return saveViaJournal();
       const reconcile=async(error,allowWorker=false)=>{
         // A timed-out insert may already have committed. Re-read before using local.
         const committed=await readExactFirstAnswer(attemptId,saveOp);
         const held=strictFirstAnswerFallback(attemptId);
         if(committed||held)return combineProtectedFirstAnswers([committed,held].filter(Boolean))[0];
         if(!fallbackSave(canonical)){
           if(allowWorker)return null;
           throw error;
         }
         const back=strictFirstAnswerFallback(attemptId);
         if(!back||!sameEvidence(back,canonical))throw Error('Protected receipt not verified');
         return back;
       };
       try{return await saveViaJournal(error=>reconcile(error,true))}
       catch(error){return reconcile(error)}
     }
     if(fallbackSave(canonical)){
       const verified=strictFirstAnswerFallback(attemptId);
       if(!verified||!sameEvidence(verified,canonical))throw Error("Local receipt readback mismatch");
       mathsTrace("Durable Maths local receipt verified",{saveOp,found:true});return verified;
     }
     // A quota error can still leave a valid receipt or an unchanged store;
     // do not initiate an alternative write if the local result is ambiguous.
     const after=strictFirstAnswerFallback(attemptId);
     if(after){combineProtectedFirstAnswers([canonical],[after]);return after}
     mathsTrace("Maths local receipt unavailable; trying compatible journal",{saveOp});
     // Keep the same lock through the fallback so a second page cannot
     // establish a different local first answer during an IDB insert.
     return saveViaJournal();
   });
   return local;
 }else if(typeof localStorage!=="undefined"){
   // Without cross-tab locking, do not create a new local first answer.
   // Continue to honor receipts created earlier by a lock-capable browser.
   const prior=strictFirstAnswerFallback(attemptId);
   if(prior)return prior;
 }
 return saveViaJournal();
}

async function saveMathsViaJournal(entry,saveOp,recoverPending){
 const canWorker=typeof window!=='undefined'&&typeof Worker==='function';
 let failure;
 if(recoverPending){
   try{
     const first=await readFirstMathsAnswer(entry,saveOp);
     if(first){mathsTrace("Recovered existing pending first answer",{saveOp,found:true});return first}
   }catch(error){mathsTrace("Pending first-answer lookup failed; trying insert-only save",{saveOp},error)}
 }
 // A readback is required even after COMPLETE. Read the exact key before
 // trying another insertion so an already committed first choice wins.
 // In a worker never recursively launch further workers.
 for(const method of canWorker?['page','worker','page']:['local']){
   try{
     if(method==='worker'){
       const first=await workerRequest('insert',entry,null,saveOp);
       if(first?.id===entry.id&&first.attemptId===entry.id)return first;
       throw Error('Maths save worker did not return the verified answer');
     }
     await addMathsFirstAnswer(entry,saveOp);
   }catch(error){
     failure=error;mathsTrace("Maths write attempt rejected",{saveOp,method},error);
   }
   try{
     const first=await readFirstMathsAnswer(entry,saveOp);
     mathsTrace("Maths exact verification settled",{saveOp,method,found:!!first});
     if(first)return first;
     failure=Error('Maths first answer not present after write attempt: '+(failure?.message||'readback empty'));
   }catch(error){failure=error;mathsTrace("Maths readback rejected",{saveOp,method},error)}
 }
 throw failure||Error('Maths first answer was not verified');
}

export async function readFirstMathsAnswer(answer,saveOp=null){
 return readExactFirstAnswer(['maths-daily',answer.day,answer.questionId].join(':'),saveOp);
}
async function readExactFirstAnswer(id,saveOp){
 const op=nextMathsOp(),started=diagnosticNow();
 const trace=(label,detail={},error)=>mathsTrace(label,{saveOp,op,ms:Math.round(diagnosticNow()-started),...detail},error);
 trace("Exact first-answer readback start");
 let connection,db,tx;
 try {
   connection=open();db=await connection;
   const first=await deadline(new Promise((resolve,reject)=>{
     try{
       tx=db.transaction(TABLE,'readonly');
       tx.oncomplete=()=>{
         try{
           const row=request.result||null;
           if(row&&(row.id!==id||row.attemptId!==id))throw Error('Maths readback identity mismatch');
           trace("Exact readback transaction COMPLETE",{found:!!row});resolve(row);
         }catch(error){reject(error)}
       };
       tx.onerror=tx.onabort=()=>reject(tx.error||Error('Maths first answer could not be read back'));
       const request=tx.objectStore(TABLE).get(id);
       trace("Exact readback transaction started");
       request.onerror=()=>reject(request.error||Error('Maths exact read request failed'));
     }catch(error){reject(error)}
   }),3500,'Maths first-answer read timed out');
   trace("Exact readback promise settled",{found:!!first});return first;
 }catch(error){
   trace("Exact first-answer readback failed",{},error);
   try{tx?.abort()}catch{}
   if(db){if(sharedVault.opening===connection)sharedVault.opening=null;try{db.close()}catch{}}
   // The worker's scoped reader is independent of a stuck page connection.
   if(typeof window==='undefined'||typeof Worker!=='function')throw error;
   const rows=await workerRequest('read',null,[id],saveOp);
   const found=rows.find(row=>row.id===id&&row.attemptId===id)||null;
   trace("Exact readback worker result",{found:!!found});return found;
 }
}


// Manual, read-only count for comparing device contexts AFTER the save trace.
// Reuse an existing connection; do not open/create a database for diagnostics.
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
 return saveProtectedFirstAnswer(entry,onStall=>insertFirstAnswer(entry,onStall),null,!workbookFirstAnswer(entry)||entry.reviewStatus!=null);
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
 return saveProtectedFirstAnswer(row,onStall=>insertFirstAnswer(row,onStall),null,true);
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
 return saveProtectedFirstAnswer(row,onStall=>insertFirstAnswer(row,onStall),null,!workbookFirstAnswer(row));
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
 const rows=await readWithReconnect();
 return combineProtectedFirstAnswers(rows,strictLocalRows());
}
export async function restoreProtectedFirstAnswers(entries){
 const incoming=combineProtectedFirstAnswers(entries);
 if(!incoming.length)return [];
 const db=await open();
 // One transaction: either all missing first marks are added, or none.
 // Existing answers cannot be overwritten by backup restore.
 await deadline(new Promise((resolve,reject)=>{
  const tx=db.transaction(TABLE,'readwrite'),table=tx.objectStore(TABLE);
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
export function withRestoreReceiptLock(run){return withMathsReceiptLock(run)}
export function stageRestoreReceipts(existing,incoming){
 const prior=new Map(existing.map(r=>[r.attemptId,r]));
 const merged=combineProtectedFirstAnswers(existing,...incoming);
 const added=merged.filter(r=>!prior.has(r.attemptId)||JSON.stringify(prior.get(r.attemptId))!==JSON.stringify(r));
 if(!added.length)return [];
 const replacements=new Set(added.map(r=>r.attemptId));
 if(!added.every(validLocal))throw Error("Cannot stage an invalid first answer");
 const out=[...strictLocalRows().filter(r=>!replacements.has(r.attemptId)),...added];
 combineProtectedFirstAnswers(out,merged);
 return [[FALLBACK,out]];
}
