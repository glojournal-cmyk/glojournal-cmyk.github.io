// One-time, owner-authorized minimum XP restoration. No raw learner records
// are published. Two existing answer fingerprints scope the repair to the
// affected profile. This is a floor, never an additive reward or full import.
import {recoverProgressStorage} from "./backup-vault-20261011.js?runtime=a166202612310001";
const KEY="lux-scholar-garden-v1";
const FLOOR=7902;
const PROOF=["ddc697ef9931d584e718cffa","09b41b749889d0052e206602"];
const attempts=state=>Array.isArray(state?.formalAttemptLog)?state.formalAttemptLog:[];
const established=s=>Number.isFinite(s?.xp)&&s.xp>0&&Array.isArray(s.daily)&&(attempts(s).length>0||s.studyDays?.length>0||s.history?.length>0||Object.keys(s.dailyLog||{}).length>0);
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export async function fingerprint(row){
 if(!row?.attemptId||!row?.at||!row?.questionId)return "";
 const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify([row.attemptId,row.at,row.questionId])));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("").slice(0,24);
}
async function matches(state,proof,digest){
 const needed=new Set(proof),rows=attempts(state);
 for(let i=0;i<rows.length&&needed.size;i+=32)
  for(const hash of await Promise.all(rows.slice(i,i+32).map(digest)))needed.delete(hash);
 return needed.size===0;
}
export async function restoreVerifiedLevel({store,storage,floor=FLOOR,proof=PROOF,digest=fingerprint,retry=recoverProgressStorage,wait=pause,singleLearner=false}={}){
 const saved=()=>JSON.parse(storage.getItem(KEY)||"null")?.state;
 if(!store?.getState||!store?.setState||store.persist?.hasHydrated?.()===false)return "not-ready";
 const before=store.getState(),disk=saved();
 if(!Number.isFinite(before?.xp)||!Number.isFinite(disk?.xp))return "not-ready";
 if(before.xp>=floor&&disk.xp>=floor)return "already-restored";
 if(singleLearner){
  // The owner explicitly confirmed this is a single-learner deployment.
  // Never create a new record or award XP to a blank/reset profile.
  if(!established(before)||!established(disk))return "not-matched";
 }else{
  if(proof.length!==2||new Set(proof).size!==2)return "invalid-proof";
  if(!await matches(before,proof,digest)||!await matches(disk,proof,digest))return "not-matched";
 }
 // Do not use an old copy to replace a newer active store.
 const latest=store.getState(),currentDisk=saved();
 if(!Number.isFinite(latest?.xp)||!Number.isFinite(currentDisk?.xp)||
    attempts(latest)!==attempts(before)||JSON.stringify(currentDisk)!==JSON.stringify(disk))return "changed";
 const target=Math.max(floor,latest.xp,currentDisk.xp);
 if(latest.xp<target){try{store.setState({xp:target})}catch{}}
 const verified=()=>{const now=saved();return now?.xp>=target&&store.getState().xp>=target&&attempts(now).length>=attempts(disk).length};
 if(!verified()){try{await retry(store)}catch{}}
 for(let i=0;i<8;i++){
  if(verified())return "restored";
  await wait(250);
 }
 return "not-saved";
}
let pending=false,finished=false;
export function installVerifiedLevelRecovery(store){
 if(typeof window==="undefined"||!store||window.__luxLevelRecovery20261206Installed)return;
 if(window.__luxArchiveReleaseGate||window.__luxPrimaryProgressCodec?.publishAward)return;
 window.__luxLevelRecovery20261206Installed=true;
 const run=async()=>{
  if(pending||finished)return;
  pending=true;
  try{
   const status=await restoreVerifiedLevel({store,storage:window.localStorage,singleLearner:true});
   window.__luxLevelRecovery20261206=status;
   finished=["restored","already-restored","invalid-proof"].includes(status);
   if(status==="restored")window.dispatchEvent(new Event("lux:ux-state"));
  }catch{window.__luxLevelRecovery20261206="not-saved"}
  finally{pending=false}
 };
 store.persist?.onFinishHydration?.(run);
 window.addEventListener("pageshow",run);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)void run()});
 setTimeout(run,300);
 setTimeout(run,2500);
 setTimeout(run,7000);
}
// Independent entry for fresh Home / Scholar shells; does not create a store.
if(typeof window!=="undefined"){
 const attach=()=>{if(window.__luxStore)installVerifiedLevelRecovery(window.__luxStore)};
 window.addEventListener("lux:app-ready",attach);
 window.addEventListener("pageshow",attach);
 attach();
 setTimeout(attach,500);
 setTimeout(attach,3000);
}
