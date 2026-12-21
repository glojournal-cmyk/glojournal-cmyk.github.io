import {publishProgress} from './recovery-core.js?runtime=3d252bedc0210001';
// Narrow entry gate for the original saved French Quick rules Daily card.
// The fixed player is mounted only after the durable transaction has ACKed.
// No other subject, historical Recovery route or newly allocated card is touched.
import {commitSavedFrenchStandardARepair} from './saved-french-standard-a-transaction-20261213.js?runtime=3d252bedc0210001';
import {openExistingFrenchVault,restoreFrenchVaultPointer} from './saved-french-standard-a-vault-20261213.js?runtime=3d252bedc0210001';
import {checkSavedFrenchRepairEvidence,readFrenchRepairStore} from './saved-french-standard-a-evidence-20261213.js';
import {resolveOrdinaryPracticeSlotCandidate} from './daily-v3-ordinary-practice-slot-candidate-20261207.js?runtime=3d252bedc0210001';
export const FRENCH_LEGACY_HREF='/study/french/practise?daily=1&locked=1&year=8&mode=standard&task=y8-standard-a&topic=fr-y8-s01-quick-rules';
// Query ordering and a canonical trailing slash must not bypass the gate.
export function isSavedFrenchLegacyRoute(pathname,search){
 if(pathname.replace(/\/$/,'')!=='/study/french/practise')return false;
 const params=new URLSearchParams(search),expected=new URLSearchParams(FRENCH_LEGACY_HREF.split('?')[1]);
 if(params.has('recover')||params.has('v3slots')||params.has('v3recovery'))return false;
 return [...expected].every(([key,value])=>params.get(key)===value);
}
const legacyKey=day=>'lux-saved-french-legacy-open-v1:'+day;
const legacyLock=day=>'lux-saved-french-standard-a-session-v1:'+day;
const exact=(task,day)=>task?.id==='y8-standard-a'&&task.planDate===day&&task.assignedSubject==='french'&&task.assignedTopic==='fr-y8-s01-quick-rules';
export function hasSavedFrenchV3Scope(state,day){
 if(state?.today!==day)return false;
 return [...(Array.isArray(state.daily)?state.daily:[]),...(Array.isArray(state.dailyLog?.[day]?.tasks)?state.dailyLog[day].tasks:[])]
  .some(task=>exact(task,day)&&task.dailyV3===true);
}

