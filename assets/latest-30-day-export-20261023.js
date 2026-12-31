// Canonical live Export for the last 30 calendar days and all saved history.
// The app's memory is authoritative for today's work; the on-device persisted
// store and independent IndexedDB journal can supply older dated evidence.
// Missing dated records are labelled missing; no XP or completion is invented.
import {readMarkedAnswers,mergeMarkedEvidence,readProtectedFirstAnswers} from "./durable-study-evidence-20261018.js?runtime=a163202612310001";
import {mergeDailyHistory,v3AssignmentSignature} from "./daily-record-integrity-20261018.js?v=20261025-scorefix1&dailyfix=20261103b";
import {rebuildDatedDailyRecords} from "./daily-dated-answer-reconcile-20261023.js";
import {assertFullProgressBackup,backupDailyPlanReady} from "./full-progress-backup-guard-20261023.js";
import {includePetWalletBackup} from "./pet-wallet-backup-20261030.js";
import {firstAnswerBackup,mergeProtectedIntoHistory,combineProtectedFirstAnswers} from './recovery-first-answer-backup-20261206.js?runtime=a163202612310001';
const DATE=/^\d{4}-\d{2}-\d{2}$/;
const object=value=>value&&typeof value==="object"&&!Array.isArray(value);
const dayValid=d=>DATE.test(String(d||""))&&
 !Number.isNaN(Date.parse(d+"T12:00:00Z"))&&
 new Date(d+"T12:00:00Z").toISOString().slice(0,10)===d;
const countDone=tasks=>(Array.isArray(tasks)?tasks:[]).filter(t=>
 t?.supplyBlocked!==true&&(t?.id==="maths-daily"?t.done===true:t?.done===true||(Number(t?.target)>0&&Number(t.progress)>=Number(t.target)))).length;
const dayRange=through=>Array.from({length:30},(_,i)=>
 new Date(Date.parse(through+"T12:00:00Z")-(29-i)*86400000).toISOString().slice(0,10));
