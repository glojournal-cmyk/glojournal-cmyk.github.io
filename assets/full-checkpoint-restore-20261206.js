// Full recovery runs on a standalone page, never in a mounted student store.
import {CHECKED,POSITION,linkedKeys,captureJournals,LINKED_KEYS,JOURNALS,readJournal,captureFullProgress,readProtectedCheckpoint,regressionReasons} from "./permanent-progress-protection-20261206.js?runtime=a166202612310001";
const MAIN="lux-scholar-garden-v1",SAFETY_DB="lux-private-progress-protection-v1",SAFETY_TABLE="snapshots";
const object=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const keyId=k=>JSON.stringify(k);
const keyPaths={"lux-scholar-answer-evidence-v1":"id","lux-daily-completed-sessions-v1":"key"};
function validKey(k){return typeof k==="string"&&k.length>0||typeof k==="number"&&Number.isFinite(k)}
export function validateCheckpoint(p){
 if(!object(p)||p.app!=="lux-scholar-garden"||p.storageKey!==MAIN||![1,2,3].includes(p.protectionVersion)||typeof p.raw!=="string")throw Error("This is not a full protected checkpoint");
 const n=JSON.parse(p.raw);if(!object(n.state)||!Number.isFinite(n.state.xp)||n.state.xp<0||!Array.isArray(n.state.daily)||!same(n.state,p.state))throw Error("Checkpoint state and native storage disagree");
 if(!object(p.linkedStorage)||!object(p.journals))throw Error("Linked checkpoint datasets missing");
 for(const [k,v] of Object.entries(p.linkedStorage)){
  if((!LINKED_KEYS.includes(k)&&!/^lux-parent-outage-v1:\d{4}-\d\d-\d\d$/.test(k))||typeof v!=="string")throw Error("Unrecognized linked data");
  const decoded=JSON.parse(v);
  if(k.startsWith("lux-parent-outage-v1:")&&(decoded?.day!==k.slice(-10)||decoded.approved!==true||!["extend","exempt"].includes(decoded.action)||!Number.isFinite(decoded.at)||decoded.until!==decoded.at+72*3600000))throw Error("Invalid relief record");if(!object(decoded)&&!Array.isArray(decoded))throw Error("Invalid linked data: "+k);
  if(k==="lux-pet-companion-v1"){
   if(!object(decoded)||decoded.masteryPoints!=null&&(!Number.isFinite(decoded.masteryPoints)||decoded.masteryPoints<0)||Object.values(decoded.petLevels||{}).some(n=>!Number.isInteger(n)||n<1||n>10))throw Error("Invalid pet wallet");
  }
 }
 const expected=p.protectionVersion===1?JOURNALS.slice(0,3):p.protectionVersion===2&&Object.keys(p.journals).length===5?JOURNALS.slice(0,5):JOURNALS;
 if(Object.keys(p.journals).length!==expected.length)throw Error("Incomplete journal manifest");
 for(const [name,table] of expected){
  const j=p.journals[name];
  if(!j||j.table!==table||!["read","absent"].includes(j.status)||!Array.isArray(j.rows)||j.status==="absent"&&j.rows.length)throw Error("Invalid journal: "+name);
  const seen=new Set();
  for(const row of j.rows){
   const archive=name==="lux-daily-record-vault-v1"&&Array.isArray(row?.key)&&row.key.length===3&&row.key[0]==="layout-v1"&&/^\d{4}-\d\d-\d\d$/.test(row.key[1])&&/^[a-f0-9]{64}$/.test(row.key[2])&&row.value?.kind==="unverified-layout"&&row.value?.payload?.date===row.key[1];
   if((!archive&&!validKey(row?.key))||!object(row.value)||seen.has(keyId(row.key)))throw Error("Invalid or duplicate journal row");
   if(name===CHECKED&&row.value.attemptId!==row.key||name===POSITION&&(row.value.key!==row.key||!object(row.value.draft)))throw Error("Checked session identity mismatch");
   if(keyPaths[name]&&row.value[keyPaths[name]]!==row.key)throw Error("Journal key mismatch");
   seen.add(keyId(row.key));
  }
 }
 return p;
}
function meaningful(s){
 return Number(s?.xp)>0||["formalAttemptLog","history","studyDays"].some(k=>s?.[k]?.length)||Object.keys(s?.dailyLog||{}).length||s?.daily?.some(t=>Number(t.progress)>0);
}
// Exact full recovery is deliberately limited to an empty or already-identical
// destination. Existing meaningful data is never silently replaced.
export function planFullRestore(candidate,current){
 validateCheckpoint(candidate);
 if(current?.raw&&meaningful(current.state)&&current.raw!==candidate.raw)throw Error("Existing learning progress differs. Full replacement blocked; use protected merge/recovery.");
 const writes=[];
 if(current?.raw!==candidate.raw)writes.push([MAIN,candidate.raw]);
 for(const k of new Set([...LINKED_KEYS,...Object.keys(current?.linkedStorage||{}),...Object.keys(candidate.linkedStorage)])){
  const old=current?.linkedStorage?.[k],next=candidate.linkedStorage[k];
  if(old!=null&&old!==next)throw Error("Existing linked record differs: "+k);
  if(next!=null&&old==null)writes.push([k,next]);
 }
 const journalAdds=[];
 for(const [name,table] of JOURNALS){
  const old=current?.journals?.[name]?.rows||[],next=candidate.journals[name]?.rows||[];
  const byKey=new Map(next.map(r=>[keyId(r.key),r.value]));
  for(const row of old)if(!byKey.has(keyId(row.key))||!same(byKey.get(keyId(row.key)),row.value))throw Error("Existing journal evidence differs: "+name);
  const existing=new Set(old.map(r=>keyId(r.key)));
  journalAdds.push({name,table,rows:next.filter(r=>!existing.has(keyId(r.key)))});
 }
 return {writes,journalAdds};
}
function open(name,table,create=false){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(name===POSITION?CHECKED:name,[POSITION,CHECKED].includes(name)?2:1);let expired=false;
  const timer=setTimeout(()=>{expired=true;reject(Error("Restore storage timed out: "+name))},5000);
  req.onupgradeneeded=()=>{if(expired||!create){req.transaction.abort();return}if(name===CHECKED||name===POSITION){req.result.createObjectStore("positions");req.result.createObjectStore("answers");return}if(!req.result.objectStoreNames.contains(table))req.result.createObjectStore(table,keyPaths[name]?{keyPath:keyPaths[name]}:undefined)};
  req.onerror=()=>{clearTimeout(timer);reject(req.error||Error("Restore storage unavailable"))};
  req.onblocked=()=>{clearTimeout(timer);expired=true;reject(Error("Restore storage blocked"))};
  req.onsuccess=()=>{clearTimeout(timer);if(expired){req.result.close();return}resolve(req.result)};
 });
}
function timedTransaction(db,...args){
 const tx=db.transaction(...args);
 const timer=setTimeout(()=>{try{tx.abort()}catch{}},6000);
 for(const e of ["complete","abort","error"])tx.addEventListener(e,()=>clearTimeout(timer),{once:true});
 return tx;
}
async function journalAdd(group){
 if(group.name==='lux-scholar-answer-evidence-v1'&&group.rows.length){
   const v2=await import('./first-answer-store-v2.js');await v2.ensure()
   return v2.importRows(group,false)
 }
 if(!group.rows.length)return;
 const db=await open(group.name,group.table,true);
 try{await new Promise((resolve,reject)=>{
  const tx=timedTransaction(db,group.table,"readwrite"),s=tx.objectStore(group.table);
  for(const row of group.rows){
   const req=s.get(row.key);
   req.onsuccess=()=>{
    if(req.result!==undefined){tx.abort();return}
    if(keyPaths[group.name])s.add(row.value);else s.add(row.value,row.key);
   };
  }
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||Error("Journal save failed"));tx.onabort=()=>reject(tx.error||Error("Journal changed during restore"));
 })}finally{db.close()}
}
async function journalUndo(group){
 if(group.name==='lux-scholar-answer-evidence-v1'&&group.rows.length){
   const v2=await import('./first-answer-store-v2.js');await v2.ensure()
   return v2.importRows(group,true)
 }
 if(!group.rows.length)return;
 const db=await open(group.name,group.table,false);
 try{await new Promise((resolve,reject)=>{
  const tx=timedTransaction(db,group.table,"readwrite"),s=tx.objectStore(group.table);
  for(const row of group.rows){
   const req=s.get(row.key);
   req.onsuccess=()=>{if(same(req.result,row.value))s.delete(row.key)};
  }
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
 })}finally{db.close()}
}
async function preserveSafety(current,candidate){
 const db=await open(SAFETY_DB,SAFETY_TABLE,true);
 const key="before-full-restore:"+new Date().toISOString()+":"+crypto.randomUUID();
 try{
  await new Promise((resolve,reject)=>{
   const tx=timedTransaction(db,SAFETY_TABLE,"readwrite");tx.objectStore(SAFETY_TABLE).add({current,candidate},key);
   tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });
  await new Promise((resolve,reject)=>{
   const tx=timedTransaction(db,SAFETY_TABLE,"readonly"),req=tx.objectStore(SAFETY_TABLE).get(key);
   tx.oncomplete=()=>same(req.result,{current,candidate})?resolve():reject(Error("Restore safety checkpoint mismatch"));
   tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });
 }finally{db.close()}
}
export async function captureRestoreDestination(storage=localStorage,read=readJournal){
 const raw=storage.getItem(MAIN),state=raw==null?null:JSON.parse(raw).state;
 if(raw!=null&&(!object(state)||!Number.isFinite(state.xp)||!Array.isArray(state.daily)))throw Error("Existing progress unreadable");
 const linkedStorage={};for(const k of linkedKeys(storage)){const v=storage.getItem(k);if(v!=null)linkedStorage[k]=v}
 const journals=Object.fromEntries(await captureJournals(read));
 if(storage.getItem(MAIN)!==raw||[...new Set([...linkedKeys(storage),...Object.keys(linkedStorage)])].some(k=>(storage.getItem(k)??null)!==(linkedStorage[k]??null)))throw Error("Destination changed during preview");
 return {raw,state,linkedStorage,journals};
}
export async function restoreFullCheckpoint(candidate,{storage=localStorage,read=readJournal,add=journalAdd,undo=journalUndo,safety=preserveSafety}={}){
 if(typeof window!=="undefined"&&window.__luxStore)throw Error("Use standalone recovery page, not the running study app");
 validateCheckpoint(candidate);
 if(candidate.publisher||candidate.state?.publisherRev||JSON.parse(storage.getItem(MAIN)||'null')?.state?.publisherRev||storage.getItem('sg-v2-publishing'))
   throw Error('Reconcile award history before restoring; no writes attempted')
 for(const row of candidate.journals['lux-daily-record-vault-v1'].rows){
  if(!Array.isArray(row.key))continue;
  const bytes=new TextEncoder().encode(JSON.stringify(row.value.payload));
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
  if(hash!==row.key[2])throw Error("Archived layout digest mismatch");
 }
 const before=await captureRestoreDestination(storage,read),plan=planFullRestore(candidate,before);
 await safety(before,candidate);
 const actual=await captureRestoreDestination(storage,read);
 if(!same(actual,before))throw Error("Destination changed since safety checkpoint");
 const written=[],groups=[];
 try{
  for(const group of plan.journalAdds){
   if(!group.rows.length)continue;
   await add(group);groups.push(group);
  }
  for(const [k,v] of plan.writes){
   const old=k===MAIN?before.raw:before.linkedStorage[k]??null;
   if(storage.getItem(k)!==old)throw Error("Destination changed: "+k);
   // Record even a write which throws after mutation.
   written.push({k,old,v});storage.setItem(k,v);
   if(storage.getItem(k)!==v)throw Error("Restore write verification failed: "+k);
  }
  const saved=await captureRestoreDestination(storage,read);
  // Exact native and linked readback, plus every expected journal record.
  const remaining=planFullRestore(candidate,saved);
  if(remaining.writes.length||remaining.journalAdds.some(g=>g.rows.length))throw Error("Restore readback incomplete");
  return {status:"restored",xp:candidate.state.xp,linked:Object.keys(candidate.linkedStorage).length,journals:Object.values(candidate.journals).reduce((n,j)=>n+j.rows.length,0)};
 }catch(e){
  let rollback=true;
  for(const {k,old,v} of written.reverse())try{if(storage.getItem(k)===v){if(old==null)storage.removeItem(k);else storage.setItem(k,old)}if(storage.getItem(k)!==old)rollback=false}catch{rollback=false}
  for(const g of groups.reverse())try{await undo(g)}catch{rollback=false}
  throw Error((e?.message||e)+"; "+(rollback?"staged writes rolled back":"rollback not fully verified")+"; independent safety checkpoint retained");
 }
}
// Safe automatic repair: only irreversible awards, no currency balance or
// answers generated. Existing selections and mutable state are left alone.
export function permanentAwardPatch(previous,current){
 const out={},a=previous?.state||{},b=current||{};
 for(const key of ["xp","latinXp","frenchXp","bioXp","chemXp","physXp","engXp","bodyXp"])
  if(Number.isFinite(a[key])&&a[key]>Number(b[key]||0))out[key]=a[key];
 for(const key of ["unlockedOutfits","unlockedScenes","collectibles","medals","passedPapers"])
  if(Array.isArray(a[key])){const old=Array.isArray(b[key])?b[key]:[],next=[...new Set([...old,...a[key]])];if(next.length>old.length)out[key]=next}
 return out;
}
export function permanentPetPatch(previous,current){
 const a=JSON.parse(previous?.linkedStorage?.["lux-pet-companion-v1"]||"null");
 if(!object(a)||!object(current))return null;
 const next={...current,petLevels:{...current.petLevels},unlockedSecrets:{...current.unlockedSecrets}};
 for(const [id,n] of Object.entries(a.petLevels||{}))if(Number.isInteger(n)&&n>=1&&n<=10&&n>Number(next.petLevels[id]||1))next.petLevels[id]=n;
 for(const [id,on] of Object.entries(a.unlockedSecrets||{}))if(on===true)next.unlockedSecrets[id]=true;
 return same(next,current)?null:next;
}
export async function restorePermanentAwards({storage=localStorage,store,previous}={}){
 const prior=previous||await readProtectedCheckpoint();if(!prior)return {status:"no-checkpoint"};
 validateCheckpoint(prior);
 if(prior.publisher||prior.state?.publisherRev||JSON.parse(storage.getItem(MAIN)||'null')?.state?.publisherRev)
   return {status:'publisher-reconciliation-required'}
 const raw=storage.getItem(MAIN),n=JSON.parse(raw||"null");
 if(!meaningful(n?.state))return {status:"empty-destination"};
 if(store&&store.persist?.hasHydrated?.()===false)return {status:"not-ready"};
 const live=store?.getState?.()||n.state,patch=permanentAwardPatch(prior,live);
 let main=0,pet=0;
 if(Object.keys(patch).length){
  if(store)store.setState(patch);
  else{if(storage.getItem(MAIN)!==raw)throw Error("Progress changed");storage.setItem(MAIN,JSON.stringify({...n,state:{...n.state,...patch}}))}
  const now=JSON.parse(storage.getItem(MAIN)||"null")?.state;
  if(Object.keys(permanentAwardPatch(prior,now)).length)throw Error("Award recovery not verified");
  main=Object.keys(patch).length;
 }
 const key="lux-pet-companion-v1",petRaw=storage.getItem(key);
 // A missing wallet could include unrecorded MP spend; do not guess it.
 if(petRaw!=null){
  const next=permanentPetPatch(prior,JSON.parse(petRaw));
  if(next){if(storage.getItem(key)!==petRaw)throw Error("Pet wallet changed");storage.setItem(key,JSON.stringify(next));if(storage.getItem(key)!==JSON.stringify(next))throw Error("Pet award recovery not verified");pet=1}
 }
 return {status:main||pet?"awards-restored":"no-award-loss",main,pet};
}
