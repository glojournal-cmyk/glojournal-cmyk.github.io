import {pendingRecoveryReview,recoveryReviewMark} from './recovery-review-receipt.js';
const sharedVault=globalThis[Symbol.for("lux.rc1.durable-study-evidence-20261018")]??={};
import * as recoveryClock from './recovery-policy.js';
import {combineProtectedFirstAnswers} from './recovery-first-answer-backup-20261206.js?runtime=3d252bedc0210001';
const moduleUrl=new URL(import.meta.url);
if(/^https?:$/.test(moduleUrl.protocol)&&moduleUrl.searchParams.get('runtime')!=='3d252bedc0210001')
 throw Error('Reload the current Scholar Garden version before opening the answer journal.');
// Append-only question evidence journal independent of Safari localStorage.
// Does not alter or delete learning, XP, pets, or dated Daily Records.
const DB="lux-scholar-answer-evidence-v1",TABLE="marked";
const day=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s);
const valid=e=>e&&e.questionId&&e.subject&&typeof e.correct==="boolean"&&
 typeof e.at==="string"&&(day(e.day)||day(e.recoveryFor))&&e.formal!==false&&
 (!e.repair||(e.correct===true&&["latin","french"].includes(e.dailyVocab)&&!e.recoveryFor));
const key=e=>String(e.attemptId||[e.at,e.subject,e.questionId,e.dailyTaskId||"",e.recoveryFor||""].join(":"));
// Compact, checked local fallback. Especially important on iPad if IndexedDB
// closes, is blocked, or the Safari page unloads after marking an answer.
const FALLBACK="lux-marked-answer-fallback-v1";
const FIELD_NAMES=["at","day","attemptId","questionId","correct","subject","year",
 "topicId","formal","repair","format","mode","dailyTaskId","dailyVocab",
 "vocabConcept","recoveryFor","slotId","rubricVersion","marksEarned","marksPossible",
 // Preserve Maths first-A-F-attempt and assistance flags even when IndexedDB
 // is unavailable and Safari falls back to its compact local answer journal.
 "bankVersion","selectedOptionId","assisted","hintUsed","scaffolded"];
const sameEvidence=(a,b)=>FIELD_NAMES.every(k=>(a[k]??null)===(b[k]??null));
function fallbackRead(){
 try{
  const rows=JSON.parse(localStorage.getItem(FALLBACK)||"[]");
  return Array.isArray(rows)?rows.filter(valid):[];
 }catch{return []}
}
function fallbackSave(entry){
 try{
  if(typeof localStorage==="undefined")return false;
  const rows=JSON.parse(localStorage.getItem(FALLBACK)??"[]"),id=key(entry);
  if(!Array.isArray(rows)||!rows.every(valid))return false;
  const prior=rows.find(e=>key(e)===id);
  if(prior)return sameEvidence(prior,entry);
  const compact={};
  for(const field of FIELD_NAMES)if(entry[field]!=null)compact[field]=entry[field];
  const out=[...rows,compact].sort((a,b)=>a.at.localeCompare(b.at));
  const serialized=JSON.stringify(out);
  localStorage.setItem(FALLBACK,serialized);
  return localStorage.getItem(FALLBACK)===serialized;
 }catch{return false}
}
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
 if(typeof indexedDB==="undefined")return Promise.reject(Error("IndexedDB unavailable"));
 if(sharedVault.opening)return sharedVault.opening;
 const connect=()=>new Promise((resolve,reject)=>{
   const req=indexedDB.open(DB,1);
   let expired=false;
   const timer=setTimeout(()=>{
     expired=true;
     reject(Error("IndexedDB answer journal timeout"));
   },5000);
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(TABLE))
     req.result.createObjectStore(TABLE,{keyPath:"id"})};
   req.onsuccess=()=>{
     clearTimeout(timer);
     const db=req.result;
     if(expired){db.close();return}
     const reset=()=>{if(sharedVault.opening===connection)sharedVault.opening=null};
     db.onversionchange=()=>{db.close();reset()};
     db.onclose=reset;
     resolve(db);
   };
   req.onerror=()=>{clearTimeout(timer);reject(req.error||Error("Answer journal unavailable"))};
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
   if(!Array.isArray(rows)||!rows.length||!rows.every(valid)||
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
   if(!verified||localStorage.getItem(FALLBACK)!==raw)return 0;
   // Only the redundant local representation is removed; every original
   // field is present in a separately committed and read-back journal row.
   localStorage.removeItem(FALLBACK);
   return rows.length;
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
function workerRequest(operation,entry,prefixes=null){
 const worker=new Worker(new URL('./first-answer-worker-20261212.js?runtime=3d252bedc0210001',import.meta.url),{type:'module'});
 const result=new Promise((resolve,reject)=>{
   worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data.value);
   worker.onerror=()=>reject(Error('Answer journal worker unavailable'));
   worker.postMessage({operation,entry,prefixes});
 });
 return deadline(result,15000).finally(()=>worker.terminate());
}
function keyRanges(prefixes){
 if(prefixes==null)return [undefined];
 if(!Array.isArray(prefixes)||!prefixes.length||prefixes.some(p=>typeof p!=="string"||!p.length))throw Error("Invalid answer journal key scope");
 return [...new Set(prefixes)].map(p=>IDBKeyRange.bound(p,p+"\uffff"));
}
export async function readJournalRows(prefixes=null){
 const db=await open();
 return deadline(new Promise((resolve,reject)=>{
   const tx=db.transaction(TABLE,'readonly'),store=tx.objectStore(TABLE),requests=keyRanges(prefixes).map(range=>store.getAll(range));
   tx.oncomplete=()=>resolve(requests.flatMap(req=>req.result||[]));
   tx.onerror=tx.onabort=()=>reject(tx.error||Error('Answer read aborted'));
 }),3500);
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
 return combineProtectedFirstAnswers(rows.filter(row=>row?.reviewStatus==='pending')).filter(row=>!row.adultGrade);
}
export async function readMarkedAnswers(prefixes=null){
 let dbEntries=[];
 try{
   dbEntries=await readWithReconnect(prefixes);
 }catch(error){
   if(!fallbackRead().length)warn(error);
 }
 // A page can close after atomic check-in and before the regular evidence mirror.
 // Never let a checkpoint override a formal first answer.
 let checked=[];
 try{
   checked=await readCheckedEvidence(prefixes);
 }catch(error){warn(error)}
 const inScope=e=>prefixes===null||prefixes.some(prefix=>key(e).startsWith(prefix));
 const rows=[...dbEntries,...fallbackRead()].map(e=>e?.reviewStatus==='pending'?recoveryReviewMark(e):e).filter(e=>valid(e)&&inScope(e));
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
 return extra.length?[...base,...extra]
   .sort((a,b)=>String(a.at||"").localeCompare(String(b.at||""))):base;
}

