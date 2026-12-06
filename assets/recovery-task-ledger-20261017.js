// Remain import-free: legacy Recovery QA and standalone repair tools load
// this isolated module through a data: URL (which cannot resolve imports).
// Keep these 10 IDs and four archived IDs aligned with the read-only
// daily-history-display-20261030.js projection.
const CORE_DAILY_TASK_IDS = new Set([
  'latin-vocab','french-vocab','latin-standard','y8-standard-a','y8-standard-b',
  'y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light'
]);
const ARCHIVED_OLD_DAILY_IDS = new Set([
  'study-session','year8-long-review','tend-garden','play-game'
]);
function onlyCanonicalTen(tasks,date) {
  if (date<'2026-10-24'||!Array.isArray(tasks)||tasks.length<=10)return false;
  const core=tasks.filter(t=>CORE_DAILY_TASK_IDS.has(t?.id));
  const extra=tasks.filter(t=>!CORE_DAILY_TASK_IDS.has(t?.id));
  return core.length===10 && new Set(core.map(t=>t.id)).size===10 &&
    extra.every(t=>ARCHIVED_OLD_DAILY_IDS.has(t?.id));
}
// Date-scoped recovery ledger for daily tasks. Does not mutate today's task list.
// This module is deliberately independent from React and localStorage so callers
// must submit actual verified answer events, not clicks or page visits.
const DAY_MS = 86400000;
export const RECOVERY_IDS = new Set([
  'mistake-review','study-session','french-vocab','latin-vocab',
  'adaptive-focus','year8-long-review','y8-practise','y8-mastery',
  'latin-standard','y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','y8-mastery-topup-a','y8-mastery-topup-b',
  'weakness-review','due-review','year9-light',
  'tend-garden','play-game'
]);
export function validDay(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day || '')) return false;
  const n=Date.parse(day+'T12:00:00Z');
  return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===day;
}
export function recoveryAge(today, date) {
  if (!validDay(today)||!validDay(date)) return null;
  return Math.round((Date.parse(today+'T12:00:00Z')-Date.parse(date+'T12:00:00Z'))/DAY_MS);
}
// 48-hour Recovery means the next two calendar dates only (age 1 or 2).
// It is not a rolling 48 elapsed hours from an arbitrary clock time.
// The additional five questions are extra practice on a prepared V3
// vocabulary plan or a released Maths plan. They do not raise the original
// credit target: vocabulary still completes at 20 older + 10 Year 9, and
// Maths still needs 10 first submissions with 9 correct. Other saved tasks
// still finish at their original remaining target. If the approved extra
// pool is short, that plan fails closed. No question is invented.
export function canRecover(today,date) {
  const n=recoveryAge(today,date);
  return n===1||n===2;
}
export function eligibleRecoveryTasks(state,date,today) {
  if(!canRecover(today,date)) return [];
  const row=state?.dailyLog?.[date];
  // An absent row is not evidence of the actual personalized assignments.
  // The UI must display a separate, explicitly labelled fallback plan.
  const tasks=Array.isArray(row?.tasks)?row.tasks:[];
  // The emergency iPad rescue archived four older Daily IDs alongside all
  // ten active tasks. Keep every row in storage, but do not assign fourteen
  // Recovery obligations for 28/29 October. Older-day legacy plans are intact.
  const canonical=onlyCanonicalTen(tasks,date);
  const coreIds=canonical?CORE_DAILY_TASK_IDS:null;
  return tasks.filter(t=>(!coreIds||coreIds.has(t.id))&&t?.dailyV3!==true&&RECOVERY_IDS.has(t?.id)&&Number(t?.target)>0)
    .map(t=>({...t,remaining:Math.max(0,Number(t.target)-Number(t.progress||0)),
      done:!!t.done||Number(t.progress||0)>=Number(t.target)}));
}
// Despite their labels, progression tasks can assign taught Year 9 topics.
// Use the missed day's persisted subject/topic, not a forced "Year 8" test.
export function matchesAssignedPracticeEvidence(entry,task,taskId){
 if(!task||!["y8-practise","y8-mastery","year8-long-review","latin-standard",
   "y8-standard-a","y8-standard-b","y8-mastery-a","y8-mastery-b","y8-mastery-topup-a","y8-mastery-topup-b",
   "weakness-review","due-review","year9-light"].includes(taskId)||
   !entry?.questionId||typeof entry.correct!=="boolean"||
   entry.formal===false||entry.repair===true||
   ["french-vocab","latin-vocab"].includes(entry.dailyTaskId)||
   ["french","latin"].includes(entry.dailyVocab))return false;
 // Never assign a question explicitly marked for one Recovery card to a
 // second card just because its subject/topic happens to be the same.
 // Untagged legacy answers retain the strict original subject+topic check.
 if(entry.dailyTaskId&&entry.dailyTaskId!==taskId)return false;
 const href=String(task.href||"");
 const route=href.match(/^\/study\/(french|latin|biology|chemistry|physics)\/practise(?:\?|\/|$)/);
 let hrefSubject=route?.[1]||null,hrefTopic=null,hrefYear=null;
 if(route)for(const item of (href.split("?")[1]||"").split("&")){
   const [key,value]=item.split("=");
   try{
     if(key==="topic")hrefTopic=decodeURIComponent(value||"");
     if(key==="year")hrefYear=Number(value);
   }catch{}
 }
 const subject=task.assignedSubject||task.reviewSubject||hrefSubject;
 const topic=task.assignedTopic||task.reviewTopic||hrefTopic;
 if(entry.dailyTaskId===taskId){
  // This session was opened for this exact task. Credit it even when the
  // question topic string does not match the saved assignment: that mismatch
  // was dropping finished 10/10 Recovery sessions.
  if(subject&&entry.subject&&entry.subject!==subject)return false;
  return true;
 }
 if(subject&&entry.subject!==subject)return false;
 if(topic&&entry.topicId!==topic)return false;
 // A pinned topic is conclusive even if the old attempt metadata assigned
 // its year incorrectly during a Year 8-to-Year 9 progression.
 if(topic)return true;
 const expectedYear=Number(task.assignedYear||task.reviewYear||hrefYear)||null;
 if(expectedYear&&Number(entry.year)!==expectedYear)return false;
 // Without a specific original topic, only answers explicitly linked to
 // this task are safe to credit. Never guess from a generic quiz.
 return entry.dailyTaskId===taskId;
}
// Count distinct correct base questions, not taps, retries or incorrectly marked answers.
export function recoveryCorrectCount(items){
 const correctIds=new Set();
 for(const [id,ok] of Object.entries(items||{}))
   if(ok===true)correctIds.add(String(id).split('@')[0]);
 return correctIds.size;
}
export function recordRecoveryAnswer(state,{today,date,taskId,questionId,correct,minimumCorrect}) {
  if(!canRecover(today,date)||!RECOVERY_IDS.has(taskId)||
     !questionId||typeof correct!=='boolean') return {state,accepted:false,completed:false};
  const day=state?.dailyLog?.[date];
  const task=day?.tasks?.find(t=>t.id===taskId);
  // No historical task means no automatic credit: recover assignment first.
  if(!task||task.dailyV3===true||Number(task.target)<=0||task.done||Number(task.progress)>=Number(task.target))
    return {state,accepted:false,completed:false};
  const all=state.recoveryTaskByDay||{},forDay=all[date]||{},old=forDay[taskId]||{};
  const baseline=Math.max(0,Math.min(Number(task.target),Number(old.originalCount??task.progress)||0));
  const required=Math.max(1,Number(old.totalNeeded)||Number(minimumCorrect)||Number(task.target)-baseline);
  const items={...(old.items||{})};
  const baseId=String(questionId).split('@')[0];
  // A wrong answer may be reviewed, but it must never earn a completion credit.
  items[baseId]=correct===true||items[baseId]===true;
  const count=recoveryCorrectCount(items);
  const completed=count>=required;
  const proof={...old,items,originalCount:baseline,totalNeeded:required,completed};
  const patch={...state,recoveryTaskByDay:{...all,[date]:{...forDay,[taskId]:proof}}};
  // Persist partial, genuinely marked activity progress on the ORIGINAL date,
  // rather than displaying 0 until the entire 4/10-question target is reached.
  const progress=Math.min(Number(task.target),baseline+count);
  const tasks=day.tasks.map(t=>t.id===taskId
    ? {...t,progress:Math.max(Number(t.progress)||0,progress),done:completed,
       ...(completed?{recovered:true}:{})}
    :t);
  const done=tasks.filter(t=>t.done||Number(t.progress)>=Number(t.target)).length;
  patch.dailyLog={...(state.dailyLog||{}),[date]:{
    ...day,tasks,done,total:tasks.length,complete:done===tasks.length
  }};
  // XP deliberately omitted. Reward dispatcher may award only after an
  // idempotent recoveryAwarded key has been persisted with proof.
  return {state:patch,accepted:true,completed,newlyCompleted:completed};
}