const safeCopy=value=>JSON.parse(JSON.stringify(value));
function combineVocab(older,newer) {
 const out={...(object(older)?older:{})};
 for(const [date,subjects] of Object.entries(object(newer)?newer:{})){
  const previous=object(out[date])?out[date]:{},next={...previous};
  for(const [subject,bucket] of Object.entries(object(subjects)?subjects:{})){
   const was=object(previous[subject])?previous[subject]:{};
   const items={...(object(was.items)?was.items:{})};
   for(const [word,correct] of Object.entries(object(bucket?.items)?bucket.items:{}))
    items[word]=items[word]===true||correct===true;
   next[subject]={...was,...bucket,items};
  }
  out[date]=next;
 }
 return out;
}
function persistedState(storage) {
 if(!storage?.getItem)return null;
 try{
  const saved=JSON.parse(storage.getItem("lux-scholar-garden-v1")||"null");
  return object(saved?.state)&&Array.isArray(saved.state.daily)?saved.state:null;
 }catch{return null}
}
// This also detects changes to games, rewards, outfits and all other learner
// fields while export is being prepared. Function values are not serialized.
const snapshotKey=state=>JSON.stringify(state);
function mergeSnapshot(live,stored,archived){
 // No merging of current daily plan, XP, awards, mastery or preferences.
 const original=object(stored)?stored:{};
 const tasks=Array.isArray(live.daily)?live.daily:[];
 let merged={...live,daily:tasks,
   formalAttemptLog:mergeMarkedEvidence(
    mergeMarkedEvidence(original.formalAttemptLog,live.formalAttemptLog),
    archived),
   dailyLog:live.dailyLog,
   dailyVocabByDay:combineVocab(original.dailyVocabByDay,live.dailyVocabByDay),
   dailyCompleteAwarded:{...(object(original.dailyCompleteAwarded)?original.dailyCompleteAwarded:{})}
 };
 merged.dailyLog=mergeDailyHistory(original.dailyLog,live.dailyLog,merged);
 for(const [date,flag] of Object.entries(object(live.dailyCompleteAwarded)?live.dailyCompleteAwarded:{}))
  if(flag===true)merged.dailyCompleteAwarded[date]=true;
 // Only previously persisted, dated, task-scoped facts can repair an old
 // completion row. The two-date incident replay is itself evidence-gated.
 const restored=rebuildDatedDailyRecords(merged);
 if(restored?.dailyLog)merged={...merged,...restored};
 // Today's assignment is always the live ten-task plan, never a stale row
 // left in localStorage by an earlier home version or old export.
 const active=tasks.map(t=>({...t,done:t.supplyBlocked!==true&&(t.id==="maths-daily"?t.done===true:t.done===true||
   (Number(t.target)>0&&Number(t.progress)>=Number(t.target)))}));
 if(backupDailyPlanReady(live)){
   const previous=merged.dailyLog?.[live.today]||{};
   // Today's Home state may temporarily lag behind a saved dated receipt.
   // Never erase an independently saved higher score during export. Keep
   // today's live assignments, but retain verified older dated progress.
   const datedById=new Map((Array.isArray(previous.tasks)?previous.tasks:[])
     .filter(t=>t?.id).map(t=>[t.id,t]));
   const datedTasks=active.map(task=>{
     const old=datedById.get(task.id);
     // V3 current assignments are evidence-scoped. A stale dated row
     // must never replace the live plan or auto-pass Maths on progress.
     if(task.dailyV3===true){
       // Current Home is exported separately in state.daily. A different
       // saved dated assignment is historical evidence, not live credit.
       // Preserve that row (and its exact scope) rather than overwriting it
       // or inflating the active task with its unrelated results.
       if(old?.dailyV3===true&&old.planDate===live.today&&
          (v3AssignmentSignature(old)!==v3AssignmentSignature(task)||
           Number(old.progress)>Number(task.progress)||
           (old.done===true&&task.done!==true)))return old;
       return task;
     }
     if(!old || Number(old.target)!==Number(task.target) ||
        (old.planDate && old.planDate!==live.today)) return task;
     const progress=Math.max(Number(task.progress)||0,Number(old.progress)||0);
     return {...task,progress,done:task.done===true||old.done===true||
       (Number(task.target)>0&&progress>=Number(task.target))};
   });
   // Older iPad plans may have additional original task IDs (e.g. a
   // 14-task dated record while today's canonical Home has ten). They
   // remain historic evidence, not current assignments. The strict export
   // guard rightly rejects a file that silently drops those dated rows.
   const activeIds=new Set(datedTasks.map(t=>t.id));
   const archived=(Array.isArray(previous.tasks)?previous.tasks:[])
     .filter(t=>t?.id&&!activeIds.has(t.id));
   const preserved=[...datedTasks,...archived];
   const done=countDone(preserved);
   merged.dailyLog={...merged.dailyLog,
     [live.today]:{...previous,date:live.today,tasks:preserved,
       done,total:preserved.length,complete:done===preserved.length}};
 }
 return merged;
}
function thirtyDayManifest(state,capturedAt){
 const dates=dayRange(state.today),lookup=object(state.dailyLog)?state.dailyLog:{};
 const tally=new Map();
 for(const item of Array.isArray(state.formalAttemptLog)?state.formalAttemptLog:[]){
  if(dayValid(item?.day)&&item?.questionId&&typeof item.correct==="boolean"&&
    item.formal!==false&&!item.repair){
   tally.set(item.day,(tally.get(item.day)||0)+1);
  }
 }
 const days=dates.map(date=>{
  const row=lookup[date],isToday=date===state.today,
   tasks=isToday?state.daily:Array.isArray(row?.tasks)?row.tasks:null,
   attempts=tally.get(date)||0;
  const total=Array.isArray(tasks)?tasks.length:null;
  const done=total===null?null:countDone(tasks);
  return {date,done,total,markedAttempts:attempts,
   status:total!==null
    ? (done===total&&total>0?"completed":"partial")
    :attempts>0?"answers-without-task-record":"no-saved-record"};
 });
 return {periodDays:30,from:dates[0],through:state.today,capturedAt,
  days,unverifiedDays:days.filter(d=>d.total===null).map(d=>d.date),
  // This is a coverage summary, not 30 invented task-completion receipts.
  note:"Includes all available saved original-day tasks and formal answers. A day without a dated task record is marked unverified, not completed."};
}
/**
 * Read a fresh snapshot after the optional IndexedDB journal has settled.
 * Returns a JSON string that can be imported by the existing Scholar importer.
 * Fresh changes during snapshot preparation cause a retry, not a stale export.
 */
