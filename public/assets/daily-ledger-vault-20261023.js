import {reconcileV3PracticeRecoveryHistory} from './daily-v3-practice-recovery-ledger-20261206.js?runtime=a168202701010001';
import {publishProgress} from './recovery-core.js?runtime=a168202701010001';
// Small, independent IndexedDB receipt vault for real dated Daily tasks.
// It never stores the 593MB app, never creates XP/answers and never clears data.
import {mergeDailyHistory,mergeDailyRecordRow} from "./daily-record-integrity-20261018.js?v=20261025-scorefix1&dailyfix=20261103b";

const DB="lux-daily-record-vault-v1",TABLE="dated-rows";
let opening=null,recording=Promise.resolve(),initializing=false,initialized=false;
let timer=null,attached=false;
const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||"")&&
  new Date(d+"T12:00:00Z").toISOString().slice(0,10)===d;
const count=t=>t.filter(x=>x.done===true||(Number(x.target)>0&&Number(x.progress)>=Number(x.target))).length;
const clone=t=>JSON.parse(JSON.stringify(t));

function db(timeoutMs=10000){
 if(opening)return opening;
 let connection;
 connection=new Promise((resolve,reject)=>{
   if(typeof indexedDB==="undefined")return reject(Error("IndexedDB unavailable"));
   const q=indexedDB.open(DB,1);
   let settled=false;
   const finish=(error,result)=>{
     if(settled){if(result)result.close();return}
     settled=true;clearTimeout(deadline);
     if(error)reject(error);else resolve(result);
   };
   const deadline=setTimeout(()=>finish(Error("Dated record open timed out")),timeoutMs);
   q.onupgradeneeded=()=>{
     if(settled){try{q.transaction.abort()}catch{};return}
     if(!q.result.objectStoreNames.contains(TABLE))q.result.createObjectStore(TABLE);
   };
   q.onsuccess=()=>finish(null,q.result);
   q.onerror=()=>finish(q.error||Error("Unable to open dated records"));
   q.onblocked=()=>finish(Error("Dated record store blocked"));
 }).catch(e=>{if(opening===connection)opening=null;throw e});
 opening=connection;
 return connection;
}
// Bound the actual transaction so a stalled archive cannot permanently
// block the serial record queue. Retry reads the current durable row again.
async function datedTransaction(mode,action,timeoutMs=10000){
 const connection=db(timeoutMs),d=await connection;
 return new Promise((resolve,reject)=>{
   let t,settled=false,readResult;
   const deadline=setTimeout(()=>{
     finish(Error("Dated record "+mode+" timed out"));
     try{t?.abort()}catch{}
     if(opening===connection)opening=null;
     try{d.close()}catch{}
   },timeoutMs);
   function finish(error,result){
     if(settled)return;
     settled=true;clearTimeout(deadline);
     if(error)reject(error);else resolve(result);
   }
   try{
     t=d.transaction(TABLE,mode);
     t.oncomplete=()=>{
       if(settled)return;
       try{finish(null,readResult())}catch(error){finish(error)}
     };
     t.onerror=()=>finish(t.error||Error("Dated record transaction failed"));
     t.onabort=()=>finish(t.error||Error("Dated record transaction aborted"));
     readResult=action(t.objectStore(TABLE),t,()=>settled);
   }catch(error){
     finish(error);try{t?.abort()}catch{}
     if(opening===connection)opening=null;
     try{d.close()}catch{}
   }
 });
}
function all(){
 return datedTransaction("readonly",table=>{
   const rows=table.getAll();
   return ()=>rows.result||[];
 });
}
// Recheck within the same exclusive IDB transaction. A delayed callback
// after abort must never overwrite an original or a later verified row.
export async function mergeDatedVaultRows(rows,timeoutMs=10000){
 if(!Array.isArray(rows)||rows.some(row=>!verifiedRow(row))||new Set(rows.map(row=>row.date)).size!==rows.length)
   throw Error("Invalid dated record batch");
 if(!rows.length)return [];
 return datedTransaction("readwrite",(table,t,finished)=>{
   const merged=new Array(rows.length);
   rows.forEach((row,i)=>{
     const request=table.get(row.date);
     request.onsuccess=()=>{
       if(finished())return;
       try{
         const current=request.result;
         if(current!==undefined&&!verifiedRow(current)){t.abort();return}
         const next=current===undefined?clone(row):mergeDailyRecordRow(current,row,row.date);
         if(!verifiedRow(next)){t.abort();return}
         merged[i]=next;
         if(JSON.stringify(current)!==JSON.stringify(next))table.put(clone(next),row.date);
       }catch{try{t.abort()}catch{}}
     };
   });
   return ()=>{if(merged.filter(verifiedRow).length!==rows.length)throw Error("Dated row batch not verified");return merged};
 },timeoutMs);
}
export async function mergeDatedVaultRow(row,timeoutMs=10000){
 return (await mergeDatedVaultRows([row],timeoutMs))[0];
}
// Explicit replacement creation is an insert, never a put. The vault owns
// the atomic check so an older archived original cannot be overwritten.
export async function insertUnopenedV3Replacement(row,timeoutMs=10000){
 if(!verifiedRow(row)||row.recoveryFallback!==true||!row.replacementCreatedAt||
    row.total!==11||row.done!==0||row.complete!==false||row.tasks.length!==11||
    row.tasks.reduce((n,t)=>n+Number(t.target),0)!==175||
    row.tasks.some(t=>t.dailyV3!==true||t.planDate!==row.date||t.recoveryFallback!==true||t.progress!==0||t.done!==false))
   throw Error('Invalid unopened replacement');
 const connection=db(timeoutMs),d=await connection;
 return new Promise((resolve,reject)=>{
   const tx=d.transaction(TABLE,'readwrite'),table=tx.objectStore(TABLE);
   const read=table.get(row.date);let inserted=false,expired=false;
   const finish=(error,result)=>{
     clearTimeout(deadline);
     if(error)reject(error);else resolve(result);
   };
   const deadline=setTimeout(()=>{
     expired=true;
     // Abort the atomic transaction; a later attempt must re-read the dated
     // row even if the previous commit already completed. Never overwrite.
     try{tx.abort()}catch{}
     if(opening===connection)opening=null;
     d.close();
     finish(Error('Replacement date save timed out'));
   },timeoutMs);
   read.onsuccess=()=>{
     if(expired||read.result!==undefined)return;
     table.add(clone(row),row.date);inserted=true;
   };
   tx.oncomplete=()=>finish(null,inserted);
   tx.onerror=()=>finish(tx.error||Error('Cannot save replacement date'));
   tx.onabort=()=>finish(tx.error||Error('Replacement date save aborted'));
 });
}
function actualRows(s){
 const rows={};
 for(const [date,row] of Object.entries(s.dailyLog||{})){
  if(!validDate(date)||!Array.isArray(row?.tasks)||!row.tasks.length)continue;
  rows[date]=row;
 }
 if(validDate(s.today)&&Array.isArray(s.daily)&&(s.daily.length===10||(s.daily.length===11&&s.daily.every(t=>t.dailyV3===true&&t.planDate===s.today)))){
  const current=s.daily.map(t=>({...t,done:t.done===true||s.daily.length===10&&
      (Number(t.target)>0&&Number(t.progress)>=Number(t.target))}));
  const n=current.length===11?current.filter(t=>t.done===true).length:count(current);
  const incoming={date:s.today,tasks:current,done:n,total:current.length,complete:n===current.length};
  rows[s.today]=mergeDailyRecordRow(rows[s.today],incoming,s.today);
 }
 return rows;
}
function verifiedRow(row){
 const tasks=Array.isArray(row?.tasks)?row.tasks:[];
 if(!validDate(row?.date)||tasks.length<1||tasks.length>15)return false;
 return tasks.every(t=>typeof t?.id==="string"&&t.id.length&&
     Number.isFinite(Number(t.target))&&Number(t.target)>0&&
     Number.isFinite(Number(t.progress))&&Number(t.progress)>=0);
}
// Oversized historical layouts are not score proofs. Keep each distinct
// payload under a separate, non-date IDB key. Never feed it to reconciliation.
async function archiveLayout(date,row){
 const bytes=new TextEncoder().encode(JSON.stringify(row));
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
 const key=["layout-v1",date,hash];
 await datedTransaction("readwrite",(table,t,finished)=>{
   const req=table.get(key);
   req.onsuccess=()=>{
     if(finished())return;
     if(!req.result)table.add({kind:"unverified-layout",payload:clone(row)},key);
     else if(JSON.stringify(req.result.payload)!==JSON.stringify(row))t.abort();
   };
   return ()=>true;
 });
}
// Never infer absence from a recent snapshot. The existing merge transaction
// reads each affected key and validates the original again before updating.
const mirroredRows=new Map()
async function record(state){
 const rows=actualRows(state)
 recording=recording.catch(()=>{}).then(async()=>{
   const changed=[],verified=new Map()
   for(const [date,row] of Object.entries(rows)){
     const bytes=date===state.today?null:JSON.stringify(row)
     if(bytes&&mirroredRows.get(date)===bytes){verified.set(date,bytes);continue}
     if(row?.tasks?.length>15&&date<state.today){
       await archiveLayout(date,row)
       verified.set(date,bytes);continue
     }
     // Preserve the original merge rules for nonstandard historical shapes.
     if(!verifiedRow(row)||row.date!==date){
       const old=await datedTransaction('readonly',table=>{
         const req=table.get(date);return ()=>req.result
       })
       if(old!==undefined&&!verifiedRow(old))throw Error('Invalid historical date')
       const merged=mergeDailyRecordRow(old,row,date)
       if(!verifiedRow(merged))continue
       changed.push(merged)
     }else changed.push(row)
     if(bytes)verified.set(date,bytes)
   }
   await mergeDatedVaultRows(changed)
   mirroredRows.clear()
   for(const [date,bytes] of verified)mirroredRows.set(date,bytes)
 })
 return recording
}
// Reapply the existing durable Recovery plan after an older assignment
// receipt wins the identity merge. The scorer checks all original and new
// marks; neither the vault nor a completed counter can manufacture credit.
function mergeVerifiedVaultHistory(archived,state){
 const history=mergeDailyHistory(archived,state.dailyLog,state);
 try{return reconcileV3PracticeRecoveryHistory({state,history,today:state.today,storage:localStorage})}
 catch{return history}
}
async function restore(store){
 const rows=(await all()).filter(verifiedRow);
 if(!rows.length)return;
 const s=store.getState();
 const archived=Object.fromEntries(rows.map(r=>[r.date,r]));
 // The independent older original plan is first, live evidence is second.
 // This is monotonic by task/date; do not touch user's XP, mastery or answers.
 const merged=mergeVerifiedVaultHistory(archived,s);
 if(JSON.stringify(merged)!==JSON.stringify(s.dailyLog||{}))
   publishProgress(store,s,{dailyLog:merged});
 reconcileCurrentDay(store,merged);
}

