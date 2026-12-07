import {combineProtectedFirstAnswers} from './recovery-first-answer-backup-20261206.js';
// Append-only question evidence journal independent of Safari localStorage.
// Does not alter or delete learning, XP, pets, or dated Daily Records.
const DB="lux-scholar-answer-evidence-v1",TABLE="marked";let opening=null;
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
 "vocabConcept","recoveryFor","slotId",
 // Preserve Maths first-A-F-attempt and assistance flags even when IndexedDB
 // is unavailable and Safari falls back to its compact local answer journal.
 "bankVersion","selectedOptionId","assisted","hintUsed","scaffolded"];
function fallbackRead(){
 try{
  const rows=JSON.parse(localStorage.getItem(FALLBACK)||"[]");
  return Array.isArray(rows)?rows.filter(valid):[];
 }catch{return []}
}
function fallbackSave(entry){
 try{
  if(typeof localStorage==="undefined")return false;
  const rows=fallbackRead(),id=key(entry);
  if(rows.some(e=>key(e)===id))return true;
  const compact={};
  for(const field of FIELD_NAMES)if(entry[field]!=null)compact[field]=entry[field];
  const cutoff=Date.now()-92*86400000;
  const out=[...rows.filter(e=>Date.parse(e.at)>=cutoff),compact]
    .sort((a,b)=>a.at.localeCompare(b.at)).slice(-2500);
  const serialized=JSON.stringify(out);
  localStorage.setItem(FALLBACK,serialized);
  return localStorage.getItem(FALLBACK)===serialized;
 }catch{return false}
}
function deadline(work,ms=3500){
 return new Promise((resolve,reject)=>{
  let settled=false;
  const timer=setTimeout(()=>{
   if(!settled){settled=true;reject(Error("IndexedDB answer journal timeout"));}
  },ms);
  Promise.resolve(work).then(
   value=>{if(!settled){settled=true;clearTimeout(timer);resolve(value)}},
   error=>{if(!settled){settled=true;clearTimeout(timer);reject(error)}}
  );
 });
}
function open(){
 if(typeof indexedDB==="undefined")return Promise.reject(Error("IndexedDB unavailable"));
 if(opening)return opening;
 opening=new Promise((resolve,reject)=>{
   const req=indexedDB.open(DB,1);
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(TABLE))
     req.result.createObjectStore(TABLE,{keyPath:"id"})};
   req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();opening=null};resolve(db)};
   req.onerror=()=>reject(req.error||Error("Answer journal unavailable"));
   req.onblocked=()=>reject(Error("Answer journal blocked"));
 }).catch(e=>{opening=null;throw e});
 return opening;
}
function warn(error){try{window.dispatchEvent(new CustomEvent("scholar:storage-status",{
 detail:{saved:false,durableEvidence:false,error:String(error?.message||error)}
}))}catch{}}
export function saveMarkedAnswer(entry){
 if(!valid(entry)||String(entry.attemptId||'').startsWith('v3-daily-slot:'))return Promise.resolve(false);
 // Vocabulary answers are checked synchronously before the async IDB write.
 // This prevents a correct word from being lost on Safari pagehide.
 const protectedVocab=!!entry.dailyVocab&&fallbackSave(entry);
 const write=open().then(db=>new Promise((resolve,reject)=>{
   const tx=db.transaction(TABLE,"readwrite");
   tx.objectStore(TABLE).put({...entry,id:key(entry)});
   tx.oncomplete=()=>resolve(true);
   tx.onerror=()=>reject(tx.error||Error("Answer write failed"));
   tx.onabort=()=>reject(tx.error||Error("Answer write aborted"));
 }));
 return deadline(write).catch(error=>{
   const preserved=protectedVocab||fallbackSave(entry);
   if(!preserved)warn(error);
   return preserved;
 });
}
// A replacement requires a strict absence check, not the normal best-effort
// journal replay (which can return an empty list on storage failure).
export async function hasDatedAnswerTrace(date){
 const matches=e=>e?.recoveryFor===date||(e?.day===date&&e?.dailyTaskId);
 const raw=localStorage.getItem(FALLBACK),fallback=raw===null?[]:JSON.parse(raw);
 if(!Array.isArray(fallback))throw Error('Unverified answer fallback');
 if(fallback.some(matches))return true;
 const db=await deadline(open());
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
export async function readMarkedAnswers(){
 let dbEntries=[];
 try{
   const db=await deadline(open());
   dbEntries=await deadline(new Promise((resolve,reject)=>{
     const tx=db.transaction(TABLE,"readonly"),req=tx.objectStore(TABLE).getAll();
     req.onsuccess=()=>resolve(req.result||[]);
     req.onerror=()=>reject(req.error||Error("Answer read failed"));
     tx.onabort=()=>reject(tx.error||Error("Answer read aborted"));
   }),6000);
 }catch(error){
   if(!fallbackRead().length)warn(error);
 }
 const cutoff=Date.now()-92*86400000;
 const rows=[...dbEntries,...fallbackRead()].filter(e=>valid(e)&&Date.parse(e.at)>=cutoff);
 const seen=new Map();
 for(const entry of rows)seen.set(key(entry),entry);
 return [...seen.values()].sort((a,b)=>a.at.localeCompare(b.at)).slice(-10000);
}
export function mergeMarkedEvidence(current,archived){
 const base=Array.isArray(current)?current:[],seen=new Set(base.map(key)),extra=[];
 for(const entry of archived||[]){
   if(!valid(entry)||seen.has(key(entry)))continue;
   seen.add(key(entry));const {id:unused,...clean}=entry;extra.push(clean);
 }
 return extra.length?[...base,...extra]
   .sort((a,b)=>String(a.at||"").localeCompare(String(b.at||""))).slice(-10000):base;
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
 const db=await deadline(open());
 return deadline(new Promise((resolve,reject)=>{
   const tx=db.transaction(TABLE,'readwrite');
   const table=tx.objectStore(TABLE);
   const read=table.get(attemptId);
   let first;
   read.onsuccess=()=>{
     first=read.result||entry;
     if(!read.result)table.add(entry);
   };
   tx.oncomplete=()=>resolve(first);
   tx.onabort=()=>reject(tx.error||Error('Could not save the Maths answer.'));
   tx.onerror=()=>reject(tx.error||Error('Could not save the Maths answer.'));
 }));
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
 if(!valid(answer)||!(validVocab||['languages-standard','y8-standard-b','weakness-review','due-review','y8-standard-a','y8-mastery-a','y8-mastery-b','year9-light'].includes(answer.dailyTaskId))||
    !day(answer.recoveryFor)||!day(answer.day)||answer.formal!==true||answer.repair!==false||
    answer.assisted!==false||answer.hintUsed!==false||answer.scaffolded!==false||
    !['latin','french','chemistry','biology','physics'].includes(answer.subject)||
    ![8,9].includes(answer.year)||!answer.topicId||!answer.mode||
    ![86400000,172800000].includes(Date.parse(answer.day+'T12:00:00Z')-Date.parse(answer.recoveryFor+'T12:00:00Z')))
   throw Error('Invalid pinned Recovery answer.');
 const slot=answer.slotId||answer.questionId;
 const attemptId=['v3-pinned-recovery',answer.recoveryFor,answer.dailyTaskId,slot].join(':');
 const entry={...answer,attemptId,id:attemptId};
 const db=await deadline(open());
 return deadline(new Promise((resolve,reject)=>{
   const tx=db.transaction(TABLE,'readwrite'),table=tx.objectStore(TABLE);
   const read=table.get(attemptId);
   let first;
   read.onsuccess=()=>{
     first=read.result||entry;
     if(!read.result)table.add(entry);
   };
   tx.oncomplete=()=>resolve(first);
   tx.onabort=()=>reject(tx.error||Error('Could not save the Recovery answer.'));
   tx.onerror=()=>reject(tx.error||Error('Could not save the Recovery answer.'));
 }));
}


// First answer for a released Maths Recovery slot. Separate key namespace
// from ordinary Maths Daily and from the five non-credit extra questions.
export async function saveFirstMathsRecoveryAnswer(answer){
 const slot=answer.slotId||answer.questionId;
 if(!valid(answer)||answer.subject!=='maths'||answer.year!==9||answer.dailyTaskId!=='maths-daily'||
  answer.formal!==true||answer.repair!==false||answer.assisted!==false||answer.hintUsed!==false||answer.scaffolded!==false||
  !day(answer.day)||!day(answer.recoveryFor)||!answer.bankVersion||!['A','B','C','D','E','F'].includes(answer.selectedOptionId)||
  ![86400000,172800000].includes(Date.parse(answer.day+'T12:00:00Z')-Date.parse(answer.recoveryFor+'T12:00:00Z'))||
  !['maths-recovery','maths-recovery-extra'].some(prefix=>answer.attemptId===[prefix,answer.recoveryFor,slot].join(':')))
  throw Error('Invalid Maths Recovery answer.');
 const entry={...answer,id:answer.attemptId},db=await deadline(open());
 return deadline(new Promise((resolve,reject)=>{
  const tx=db.transaction(TABLE,'readwrite'),table=tx.objectStore(TABLE),request=table.get(entry.id);
  let first;
  request.onsuccess=()=>{first=request.result||entry;if(!request.result)table.add(entry)};
  tx.oncomplete=()=>resolve(first);
  tx.onabort=()=>reject(tx.error||Error('Could not save the Maths Recovery answer.'));
  tx.onerror=()=>reject(tx.error||Error('Could not save the Maths Recovery answer.'));
 }));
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
 const db=await deadline(open());
 return deadline(new Promise((resolve,reject)=>{
   const tx=db.transaction(TABLE,'readwrite'),table=tx.objectStore(TABLE),read=table.get(entry.attemptId);
   let first;
   read.onsuccess=()=>{first=read.result||{...entry,id:entry.attemptId};if(!read.result)table.add(first)};
   tx.oncomplete=()=>resolve(first);
   tx.onabort=()=>reject(tx.error||Error('Could not save the Daily slot answer.'));
   tx.onerror=()=>reject(tx.error||Error('Could not save the Daily slot answer.'));
 }));
}
// The ordinary fixed-slot player must not interpret a failed IndexedDB
// read as an empty journal. Restrict the read to its own namespace so an
// unrelated historical Recovery row cannot prevent this task from opening.
export async function readFirstApprovedDailySlots(){
 const db=await deadline(open());
 const rows=await deadline(new Promise((resolve,reject)=>{
  const tx=db.transaction(TABLE,'readonly'),request=tx.objectStore(TABLE).getAll();
  request.onsuccess=()=>resolve(request.result||[]);
  request.onerror=()=>reject(request.error||Error('Daily slot journal read failed'));
  tx.onabort=()=>reject(tx.error||Error('Daily slot journal read aborted'));
 }),6000);
 return combineProtectedFirstAnswers(rows.filter(e=>String(e?.attemptId||'').startsWith('v3-daily-slot:')));
}
export async function readProtectedFirstAnswers(){
 const db=await deadline(open());
 const rows=await deadline(new Promise((resolve,reject)=>{
  const tx=db.transaction(TABLE,'readonly'),request=tx.objectStore(TABLE).getAll();
  request.onsuccess=()=>resolve(request.result||[]);
  request.onerror=()=>reject(request.error||Error('Could not read first-answer journal'));
  tx.onabort=()=>reject(tx.error||Error('First-answer read aborted'));
 }),6000);
 return combineProtectedFirstAnswers(rows,fallbackRead());
}
export async function restoreProtectedFirstAnswers(entries){
 const incoming=combineProtectedFirstAnswers(entries);
 if(!incoming.length)return [];
 const db=await deadline(open());
 // One transaction: either all missing first marks are added, or none.
 // Existing answers cannot be overwritten by backup restore.
 await deadline(new Promise((resolve,reject)=>{
  const tx=db.transaction(TABLE,'readwrite'),table=tx.objectStore(TABLE);
  let conflict=null;
  const req=table.getAll();
  req.onsuccess=()=>{
   try{
    const existing=req.result||[],merged=combineProtectedFirstAnswers(existing,fallbackRead(),incoming);
    const ids=new Set(existing.map(key));
    for(const e of merged)if(!ids.has(e.attemptId))table.add({...e,id:e.attemptId});
   }catch(error){conflict=error;tx.abort()}
  };
  tx.oncomplete=()=>resolve(true);
  tx.onabort=()=>reject(conflict||tx.error||Error('First-answer restore aborted'));
  tx.onerror=()=>reject(conflict||tx.error||Error('First-answer restore failed'));
 }),10000);
 const readback=await readProtectedFirstAnswers();
 const verified=combineProtectedFirstAnswers(readback,incoming);
 const ids=new Set(readback.map(e=>e.attemptId));
 if(verified.some(e=>!ids.has(e.attemptId)))throw Error('First-answer restore readback incomplete');
 return readback;
}