export function reconcileRecoveredTaskHistory(state, existingLog) {
  let log=existingLog||{};
  for(const [date,proofs] of Object.entries(state?.recoveryTaskByDay||{})){
    if(!validDay(date))continue;
    let row=log[date];
    const countProof=(id,proof)=>recoveryCorrectCount(proof?.items);
    if(!row||!Array.isArray(row.tasks)||!row.tasks.length){
      // Reconstruct a full, plainly labelled fallback only from real dated
      // answer evidence, including partially finished Recovery sessions.
      if(!Object.entries(proofs||{}).some(([id,p])=>
          RECOVERY_IDS.has(id)&&(p?.completed===true||countProof(id,p)>0)))continue;
      if(date>='2026-10-19')continue; // Missing plan is not evidence of old tasks.
      const tasks=UNOPENED_FALLBACK_TASKS.map(([id,title,target])=>({
        id,title,target,progress:0,done:false,recoveryFallback:true
      }));
      row={date,tasks,done:0,total:tasks.length,complete:false,recoveryFallback:true};
      log={...log,[date]:row};
    }
    // Earlier recovery builds synthesized a ONE-task row for completed
    // French vocabulary. Once that placeholder existed, the remaining five
    // genuine recovery proofs were ignored, and Daily Record showed 1/1
    // instead of the saved six completions out of ten.
    // Only expand an unmistakably synthetic vocab-only historical row when
    // independent dated recovery proofs exist for other task categories.
    const rowTasks=Array.isArray(row.tasks)?row.tasks:[];
    const hasOtherProof=Object.entries(proofs||{}).some(([id,proof])=>
      RECOVERY_IDS.has(id) && id!=="french-vocab" && id!=="latin-vocab" &&
      (proof?.completed===true||countProof(id,proof)>0));
    const syntheticVocabOnly=rowTasks.length>0 && rowTasks.length<=2 &&
      rowTasks.every(t=>t.id==="french-vocab"||t.id==="latin-vocab");
    if(syntheticVocabOnly&&hasOtherProof&&date<'2026-10-19'){
      const originals=new Map(rowTasks.map(t=>[t.id,t]));
      const rebuilt=UNOPENED_FALLBACK_TASKS.map(([id,title,target])=>
        originals.get(id)||{id,title,target,progress:0,done:false,
          recoveryFallback:true});
      row={...row,tasks:rebuilt,done:0,total:rebuilt.length,complete:false,
        recoveryFallback:true,recoveryRebuiltFromProof:true};
      log={...log,[date]:row};
    }
    let changed=false;
    const tasks=row.tasks.map(task=>{
      const proof=proofs?.[task.id];
      if(!proof||task.dailyV3===true||!RECOVERY_IDS.has(task.id)||task.done||
          Number(task.progress)>=Number(task.target))return task;
      const target=Math.max(1,Number(task.target)||1);
      const initial=Math.max(0,Number(proof.originalCount??task.progress)||0);
      const attempts=countProof(task.id,proof);
      // A prior verified Recovery completion may have been saved before its
       // dailyLog commit (notably iPad quota errors). Restore that receipt
       // only when marked question evidence still exists; never grant credit
       // from a bare completed flag without answers.
       const verifiedComplete=proof.completed===true&&attempts>0;
       const progress=verifiedComplete?target:
         Math.min(target,Math.max(Number(task.progress)||0,initial+attempts));
      if(progress<=Number(task.progress||0))return task;
      changed=true;
      const done=progress>=target;
      return {...task,progress,done,...(done?{recovered:true}:{})};
    });
    if(!changed)continue;
    const done=tasks.filter(t=>t.done||Number(t.progress)>=Number(t.target)).length;
    log={...log,[date]:{...row,tasks,done,total:tasks.length,complete:done===tasks.length}};
  }
  return log;
}

