const sharedVault=globalThis[Symbol.for("lux.rc1.backup-vault-20261011")]??={};
/* IndexedDB vault for full Scholar backup snapshots.
   Does not touch the main Zustand store or any Pet/wardrobe record. */
const DB_NAME="lux-scholar-recovery-v1", STORE_NAME="snapshots";
export const AUTO_KEY="lux-progress-auto-v1";
export const PREVIOUS_KEY=AUTO_KEY+"-previous";
export const MANUAL_KEY="lux-daily-manual-backup-v1";
export const BEFORE_KEY="lux-progress-before-restore-v1";
export const KEYS=[AUTO_KEY,PREVIOUS_KEY,MANUAL_KEY,BEFORE_KEY];

const VAULT_WAIT_MS=3500;
// A suspended Safari/standalone PWA can leave IDB events pending indefinitely.
// Fail closed: never remove a local snapshot when its archive cannot be read back.
function dbOpen(){
 if(sharedVault.opening)return sharedVault.opening;
 let pending;
 pending=new Promise((resolve,reject)=>{
  if(typeof indexedDB==="undefined")return reject(new Error("IndexedDB unavailable"));
  let request,settled=false;
  const timer=setTimeout(()=>finish(new Error("Recovery vault open timed out")),VAULT_WAIT_MS);
  function finish(error,db){
   if(settled){if(db)try{db.close()}catch{};return}
   settled=true;clearTimeout(timer);
   if(error)reject(error);else resolve(db);
  }
  try{
   request=indexedDB.open(DB_NAME,1);
   request.onupgradeneeded=()=>{
    if(settled){try{request.transaction.abort()}catch{};return}
    const db=request.result;
    if(!db.objectStoreNames.contains(STORE_NAME))db.createObjectStore(STORE_NAME);
   };
   request.onerror=()=>finish(request.error||new Error("Cannot open recovery vault"));
   request.onblocked=()=>finish(new Error("Recovery vault is blocked by another page"));
   request.onsuccess=()=>{
    const db=request.result;
    if(!settled)db.onversionchange=()=>{if(sharedVault.opening===pending)sharedVault.opening=null;db.close()};
    finish(null,db);
   };
  }catch(error){finish(error)}
 }).catch(error=>{if(sharedVault.opening===pending)sharedVault.opening=null;throw error});
 sharedVault.opening=pending;
 return pending;
}
async function transact(mode,key,data){
 const connection=dbOpen(),db=await connection;
 return new Promise((resolve,reject)=>{
  let tx,request,settled=false;
  const timer=setTimeout(()=>{
   // Abort before allowing retries; a late callback cannot authorize deletion.
   finish(new Error("Recovery vault "+mode+" timed out"));
   try{tx?.abort()}catch{}
   if(sharedVault.opening===connection)sharedVault.opening=null;
   try{db.close()}catch{}
  },VAULT_WAIT_MS);
  function finish(error,value){
   if(settled)return;
   settled=true;clearTimeout(timer);
   if(error)reject(error);else resolve(value);
  }
  try{
   tx=db.transaction(STORE_NAME,mode);
   const st=tx.objectStore(STORE_NAME);
   request=mode==="readonly"?st.get(key):st.put(data,key);
   request.onerror=()=>finish(request.error||new Error("Recovery vault request failed"));
   tx.oncomplete=()=>finish(null,mode==="readonly"?(request.result??null):true);
   tx.onerror=()=>finish(tx.error||new Error("Recovery vault transaction failed"));
   tx.onabort=()=>finish(tx.error||new Error("Recovery vault transaction aborted"));
  }catch(error){
   if(sharedVault.opening===connection)sharedVault.opening=null;
   try{db.close()}catch{}
   finish(error);
  }
 });
}
function read(key){return transact("readonly",key)}
function write(key,data){return transact("readwrite",key,data)}
// Temporary, bounded staging slot. Never listed as a user backup or replayed.
export async function stageRestoreImage(data){
 const key="verified-restore-staging-v1";
 await write(key,{data});
 const copy=await read(key);
 if(copy?.data!==data)throw Error("Restore staging verification failed");
}
export function validSnapshot(saved){
 if(!saved||typeof saved.data!=="string"||!saved.data.length)return false;
 try {const p=JSON.parse(saved.data);return p?.app==="lux-scholar-garden"&&typeof p.state?.xp==="number"&&Array.isArray(p.state?.daily);}
 catch{return false}
}
function fromLocal(key){
 try{const v=JSON.parse(localStorage.getItem(key)||"null");return validSnapshot(v)?v:null;}
 catch{return null}
}
export async function readBackup(key){
 const local=fromLocal(key);
 let vault=null;
 try{vault=await read(key)}catch{}
 // Prefer a later copy but NEVER replace a valid one with corrupt data.
 const result=!validSnapshot(vault)?local:
   local&&Date.parse(local.savedAt||"")>Date.parse(vault.savedAt||"")?local:vault;
 if(result&&typeof globalThis!=="undefined"){
   globalThis.LuxArchivedBackupCache ||= {};
   globalThis.LuxArchivedBackupCache[key]=result;
 }
 return result;
}
export async function putBackup(key,saved){
 if(!KEYS.includes(key)||!validSnapshot(saved))throw Error("Invalid backup");
 await write(key,saved);
 const again=await read(key);
 if(!validSnapshot(again)||again.data!==saved.data)throw Error("Backup verification failed");
 return true;
}