export async function prepareLatest30DayExport(getState,getBaseExport,options={}){
 const readJournal=options.readJournal||readMarkedAnswers;
 const storage=options.storage===undefined?
   (typeof localStorage==="undefined"?null:localStorage):options.storage;
 if(!options.readJournal)await globalThis.__luxAdmissionReplay
 const journal=await readJournal();
 // Tests may inject a journal; real exports must read the full protected
 // journal, not silently fall back to the 92-day ordinary replay.
 const readFirst=options.readFirstAnswers||(options.readJournal?options.readJournal:readProtectedFirstAnswers);
 const first=await readFirst();
 if(!Array.isArray(journal))throw Error("Could not verify saved answer journal.");
 for(let attempt=0;attempt<3;attempt++){
  const live=getState();
  if(!object(live)||!dayValid(live.today)||!backupDailyPlanReady(live))
   throw Error("Full 30-day export unavailable: today's ten Daily Tasks (V2) or eleven dated Daily Tasks (V3) are not ready.");
  if(options.isHydrated?.()===false)
   throw Error("Learning progress is still loading. Export was not started.");
  // Never flatten a pending admission into an already-awarded formal record.
  if(!options.readJournal){
   const awaiting=journal.filter(r=>r.awardIntent)
   if(awaiting.length)await globalThis.__luxPrimaryProgressCodec.confirmChecked(awaiting)
  }
  const before=snapshotKey(live);
  const base=JSON.parse(getBaseExport());
  const stored=persistedState(storage);
  const snapshot=mergeSnapshot(live,stored,journal);
  const protectedRows=combineProtectedFirstAnswers(live.formalAttemptLog,stored?.formalAttemptLog,journal,first);
  snapshot.formalAttemptLog=mergeProtectedIntoHistory(snapshot.formalAttemptLog,protectedRows);
  const capturedAt=new Date().toISOString();
  const manifest=thirtyDayManifest(snapshot,capturedAt);
  const file=includePetWalletBackup({...base,app:"lux-scholar-garden",version:10,
   exportedAt:capturedAt,
   state:safeCopy(snapshot),
   recent30Days:manifest,firstAnswerBackup:firstAnswerBackup(protectedRows)},storage);
  if(snapshot.publisherRev){
    file.publisher=await (await import('./first-answer-store-v2.js')).awardSnapshot(snapshot)
    delete file.publisherProofRequired
  }
  assertFullProgressBackup(file,live);
  // Snapshot must include every available journal receipt. No fragile
  // array-length check: distinct attemptId is the durable answer identity.
  const keys=new Set((file.state.formalAttemptLog||[]).map(e=>
   String(e?.attemptId||(e?.at+":"+e?.subject+":"+e?.questionId))));
  if(journal.some(e=>!keys.has(String(e?.attemptId||
      (e?.at+":"+e?.subject+":"+e?.questionId)))))
   throw Error("The exported answer history is incomplete.");
  const after=getState();
  // Do not produce a mixed-age Scholar/Pet backup if another tab changes MP.
  // Read-only: no Pet wallet writes, imports or award mutations.
  const latestWallet=includePetWalletBackup({app:"lux-scholar-garden"},storage).petWalletBackup;
  if(snapshotKey(after)!==before ||
     JSON.stringify(latestWallet)!==JSON.stringify(file.petWalletBackup))continue;
  const data=options.compact===true?JSON.stringify(file):JSON.stringify(file,null,2);
  const parsed=JSON.parse(data);
  if(parsed.recent30Days.days.length!==30||
     !backupDailyPlanReady(parsed.state)||
     parsed.recent30Days.through!==parsed.state.today)
   throw Error("The 30-day export failed validation.");
  return data;
 }
 throw Error("Learning progress changed while exporting. Please export again; no stale file was created.");
}