// Restore only the EXACT current-day assignment from verified dated receipts.
// A stale route/hydration snapshot must not lower today's visible task progress.
function reconcileCurrentDay(store,archived){
 const state=store.getState();
 if(!validDate(state.today)||!Array.isArray(state.daily)||state.daily.length!==10)return false;
 const row=archived?.[state.today];
 if(!verifiedRow(row))return false;
 let changed=false;
 const daily=state.daily.map(task=>{
   const saved=row.tasks.find(t=>t.id===task.id&&Number(t.target)===Number(task.target)&&
     String(t.assignedSubject||'')===String(task.assignedSubject||'')&&
     String(t.assignedTopic||'')===String(task.assignedTopic||'')&&
     String(t.assignedYear||'')===String(task.assignedYear||''));
   if(!saved)return task;
   const target=Number(task.target);
   const progress=Math.min(target,Math.max(Number(task.progress)||0,
     Number(saved.progress)||0,saved.done===true?target:0));
   if(progress<=(Number(task.progress)||0)&&(!saved.done||task.done===true))return task;
   changed=true;
   return {...task,progress,done:task.done===true||saved.done===true||progress>=target};
 });
 if(changed)publishProgress(store,state,{daily});
 return changed;
}

function start(){
 if(initialized||initializing)return;
 const store=globalThis.__luxStore;
 if(!store?.getState||!store?.setState)return;
 if(store.persist?.hasHydrated?.()===false)return;
 initializing=true;
 Promise.resolve().then(()=>restore(store)).catch(e=>{
   console.warn("Gloria dated record vault restore unavailable",e?.name||e);
 }).then(()=>{
   initialized=true;initializing=false;
   const initial=record(store.getState());
   window[Symbol.for("lux.dated.flush")]=()=>recording;
   void initial.catch(e=>console.warn("Dated record vault unavailable",e?.name||e));
   if(attached)return;
   attached=true;
   let last=null,refreshVersion=0;
   store.subscribe((next,prev)=>{
     if(!prev||(!initialized)||(
       next.daily===prev.daily&&next.dailyLog===prev.dailyLog&&next.today===prev.today))return;
     if(timer!==null)clearTimeout(timer);
     const refresh=++refreshVersion;
     timer=setTimeout(()=>{timer=null;void record(store.getState()).then(async()=>{
       // The durable dated write has already completed. Only the secondary
       // view reconciliation waits for a gap between study gestures.
       while(refresh===refreshVersion&&window[Symbol.for('lux.recent-study-input')]?.())await new Promise(resolve=>setTimeout(resolve,1300));
       if(refresh!==refreshVersion)return;
       const saved=(await all()).filter(verifiedRow);
       if(refresh!==refreshVersion)return;
       const refreshView=()=>{
       if(refresh!==refreshVersion)return;
       const archive=Object.fromEntries(saved.map(r=>[r.date,r]));
       const current=store.getState();
       const merged=mergeVerifiedVaultHistory(archive,current);
       if(JSON.stringify(current.dailyLog||{})!==JSON.stringify(merged))publishProgress(store,current,{dailyLog:merged});
       reconcileCurrentDay(store,merged);
       };
       const lock=window.__luxPrimaryProgressCodec?.withProjectionLock;
       if(lock&&navigator.locks?.request)await lock(refreshView);
       else refreshView();
     }).catch(e=>console.warn('Daily progress reconciliation unavailable',e?.name||e))},450);
   });
 });
}
if(typeof window!=="undefined"){
 const tryStart=()=>{const s=globalThis.__luxStore;
   if(s?.persist?.hasHydrated?.()===false){
     s.persist.onFinishHydration?.(start);return;
   }
   start();
 };
 window.addEventListener("lux:app-ready",tryStart,{once:true});
 window.addEventListener("pageshow",tryStart);
 let attempts=0;
 const tick=setInterval(()=>{attempts++;
   if(globalThis.__luxStore?.persist?.hasHydrated?.()){
     clearInterval(tick);tryStart();
   }else if(attempts>=50)clearInterval(tick);
 },120);
}