export function migrateOldBackups(){
 if(sharedVault.archiving)return sharedVault.archiving;
 sharedVault.archiving=(async()=>{
  let moved=0,failed=0;
  for(const key of KEYS){
   let original;
   try{original=localStorage.getItem(key)}catch{failed++;continue}
   let local;try{local=JSON.parse(original||"null")}catch{continue}
   if(!validSnapshot(local))continue;
   try{
    const saved=await read(key);
    const keep=validSnapshot(saved)&&Date.parse(saved.savedAt||"")>Date.parse(local.savedAt||"")?saved:local;
    await putBackup(key,keep);
    // Verify first, then remove ONLY the duplicate backup key. Never remove
    // lux-scholar-garden-v1 or personal gameplay records.
    if((await read(key))?.data===keep.data&&
       localStorage.getItem(key)===original){
      localStorage.removeItem(key);moved++;
    }
   }catch{failed++}
  }
  return {moved,failed};
 })().finally(()=>{sharedVault.archiving=null});
 return sharedVault.archiving;
}
// Check BOTH copies, not just the newest selected by readBackup. A corrupt
// or unreadable archive is not evidence that a date was never opened.
export async function hasDatedBackupTrace(date,trace){
 for(const key of KEYS){
  const raw=localStorage.getItem(key);
  const local=raw===null?null:JSON.parse(raw);
  for(const saved of [local,await read(key)]){
   if(saved===null)continue;
   if(!validSnapshot(saved))throw Error('Unverified backup');
   const snapshot=JSON.parse(saved.data);
   if(trace(snapshot.state,date))return true;
  }
 }
 return false;
}
// Only reclaim exact verified backup duplicates, never unique snapshots.
export async function reclaimVerifiedDuplicateBackups({storage=globalThis.localStorage,readSnapshot=read,timeoutMs=3500}={}){
 let removed=0;
 for(const key of KEYS){
  let timer;
  try{
   const raw=storage.getItem(key);
   if(raw===null)continue;
   const local=JSON.parse(raw);
   if(!validSnapshot(local))continue;
   const archived=await Promise.race([Promise.resolve().then(()=>readSnapshot(key)),new Promise((_,reject)=>{
    timer=setTimeout(()=>reject(Error('Backup verification timed out')),timeoutMs);
   })]);
   if(validSnapshot(archived)&&JSON.stringify(archived)===JSON.stringify(local)&&storage.getItem(key)===raw){
    storage.removeItem(key);removed++;
   }
  }catch{}finally{clearTimeout(timer)}
 }
 return removed;
}
export async function readAllBackups(){
 const output={};
 for(const key of KEYS)output[key]=await readBackup(key);
 return output;
}

