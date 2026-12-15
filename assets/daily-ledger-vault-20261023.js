// Small, independent IndexedDB receipt vault for real dated Daily tasks.
// It never stores the 593MB app, never creates XP/answers and never clears data.
import {mergeDailyHistory,mergeDailyRecordRow} from "./daily-record-integrity-20261018.js?v=20261025-scorefix1";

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
export async function mergeDatedVaultRow(row,timeoutMs=10000){
 if(!verifiedRow(row))throw Error("Invalid dated record");
 return datedTransaction("readwrite",(table,t,finished)=>{
   const request=table.get(row.date);
   let merged;
   request.onsuccess=()=>{
     if(finished())return;
     try{
       const current=request.result;
       if(current!==undefined&&!verifiedRow(current)){t.abort();return}
       merged=current===undefined?clone(row):mergeDailyRecordRow(current,row,row.date);
       if(!verifiedRow(merged)){t.abort();return}
       if(JSON.stringify(current)!==JSON.stringify(merged))table.put(clone(merged),row.date);
     }catch{try{t.abort()}catch{}}
   };
   return ()=>{if(!verifiedRow(merged))throw Error("Dated row not verified");return merged};
 },timeoutMs);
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
 if(validDate(s.today)&&Array.isArray(s.daily)&&s.daily.length===10){
  const current=s.daily.map(t=>({...t,done:t.done===true||
      (Number(t.target)>0&&Number(t.progress)>=Number(t.target))}));
  const n=count(current);
  const incoming={date:s.today,tasks:current,done:n,total:10,complete:n===10};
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
async function record(state){
 const rows=actualRows(state);
 recording=recording.catch(()=>{}).then(async()=>{
   const saved=await all();
   const byDate=Object.fromEntries(saved.filter(verifiedRow).map(r=>[r.date,r]));
   // Preserve both checked original tasks and later genuine same-assignment
   // progress. Incoming new task IDs cannot rewrite a started ten-task day.
   const merged=mergeDailyHistory(byDate,rows);
   for(const [date,row] of Object.entries(merged)){
     if(!verifiedRow(row)||JSON.stringify(byDate[date])===JSON.stringify(row))continue;
     await mergeDatedVaultRow(clone(row));
   }
 });
 return recording;
}
async function restore(store){
 const rows=(await all()).filter(verifiedRow);
 if(!rows.length)return;
 const s=store.getState();
 const archived=Object.fromEntries(rows.map(r=>[r.date,r]));
 // The independent older original plan is first, live evidence is second.
 // This is monotonic by task/date; do not touch user's XP, mastery or answers.
 const merged=mergeDailyHistory(archived,s.dailyLog);
 if(JSON.stringify(merged)!==JSON.stringify(s.dailyLog||{}))
   store.setState({dailyLog:merged});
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
 if(changed)store.setState({daily});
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
   void record(store.getState()).catch(e=>console.warn("Dated record vault unavailable",e?.name||e));
   if(attached)return;
   attached=true;
   let last=null;
   store.subscribe((next,prev)=>{
     if(!prev||(!initialized)||(
       next.daily===prev.daily&&next.dailyLog===prev.dailyLog&&next.today===prev.today))return;
     if(timer!==null)clearTimeout(timer);
     timer=setTimeout(()=>{timer=null;void record(store.getState()).then(async()=>{
       const saved=(await all()).filter(verifiedRow);
       const archive=Object.fromEntries(saved.map(r=>[r.date,r]));
       const current=store.getState();
       const merged=mergeDailyHistory(archive,current.dailyLog);
       if(JSON.stringify(current.dailyLog||{})!==JSON.stringify(merged))store.setState({dailyLog:merged});
       reconcileCurrentDay(store,merged);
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
