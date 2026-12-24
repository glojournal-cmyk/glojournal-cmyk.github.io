// Private single-learner checkpoint vault. No credentials, public uploads or
// destructive automatic restore. All snapshots stay on this device until the
// existing authenticated AES-GCM cloud backup sends them.
export const CHECKED="lux-checked-sittings-v1";
export const POSITION=CHECKED+"/positions";
export function linkedKeys(storage){
 const keys=new Set(LINKED_KEYS);
 for(const k of Object.keys(storage))if(/^lux-parent-outage-v1:\d{4}-\d\d-\d\d$/.test(k))keys.add(k);
 return [...keys];
}
export const LINKED_KEYS=[
 "lux-pet-companion-v1","lux-practice-drafts-v1","scholar-biology-cell-practice-v1",
 "lux-topic-learning-v1","lux-maths-study-v1","lux-maths-draft-v1","lux-assessment-v1",
 "lux-marked-answer-fallback-v1","lux-recovery-receipts-v1","lux-daily-completed-sessions-safe-v1","lux-garden-life-v1",
 "lux-v3-pinned-recovery-plans-v1","lux-v3-practice-recovery-plans-v1","lux-v3-vocab-recovery-plans-v1","lux-v3-maths-recovery-plans-v1","lux-french-separate-reassessment-v1"
];
export const JOURNALS=[
 ["lux-scholar-answer-evidence-v1","marked"],
 ["lux-practice-drafts-v2","drafts"],
 ["lux-daily-record-vault-v1","dated-rows"],
 ["lux-daily-completed-sessions-v1","receipts"],
 ["lux-daily-vocab-last-answer-v1","marked"],
 [CHECKED,"answers"],[POSITION,"positions"]
];
const MAIN="lux-scholar-garden-v1",DB="lux-private-progress-protection-v1",TABLE="snapshots";
const record=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
export function captureLinked(storage){
 const result={};
 for(const key of linkedKeys(storage)){
  const raw=storage.getItem(key);
  if(raw===null||raw===undefined)continue;
  let value;try{value=JSON.parse(raw)}catch{throw Error("Unreadable linked progress: "+key)}
  // Some older test adapters return the main wrapper for any key.
  if(!record(value)&&!Array.isArray(value))throw Error("Invalid linked progress: "+key);
  result[key]=raw;
 }
 return result;
}
export function readJournal(name,table){
 return new Promise((resolve,reject)=>{
  if(typeof indexedDB==="undefined")return reject(Error("IndexedDB unavailable"));
  let db,done=false,absent=false;
  const finish=(err,value)=>{if(done)return;done=true;clearTimeout(timer);try{db?.close()}catch{};err?reject(err):resolve(value)};
  const timer=setTimeout(()=>finish(Error("Journal read timed out: "+name)),5000);
  const req=indexedDB.open(name===POSITION?CHECKED:name);
  req.onupgradeneeded=()=>{absent=true;req.transaction.abort()};
  req.onerror=()=>absent?finish(null,{status:"absent",rows:[]}):finish(req.error||Error("Journal unavailable"));
  req.onblocked=()=>finish(Error("Journal blocked: "+name));
  req.onsuccess=()=>{
   db=req.result;if(done){db.close();return}
   if(!db.objectStoreNames.contains(table)){finish(Error("Missing journal store: "+name));return}
   const tx=db.transaction(table,"readonly"),rows=[];
   const cursor=tx.objectStore(table).openCursor();
   cursor.onsuccess=()=>{const item=cursor.result;if(item){rows.push({key:item.primaryKey,value:item.value});item.continue()}};
   tx.oncomplete=()=>finish(null,{status:"read",rows});
   tx.onerror=()=>finish(tx.error||Error("Journal read failed"));
   tx.onabort=()=>finish(tx.error||Error("Journal read aborted"));
  };
 });
}
export async function captureJournals(read=readJournal){
 const entries=await Promise.all(JOURNALS.map(async ([name,table])=>[name,{table,...await read(name,table)}]));
 // Reject a torn snapshot if a checked submission/advance raced the two reads.
 if(read===readJournal){
   for(const [name,j] of entries.slice(-2)){
     const check=await read(name,j.table);
     if(JSON.stringify(check.rows)!==JSON.stringify(j.rows))throw Error('Checked session changed during backup. Retry.');
   }
 }
 return entries;
}
export async function captureFullProgress(storage=localStorage,read=readJournal){
 const raw=storage.getItem(MAIN),native=JSON.parse(raw||"null"),state=native?.state;
 if(!record(state)||!Number.isFinite(state.xp)||state.xp<0||!Array.isArray(state.daily))throw Error("No validated current progress");
 if(!(state.xp>0||state.formalAttemptLog?.length||state.studyDays?.length||state.history?.length||state.daily.some(t=>Number(t.progress)>0)))throw Error("No established learner progress; recover existing backup before uploading a blank device");
 const flush=globalThis[Symbol.for("lux.dated.flush")];
 if(flush&&read===readJournal){
   let timer;
   try{await Promise.race([flush(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Dated archive still pending. Retry backup.')),8000)})])}
   finally{clearTimeout(timer)}
 }
 const linked=captureLinked(storage);
 const journalEntries=await captureJournals(read);
 if(storage.getItem(MAIN)!==raw||JSON.stringify(captureLinked(storage))!==JSON.stringify(linked))throw Error("Progress changed during checkpoint; retry");
 return {app:"lux-scholar-garden",savedAt:new Date().toISOString(),storageKey:MAIN,raw,state,protectionVersion:3,linkedStorage:linked,journals:Object.fromEntries(journalEntries)};
}
export function regressionReasons(previous,current){
 if(!previous)return [];
 const a=previous.state||{},b=current.state||{},issues=[];
 for(const key of ["xp","latinXp","frenchXp","bioXp","chemXp","physXp","engXp","bodyXp"])
  if(Number(b[key]||0)<Number(a[key]||0))issues.push(key+" decreased");
 for(const key of ["unlockedOutfits","unlockedScenes","collectibles","medals"])
  if((a[key]||[]).some(x=>!(b[key]||[]).includes(x)))issues.push(key+" lost earned items");
 const taskIdentity=t=>JSON.stringify([t?.id,t?.target,t?.assignedSubject||"",t?.assignedTopic||"",t?.assignedYear||"",t?.reviewTopic||"",t?.focusTopic||"",t?.planVersion||""]);
 const checkTasks=(oldRow,newRow,label)=>{
  const next=new Map((newRow?.tasks||[]).map(t=>[taskIdentity(t),t]));
  for(const t of oldRow?.tasks||[]){if(!(Number(t.progress)>0||t.done===true))continue;const u=next.get(taskIdentity(t));if(!u||Number(u.progress||0)<Number(t.progress||0)||(t.done===true&&u.done!==true&&Number(u.progress||0)<Number(u.target||0)))issues.push("Daily assignment evidence decreased: "+label)}
 };
 if(a.today&&a.today===b.today)checkTasks({tasks:a.daily},{tasks:b.daily},a.today);
 for(const [day,row] of Object.entries(a.dailyLog||{}))checkTasks(row,b.dailyLog?.[day],day);
 for(const [day,done] of Object.entries(a.dailyCompleteAwarded||{}))
  if(done===true&&b.dailyCompleteAwarded?.[day]!==true)issues.push("Completion receipt missing: "+day);
 const old=previous.linkedStorage||{},next=current.linkedStorage||{};
 for(const k of LINKED_KEYS)if(k!=="lux-practice-drafts-v1"&&old[k]!=null&&next[k]==null)issues.push("Linked data missing: "+k);
 try{
  const p=JSON.parse(old[LINKED_KEYS[0]]||"{}"),q=JSON.parse(next[LINKED_KEYS[0]]||"{}");
  for(const [id,n] of Object.entries(p.petLevels||{}))if(Number(q.petLevels?.[id]||1)<n)issues.push("Pet level decreased: "+id);
  for(const [id,on] of Object.entries(p.unlockedSecrets||{}))if(on===true&&q.unlockedSecrets?.[id]!==true)issues.push("Pet unlock missing: "+id);
  // MP is spendable; never compare balance alone. Preserve transaction evidence.
  const receipts=new Set((q.mpTransactions||[]).map(x=>x.id).filter(Boolean));
  for(const id of Object.keys(p.mpLedger||{}))if(!Object.hasOwn(q.mpLedger||{},id))issues.push("Pet MP award receipt missing: "+id);
  if((p.mpTransactions||[]).some(x=>x.id&&!receipts.has(x.id)))issues.push("Pet transaction evidence missing");
 }catch{issues.push("Pet wallet unreadable")}
 for(const [name,oldJournal] of Object.entries(previous.journals||{})){
  const fresh=current.journals?.[name],keys=new Set((fresh?.rows||[]).map(x=>JSON.stringify(x.key)));
  // Drafts may legitimately be deleted on completion; answer and dated receipts may not.
  if(![POSITION,"lux-practice-drafts-v2","lux-daily-vocab-last-answer-v1","lux-daily-completed-sessions-v1"].includes(name)&&(oldJournal.rows||[]).some(x=>!keys.has(JSON.stringify(x.key))))issues.push("Journal evidence missing: "+name);
 }
 return [...new Set(issues)];
}
function openVault(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(TABLE))req.result.createObjectStore(TABLE)};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error("Checkpoint vault blocked"));
 });
}
const localDay=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
export async function readProtectedCheckpoint(){
 const db=await openVault();
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(TABLE,"readonly"),req=tx.objectStore(TABLE).get("last-good");
  tx.oncomplete=()=>resolve(req.result||null);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
 })}finally{db.close()}
}
export async function protectCheckpoint(progress){
 const db=await openVault(),day=localDay();
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(TABLE,"readwrite"),s=tx.objectStore(TABLE),req=s.get("last-good");
  let result;
  req.onsuccess=()=>{
   const prior=req.result,issues=regressionReasons(prior,progress);
   if(issues.length){s.put({savedAt:progress.savedAt,issues},"last-warning");result={status:"rollback-blocked",issues};return}
   // Keep independent dated checkpoints. Only replace the same-day copy if
   // no regression is detected; previous days are not deleted.
   s.put(progress,"day:"+day);s.put(progress,"last-good");
   result={status:"secured-local",savedAt:progress.savedAt};
  };
  tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
 })}finally{db.close()}
}
export async function verifyCheckpoint(progress){
 const saved=await readProtectedCheckpoint();
 if(!saved||saved.raw!==progress.raw||JSON.stringify(saved.linkedStorage)!==JSON.stringify(progress.linkedStorage)||JSON.stringify(saved.journals)!==JSON.stringify(progress.journals))throw Error("Local checkpoint readback failed");
 return true;
}
let pending=null;
export function checkpointCurrent(){
 if(pending)return pending;
 pending=(async()=>{
  let progress=await captureFullProgress();
  let outcome=await protectCheckpoint(progress);
  if(outcome.status==="rollback-blocked"){
   const store=typeof window!=="undefined"?window.__luxStore:null;
   if(store?.persist?.hasHydrated?.()===true){
    const {restorePermanentAwards}=await import("./full-checkpoint-restore-20261206.js?runtime=3d252bedc0210001");
    const recovery=await restorePermanentAwards({store});
    if(recovery.status==="awards-restored"){
     progress=await captureFullProgress();
     outcome=await protectCheckpoint(progress);
     if(outcome.status!=="secured-local")return {...outcome,awardsRepaired:true};
     await verifyCheckpoint(progress);return {...outcome,awardsRepaired:true};
    }
   }
   return outcome;
  }
  if(outcome.status!=="secured-local")return outcome;
  await verifyCheckpoint(progress);return outcome;
 })().catch(e=>({status:"not-secured",reason:String(e?.message||e)})).finally(()=>{pending=null});
 return pending;
}
export function startLocalProtection(){
 if(typeof window==="undefined"||window.__luxPermanentProtectionStarted)return;
 window.__luxPermanentProtectionStarted=true;
 // Full checkpoints are secondary protection, not the per-answer durable journal.
 // Coalesce changes into a bounded 30-second window; never postpone indefinitely.
 let timer=null,running=false,dirty=true,backgroundFollowup=false;
 const run=async()=>{
  if(timer!==null){clearTimeout(timer);timer=null}
  if(running){if(document.hidden)backgroundFollowup=true;return}
  running=true;dirty=false;
  try{
   const status=await checkpointCurrent();window.__luxPermanentProtectionStatus=status;
   if(status.status!=="secured-local")dirty=true;
   window.dispatchEvent(new Event("lux:protection-status"));
  }catch(error){
   dirty=true;
   window.__luxPermanentProtectionStatus={status:"checkpoint-failed",error:String(error)};
   window.dispatchEvent(new Event("lux:protection-status"));
  }finally{
   running=false;
   const follow=backgroundFollowup; backgroundFollowup=false;
   if(follow&&document.hidden){void run()}else if(dirty&&!document.hidden)schedule();
  }
 };
 const schedule=()=>{
  dirty=true;
  if(timer!==null||running||document.hidden)return;
  timer=setTimeout(run,30000);
 };
 const attach=()=>{const store=window.__luxStore;if(store&&!window.__luxProtectionSubscribed){window.__luxProtectionSubscribed=true;store.subscribe(schedule)}schedule()};
 window.addEventListener("lux:app-ready",attach);
 window.addEventListener("scholar:pet-changed",schedule);
 window.addEventListener("scholar:pet-care-changed",schedule);
 window.addEventListener("pageshow",attach);
 // Backgrounding must also capture writes that did not emit a store event.
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)schedule();else {dirty=true;void run()}});
 // Periodic fallback covers writes that do not emit a store event.
 setInterval(()=>{if(!document.hidden)schedule()},120000);
 attach();
}