/* Retry the live primary save after moving verified duplicate snapshots.
   Never restore an older snapshot over the live answer state. */

export function recoverProgressStorage(store){
 if(sharedVault.recovering)return sharedVault.recovering;
 sharedVault.recovering=(async()=>{
  if(!store?.getState||!store?.setState||store.persist?.hasHydrated?.()===false)return false;
  const options=store.persist?.getOptions?.();
  if(!options||options.name!=="lux-scholar-garden-v1")return false;
  const snapshot=()=>JSON.stringify({state:options.partialize({...store.getState()}),version:options.version});
  // First try to save the latest learner state. Do not delay an ordinary retry
  // behind optional IndexedDB migration, which may be slow or unavailable.
  const attempt=()=>{
    // A marked answer can arrive while the first write is in flight.
    // Retry only when the PRIOR snapshot was verified as durable but the live
    // state advanced; never retry a quota failure or silent no-op write.
    for(let tries=0;tries<3;tries++){
      const expected=snapshot();
      try{
        if(localStorage.getItem(options.name)!==expected)store.setState({});
        const persisted=localStorage.getItem(options.name);
        const current=snapshot();
        if(persisted===current&&current===snapshot())return true;
        if(persisted!==expected)return false;
      }catch{return false}
    }
    return false;
  };
  // A durable primary is not sufficient to declare that a DIFFERENT store
  // (e.g. the Pet wallet) recovered. An explicitly raised quota failure
  // from another store must not be cleared by verifying this one primary.
  let alreadyDurable=false;
  try{alreadyDurable=localStorage.getItem(options.name)===snapshot()}catch{}
  if(alreadyDurable)return globalThis.__luxStoreQuotaFailed!==true;

  // When duplicate LOCAL backup snapshots occupy the quota, move them into
  // verified IndexedDB storage BEFORE triggering a state write. This avoids
  // two writes under quota pressure and preserves every original snapshot if
  // the vault fails; migrateOldBackups removes only byte-verified copies.
  // Without valid local duplicates the live save is retried immediately.
  let hasLocalDuplicates=false;
  try{hasLocalDuplicates=KEYS.some(key=>fromLocal(key)!==null)}catch{}
  if(hasLocalDuplicates){
    try{await migrateOldBackups()}catch(error){
      console.warn("Optional backup migration failed; retrying current progress",error)
    }
  }
  // Never restore an older backup over the newest live learner state.
  if(attempt())return true;
  // Prefer lossless compaction over moving local answer fallback receipts:
  // keeping the second storage path is valuable when WebKit IndexedDB is
  // temporarily unavailable. The exact live snapshot must first be verified
  // in the existing backup vault before any compact primary is enabled.
  const codec=globalThis.__luxPrimaryProgressCodec;
  if(codec&&globalThis.__luxStoreQuotaFailed===true){
    let expected;
    try{
      expected=snapshot();
      const parsed=JSON.parse(expected),key="primary-compact-migration:"+new Date().toISOString();
      const checkpoint={savedAt:new Date().toISOString(),day:parsed.state.today,
        data:JSON.stringify({app:"lux-scholar-garden",state:parsed.state,version:parsed.version}),
        primaryRaw:expected};
      await write(key,checkpoint);
      const verified=await read(key);
      if(verified?.primaryRaw!==expected||snapshot()!==expected)return false;
      codec.enable();
      if(attempt())return true;
    }catch{}
    finally{codec.disable()}
  }
  // Only if compact storage cannot resolve the capacity issue, reclaim a
  // byte-verified journal duplicate after inserting and rereading every row.
  // Never remove an unverified fallback or use archive success as save success.
  try{
    const {archiveVerifiedAnswerFallback}=await import("./durable-study-evidence-20261018.js?runtime=a157202612310001");
    if(await archiveVerifiedAnswerFallback()&&attempt())return true;
  }catch{}
  return false;
 })().catch(()=>false).finally(()=>{sharedVault.recovering=null});
 return sharedVault.recovering;
}