export const UNOPENED_FALLBACK_TASKS = Object.freeze([
  ['mistake-review','Previous mistakes',1],
  ['study-session','Focused study',10],
  ['french-vocab','Year 7–8 French vocab',30],
  ['latin-vocab','Year 7–8 Latin vocab',30],
  ['adaptive-focus','Subject focus',4],
  ['year8-long-review','Year 8 practice + mastery',25],
  ['y8-practise','Foundation practice',10],
  ['y8-mastery','Mastery review',25],
  ['tend-garden','Water your plants',1],
  ['play-game','Play a quick game',1]
]);
// A fallback is a new recoverable plan, not a claim that this was assigned
// on the unopened day. Do not overwrite a partial or complete historical log.
// Must equal V3_START_DATE in daily-tasks-v3-20261122.js (asserted by the V3 contract test).
export const V3_RECOVERY_START='2026-12-06';
// Until durable V3 Recovery has passed acceptance, prevent stale/deep links
// from launching a legacy quiz. A genuinely saved V2 plan remains eligible
// even on the cutover date; unknown or mixed-version history fails closed.
export function v3RecoveryPending(history,date){
 if(!validDay(date)||date<V3_RECOVERY_START)return false;
 const tasks=history?.[date]?.tasks;
 return !Array.isArray(tasks)||!tasks.length||tasks.some(t=>t?.dailyV3===true);
}