async function freshBank(topic){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 try{
  const response=await fetch('/content/topics/'+encodeURIComponent(topic)+'.json?v=20261213-saved-french-repair1',{cache:'no-store',signal:controller.signal});
  if(!response.ok)throw Error('French bank unavailable');
  const data=await response.json();
  if(data.subject!=='french'||Number(data.year)!==8||data.topicId!==topic)throw Error('French bank identity mismatch');
  return data.questions;
 }finally{clearTimeout(timer)}
}
export function SavedFrenchRepairEntry({react,jsx,store,today,Legacy}){
 const {useState,useEffect}=react,{jsx:h,jsxs:hs}=jsx;
 const day=today(),[status,setStatus]=useState('checking'),[reason,setReason]=useState(''),[retry,setRetry]=useState(0),[original,setOriginal]=useState(false);
 useEffect(()=>{
  let active=true,release,db;
  const fail=why=>{if(active){setReason(why);setStatus('blocked')}};
  const run=async()=>{
   // A deep link without this actual dated V3 assignment is not a migration.
   // Wait for hydration before deciding so a saved plan cannot bypass the gate.
   for(let attempt=0;active&&store.persist?.hasHydrated?.()===false&&attempt<100;attempt++)
     await new Promise(resolve=>setTimeout(resolve,100));
   if(!active)return;
   if(store.persist?.hasHydrated?.()===false)return fail('Saved progress is still loading.');
   if(!hasSavedFrenchV3Scope(store.getState(),day)){setStatus('legacy');return;}
   if(typeof navigator.locks?.request!=='function')return fail('Safe storage lock unavailable.');
   try{
    await navigator.locks.request(legacyLock(day),{mode:'exclusive',ifAvailable:true},async lock=>{
     if(!active)return;
     if(!lock)return fail('This assignment is already open in another tab.');
     // Keep the exclusive session lock until the old player is unmounted.
     // The durable legacy marker also prevents a later repair from racing an
     // asynchronous draft write queued by that player.
     const openOriginal=async()=>{
      localStorage.setItem(legacyKey(day),'opened');
      if(localStorage.getItem(legacyKey(day))!=='opened')throw Error('Legacy session safety marker not saved');
      if(!active)return;
      setStatus('legacy');
      await new Promise(resolve=>{release=resolve});
     };
     const state=store.getState(),live=state.daily?.find(t=>exact(t,day));
     if(state.today!==day||!live)return fail('The saved assignment has not been restored. Return Home first.');
     if(resolveOrdinaryPracticeSlotCandidate(live,day)){location.replace(live.href);return;}
     if(live.href!==FRENCH_LEGACY_HREF)return fail('Assignment changed. Return Home.');
     const vaultRows=await readFrenchRepairStore(indexedDB,'lux-daily-record-vault-v1','dated-rows');
     if(!active)return;
     const row=vaultRows.find(([key])=>key===day)?.[1];
     const archived=row?.tasks?.find(t=>exact(t,day));
     if(archived?.savedFrenchRepairVersion===1){
      const scan=await checkSavedFrenchRepairEvidence({day,local:localStorage,session:sessionStorage,indexedDB});
      if(!active)return;
      if(!scan.verified||scan.receiptCheck.hasEvidence||scan.archive.rows.some(e=>
         (e.day===day||e.recoveryFor===day)&&(e.dailyTaskId==='y8-standard-a'||(!e.dailyTaskId&&e.subject==='french'&&e.topicId==='fr-y8-s01-quick-rules'))&&
         !String(e.attemptId||'').startsWith('v3-daily-slot:')))return fail('Existing work needs reconciliation. No answers were removed.');
      const snapshot=store.getState(),patch=restoreFrenchVaultPointer(snapshot,row,day);
      if(!patch)return fail('Saved repaired assignment could not be safely restored.');
      publishProgress(store,snapshot,patch);
      const next=store.getState().daily?.find(t=>exact(t,day));
      if(next?.href!==archived.href)return fail('Repaired assignment needs reconciliation.');
      location.replace(next.href);return;
     }
     // Never allow the original fallback to bypass an already committed
     // migration. The independent vault must be checked first, even when
     // the user explicitly requests the original player.
     if(!archived||archived.href!==FRENCH_LEGACY_HREF||archived.approvedSlotVersion!=null)
       return fail('The original dated assignment could not be verified.');
     if(original||localStorage.getItem(legacyKey(day))==='opened')return openOriginal();
     db=await openExistingFrenchVault(indexedDB);
     if(!active){db.close();return;}
     const result=await commitSavedFrenchStandardARepair({store,day,db,local:localStorage,session:sessionStorage,indexedDB,loadBank:freshBank,locks:navigator.locks,isActive:()=>active});
     db.close();db=null;
     if(!active)return;
     if(result.eligible&&result.committed){location.replace(result.task.href);return;}
     fail(result.reason||'Safe repair unavailable.');
    });
   }catch(error){fail(String(error?.message||error));}
   finally{db?.close()}
  };
  setStatus('checking');setReason('');void run();
  return()=>{active=false;release?.();};
 },[day,retry,original]);
 if(status==='legacy')return h(Legacy,{});
 return hs('section',{className:'lux-practice-view space-y-4 rounded-xl bg-card p-6',children:[
  h('h1',{className:'text-xl font-semibold',children:'French · Quick rules'}),
  h('p',{children:status==='checking'?'Checking your saved assignment and approved questions…':'Your original task and saved work are preserved. Safe repair could not be verified.'}),
  reason?h('p',{role:'status',children:reason}):null,
  status==='blocked'?hs('div',{className:'flex flex-wrap gap-3',children:[
   h('button',{type:'button',className:'btn-primary',onClick:()=>{setOriginal(false);setRetry(n=>n+1)},children:'Retry verified repair'}),
   h('button',{type:'button',className:'btn-primary',onClick:()=>{setOriginal(true);setRetry(n=>n+1)},children:'Open original task'}),
   h('a',{href:'/',className:'btn-primary',children:'Return to Daily Tasks'})
  ]}):null
 ]});
}