// Keep the exact first choice through one reconnect. An earlier transaction
// may have committed during suspension, so every retry reads before inserting.

async function insertFirstAnswer(entry){
 if(sharedVault.preferWorkerWrites){
   try{return await workerRequest('insert',entry)}
   catch{sharedVault.preferWorkerWrites=false}
 }
 for(let attempt=0;attempt<2;attempt++){
   let db,tx;
   try{
     db=await open();
     return await deadline(new Promise((resolve,reject)=>{
       tx=db.transaction(TABLE,'readwrite');
       const table=tx.objectStore(TABLE);
       const request=table.get(entry.id);
       let first;
       request.onsuccess=()=>{
         first=request.result||entry;
         if(!request.result)table.add(entry);
       };
       tx.oncomplete=()=>resolve(first);
       tx.onabort=()=>reject(tx.error||Error('Answer save aborted'));
       tx.onerror=()=>reject(tx.error||Error('Answer save failed'));
     }),3000);
   }catch(error){
     try{tx?.abort()}catch{}
     if(db){if(sharedVault.opening&&await sharedVault.opening===db)sharedVault.opening=null;db.close()}
     if(attempt===1)throw error;
     if(typeof window!=='undefined'&&typeof Worker==='function'){
       try{
         const first=await workerRequest('insert',entry);
         sharedVault.preferWorkerWrites=true;
         return first;
       }catch{}
     }
   }
 }
}

// Read and insert within the same transaction so two tabs cannot replace a
// first Maths choice. Use the existing journal that Home replays on pageshow.
export async function saveFirstMathsAnswer(answer){
 if(!valid(answer)||answer.dailyTaskId!=='maths-daily'||answer.subject!=='maths'||
    answer.year!==9||answer.formal!==true||answer.repair||answer.assisted||
    answer.hintUsed||answer.scaffolded||answer.recoveryFor||
    !['A','B','C','D','E','F'].includes(answer.selectedOptionId)){
   throw Error('Invalid Maths Daily answer.');
 }
 const attemptId=['maths-daily',answer.day,answer.questionId].join(':');
 const entry={...answer,attemptId,id:attemptId};
 return insertFirstAnswer(entry);
}

export async function readFirstMathsAnswer(answer){
 const id=['maths-daily',answer.day,answer.questionId].join(':');
 try {
   const db=await open();
   return await deadline(new Promise((resolve,reject)=>{
     const tx=db.transaction(TABLE,'readonly'),request=tx.objectStore(TABLE).get(id);
     tx.oncomplete=()=>resolve(request.result||null);
     tx.onerror=tx.onabort=()=>reject(tx.error||Error('Maths first answer could not be read back'));
   }),3500,'Maths first-answer read timed out');
 } catch(error) {
   // Read-only recovery through the existing worker. Never invent a mark
   // or overwrite an unknown first answer when the primary journal stalls.
   if(typeof Worker!=='function')throw error;
   const rows=await workerRequest('read',null,[id]);
   return rows.find(row=>row.id===id&&row.attemptId===id)||null;
 }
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
 return insertFirstAnswer(entry);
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
 return insertFirstAnswer({...answer,id:answer.attemptId});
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
 return insertFirstAnswer({...entry,id:entry.attemptId});
}
// The ordinary fixed-slot player must not interpret a failed IndexedDB
// read as an empty journal. Restrict the read to its own namespace so an
// unrelated historical Recovery row cannot prevent this task from opening.
export async function readFirstApprovedDailySlots(){
 const rows=await readWithReconnect();
 return combineProtectedFirstAnswers(rows.filter(e=>String(e?.attemptId||'').startsWith('v3-daily-slot:')));
}
export async function readProtectedFirstAnswers(){
 const rows=await readWithReconnect();
 return combineProtectedFirstAnswers(rows,fallbackRead());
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
    const existing=req.result||[],merged=combineProtectedFirstAnswers(existing,fallbackRead(),incoming);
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
