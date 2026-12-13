/* IndexedDB vault for full Scholar backup snapshots.
   Does not touch the main Zustand store or any Pet/wardrobe record. */
const DB_NAME="lux-scholar-recovery-v1", STORE_NAME="snapshots";
export const AUTO_KEY="lux-progress-auto-v1";
export const PREVIOUS_KEY=AUTO_KEY+"-previous";
export const MANUAL_KEY="lux-daily-manual-backup-v1";
export const BEFORE_KEY="lux-progress-before-restore-v1";
export const KEYS=[AUTO_KEY,PREVIOUS_KEY,MANUAL_KEY,BEFORE_KEY];
let opening=null;
function dbOpen(){
 if(opening)return opening;
 opening=new Promise((resolve,reject)=>{
  if(typeof indexedDB==="undefined")return reject(new Error("IndexedDB unavailable"));
  const request=indexedDB.open(DB_NAME,1);
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(STORE_NAME))db.createObjectStore(STORE_NAME);};
  request.onerror=()=>reject(request.error||new Error("Cannot open recovery vault"));
  request.onblocked=()=>reject(new Error("Recovery vault is blocked by another page"));
  request.onsuccess=()=>resolve(request.result);
 }).catch(error=>{opening=null;throw error});
 return opening;
}
async function read(key){
 const db=await dbOpen();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE_NAME,"readonly"),request=tx.objectStore(STORE_NAME).get(key);
  request.onsuccess=()=>resolve(request.result??null);
  request.onerror=()=>reject(request.error);
  tx.onerror=()=>reject(tx.error);
 });
}
async function write(key,data){
 const db=await dbOpen();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE_NAME,"readwrite");
  tx.objectStore(STORE_NAME).put(data,key);
  tx.oncomplete=()=>resolve(true);
  tx.onerror=()=>reject(tx.error||new Error("Recovery vault write failed"));
  tx.onabort=()=>reject(tx.error||new Error("Recovery vault write aborted"));
 });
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
let archiving=null;
export function migrateOldBackups(){
 if(archiving)return archiving;
 archiving=(async()=>{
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
 })().finally(()=>{archiving=null});
 return archiving;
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
// Answer evidence can survive in an OLDER local copy while a newer vault
// snapshot no longer contains it. Check both copies for evidence only.
// Do not migrate, delete, overwrite, restore or select a whole state.
export async function readAllEvidenceBackups({storage=globalThis.localStorage,readSnapshot=read,timeoutMs=3500}={}){
 const pairs=await Promise.all(KEYS.map(async key=>{
   let local=null,archived=null,timer;
   try{local=JSON.parse(storage.getItem(key)||'null')}catch{}
   try{
     archived=await Promise.race([Promise.resolve().then(()=>readSnapshot(key)),new Promise((_,reject)=>{
       timer=setTimeout(()=>reject(Error('Evidence copy unavailable')),timeoutMs);
     })]);
   }catch{}finally{clearTimeout(timer)}
   const copies=[];
   if(validSnapshot(local))copies.push([key+':local',local]);
   if(validSnapshot(archived)&&(!validSnapshot(local)||local.data!==archived.data))copies.push([key+':vault',archived]);
   return copies;
 }));
 return Object.fromEntries(pairs.flat());
}

/* Retry the live primary save after moving verified duplicate snapshots.
   Never restore an older snapshot over the live answer state. */
let recovering=null;
export function recoverProgressStorage(store){
 if(recovering)return recovering;
 recovering=(async()=>{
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
  return attempt();
 })().catch(()=>false).finally(()=>{recovering=null});
 return recovering;
}