export function prepareUnopenedRecovery(state,date,today,assignedFallback=null) {
  if(!canRecover(today,date)) return {state,created:false,reason:'outside-window'};
  if(Object.prototype.hasOwnProperty.call(state?.dailyLog||{},date))
    return {state,created:false,reason:'existing-history'};
  // No legacy substitute for unopened V3 dates until their recovery scorer passes QA.
  if(date>=V3_RECOVERY_START)return {state,created:false,reason:'v3-recovery-pending'};
  const v2=date>='2026-10-19';
  const canonical=v2&&Array.isArray(assignedFallback)&&
    [...CORE_DAILY_TASK_IDS].every(id=>assignedFallback.filter(t=>t.id===id).length===1)&&
    new Set(assignedFallback.map(t=>t.id)).size===assignedFallback.length&&
    assignedFallback.every(t=>CORE_DAILY_TASK_IDS.has(t.id)||['y8-mastery-topup-a','y8-mastery-topup-b'].includes(t.id))&&
    assignedFallback.every(t=>Number(t.target)>0&&(t.id.endsWith('-vocab')||t.assignedSubject&&t.assignedTopic));
  if(v2&&!canonical)return {state,created:false,reason:'catalog-or-plan-unavailable'};
  const tasks=canonical
    ?assignedFallback.map(t=>({...t,planDate:date,progress:0,done:false,recoveryFallback:true}))
    :UNOPENED_FALLBACK_TASKS.map(([id,title,target])=>({
      id,title,target,progress:0,done:false,recoveryFallback:true
    }));
  const log={date,tasks,done:0,total:tasks.length,complete:false,recoveryFallback:true};
  return {
    state:{...state,dailyLog:{...(state.dailyLog||{}),[date]:log}},
    created:true,reason:'unopened-fallback'
  };
}
