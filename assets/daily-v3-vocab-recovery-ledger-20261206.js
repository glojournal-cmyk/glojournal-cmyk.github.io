import {activeDailyDraftQuestions} from './recovery-cross-plan-reservations-20261206.js?runtime=a168202701010001';
import {fail,planKey as key,savePlan,projectCompletion} from './recovery-core.js?runtime=a168202701010001';
import * as recoveryClock from './recovery-policy.js';
// V3 vocabulary Recovery: fixed lexical allocation from the actual Daily
// selector pool. Keep 20 older + 10 taught Year 9 credits independent.
// This module is not yet a learner-facing route or a Daily credit writer.
import {evaluateV3VocabularyRecovery} from './daily-v3-recovery-evidence-candidate.js?runtime=a168202701010001';
import {DAILY_ELIGIBILITY_VERSION,vocabularyIdentity} from './daily-eligibility-20261230.js';
export const V3_VOCAB_RECOVERY_KEY='lux-v3-vocab-recovery-plans-v1';
// Preview through the same allocator used by the write path. A projected
// Recovery set protects both age quotas while today's vocabulary is chosen.
export function protectPendingVocabulary({state,today,subject,pool,storage,now,drafts},held){
 if(!held.ready)return held;
 const plans=read(storage);
 if(!plans)return {...held,ready:false};
 const simulated={...plans};
 const snapshot={getItem:name=>name===V3_VOCAB_RECOVERY_KEY?JSON.stringify(simulated):storage.getItem(name)};
 for(const date of recoveryClock.datesFor(today).sort()){
  const k=key(date,subject);
  const task=state.dailyLog?.[date]?.tasks?.find(t=>t.id===subject+'-vocab');
  if(!task?.dailyV3||task.done||task.supplyBlocked||Object.hasOwn(simulated,k))continue;
  const result=prepareV3VocabRecovery({state,date,today,subject,pool,storage:snapshot,now,drafts,preview:true});
  if(!result.eligible)continue;
  simulated[k]=result.record;
  for(const q of result.record.items){held.ids.add(q.questionId);held.vocab.add(q.concept)}
 }
 return held;
}
const quotaFailure=error=>error?.name==='QuotaExceededError'||error?.name==='NS_ERROR_DOM_QUOTA_REACHED';
// Reacquire lock and rerun allocation/validation; never replay stale payload.
export async function retryV3VocabPlanWrite(action,withLock,reclaim){
 const result=await withLock(action);
 if(!result?.quotaExceeded)return result;
 let removed=0;
 try{removed=await reclaim()}catch{}
 return removed>0?withLock(action):result;
}
const dayOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const age=(a,b)=>dayOk(a)&&dayOk(b)?(Date.parse(a+'T12:00:00Z')-Date.parse(b+'T12:00:00Z'))/86400000:NaN;
const londonDay=at=>{
 if(typeof at!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(at)||!Number.isFinite(Date.parse(at)))return null;
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(at)).map(x=>[x.type,x.value]));
 return [p.year,p.month,p.day].join('-');
};
const idOf=e=>String(e?.questionId||'').split('@')[0];
const clone=x=>JSON.parse(JSON.stringify(x));
function read(storage){
 try{const raw=storage.getItem(V3_VOCAB_RECOVERY_KEY),data=raw===null?{}:JSON.parse(raw);
  return data&&typeof data==='object'&&!Array.isArray(data)?data:null;
 }catch{return null}
}
function original(input,proofAt){
 const {state={},date}=input;
 return evaluateV3VocabularyRecovery({...input,state:{...state,formalAttemptLog:(state.formalAttemptLog||[]).filter(e=>e?.day===date&&!e.recoveryFor)}},proofAt);
}
// Keep the full selector pool for historical proof, but allocate only
// questions that the actual Recovery player can render and mark.
export function renderableVocabRecoveryQuestion(q){
 return !!q&&['typed_exact','typed_equivalent','controlled_translation'].includes(q.format)&&
  q.formal!==false&&q.status!=='preview'&&q.status!=='disabled'&&!q._repair&&
  !q.answer?.reviewOnly&&!q.answer?.practiceFeedbackOnly&&
  Array.isArray(q.answer?.accepted)&&q.answer.accepted.length>0&&
  typeof q.prompt==='string'&&q.prompt.trim().length>0&&
  Object.entries(q.stimulus||{}).every(([k,value])=>['text','direction'].includes(k)||value==null||value==='');
}
const allocatable=p=>!Object.hasOwn(p,'question')||renderableVocabRecoveryQuestion(p.question);
const pin=p=>({questionId:p.questionId,concept:p.concept,topicId:p.topicId,year:Number(p.year),direction:p.direction||p.question?.stimulus?.direction||null});
// Both allocations consume the same taught words. Reserve the outstanding
// distinct Daily quota before Recovery takes fresh words from that age band.
// Older journal rows may have a lexical alias for a question. The current
// bank identity and any saved lexical identity must agree across reservations.
function addEncounterConcepts(set,e,byId){
 const bank=byId.get(idOf(e));
 if(bank?.concept)set.add(bank.concept);
 if(e.vocabConcept)set.add(e.vocabConcept);
}
function reserveDailyPins(state,today,subject,byId,exclusive){
 for(const t of state.daily||[]){
  if(t.planDate!==today||!t.dailyV3||t.id===subject+'-vocab')continue;
  const part=t.languageSplit?.[subject]||(t.assignedSubject===subject?t:null);
  if(!part)continue;
  if(part.approvedQuestionIds?.length){
   for(const id of part.approvedQuestionIds)addEncounterConcepts(exclusive,{questionId:id},byId);
  }else if(part.assignedTopic){
   // Adaptive Daily sets have a locked topic before exact question IDs are
   // selected. Keep that source available to the issued assignment.
   for(const q of byId.values())if(q.topicId===part.assignedTopic)exclusive.add(q.concept);
  }
 }
}
function reservedVocabularyDraft({state={},today,subject,drafts=[]},byId){
 const concepts=new Set();
 for(const q of activeDailyDraftQuestions(state,today,{drafts,taskId:subject+'-vocab'})){
  const pinned=byId.get(idOf({questionId:q.id}));
  if(pinned?.concept)concepts.add(pinned.concept);
 }
 return concepts;
}
function dailyQuota({state={},today,subject,pool},protectedDraft){
 const task=state.daily?.find(t=>t?.planDate===today&&t.id===subject+'-vocab'&&t.dailyV3&&t.vocabSplit);
 const quota={8:0,9:0};
 if(!task||task.done||task.supplyBlocked)return quota;
 const words=new Map(pool.map(q=>[q.concept,Number(q.year)]));
 const row=state.dailyVocabByDay?.[today]?.[subject]||{},credits=new Set();
 for(const [id,ok] of Object.entries(row.items||{}))if(ok===true)credits.add(row.conceptByQuestion?.[id]||pool.find(q=>q.questionId===id)?.concept);
 for(const [c,ok] of Object.entries(row.splitConcepts||{}))if(ok===true)credits.add(c);
 for(const e of state.formalAttemptLog||[]){
  if(e?.day===today&&e.subject===subject&&e.dailyTaskId===task.id&&e.dailyVocab===subject&&e.formal===true&&e.correct===true&&
    !e.repair&&!e.recoveryFor&&!e.assisted&&!e.hintUsed&&!e.scaffolded)credits.add(e.vocabConcept);
 }
 quota[8]=20;quota[9]=10;
 for(const c of new Set([...credits,...protectedDraft])){const year=words.get(c);if(quota[year]>0)quota[year]--}
 return quota;
}
function repeatSlot(questionId,occupied){
 let n=2;
 while(occupied.has(questionId+'#'+n))n++;
 return {slotId:questionId+'#'+n,presentation:n};
}
const samePin=(a,b)=>a.questionId===b.questionId&&a.concept===b.concept&&a.topicId===b.topicId&&Number(a.year)===Number(b.year);
function allocateLanguageVocabulary({pool,subject,credited,previous=[],needed,extraCount,allocatedAt}){
 const byConcept=new Map();
 for(const row of pool){
  const id=vocabularyIdentity(subject,row.concept);
  if(!id||!allocatable(row))continue;
  const variants=byConcept.get(id)||[];
  variants.push(row);byConcept.set(id,variants);
 }
 const available=[...byConcept].filter(([id])=>!credited.has(id));
 if(available.length<needed||(!byConcept.size&&extraCount>0))return null;
 // Sample concepts before variants so words with several directions or
 // editions receive the same chance of appearing as other words.
 for(let index=available.length-1;index>0;index--){
  const other=Math.floor(Math.random()*(index+1));
  [available[index],available[other]]=[available[other],available[index]];
 }
 const occupied=new Set(previous.map(row=>row.slotId||row.questionId)),items=[];
 const add=(variants,purpose)=>{
  const chosen=variants.find(row=>!occupied.has(row.questionId))||variants[0];
  const presentation=occupied.has(chosen.questionId)?repeatSlot(chosen.questionId,occupied):{slotId:chosen.questionId,presentation:1};
  occupied.add(presentation.slotId);
  items.push({...pin(chosen),...presentation,purpose,repeated:presentation.presentation>1,...(allocatedAt?{allocatedAt}:{})});
 };
 for(const [,variants] of available.slice(0,needed))add(variants,'missing-credit');
 const extras=[...available.slice(needed),...byConcept];
 for(let index=0;index<extraCount;index++)add(extras[index%extras.length][1],'extra-practice');
 return items;
}
function validate(record,input,proofAt){
 try{
  const {state={},date,today,subject,pool}=input,proof=original(input,proofAt);
  if(!proof.eligible)return fail(proof.reason);
  if(!record||record.version!==1||record.date!==date||record.subject!==subject||
     !recoveryClock.inWindow(record.createdOn,date,record.createdAt)||record.createdOn>today||londonDay(record.createdAt)!==record.createdOn||
     record.originalCorrect!==proof.originalCorrect||record.originalOlder!==proof.older||record.originalNewer!==proof.newer||
     (record.eligibilityVersion===DAILY_ELIGIBILITY_VERSION)!==!!proof.languageOnly||
     JSON.stringify(record.originalConcepts)!==JSON.stringify(proof.originalConcepts))return fail('original-vocab-baseline-changed');
  const extraCount=record.extraItems??5;
  const needed=proof.languageOnly?proof.remaining:proof.remainingOlder+proof.remainingNewer;
  if(![5,recoveryClock.extras(date)].includes(extraCount)||!Array.isArray(record.items)||record.items.length<needed+extraCount)return fail('invalid-saved-vocab-plan');
  const initial=record.items.slice(0,needed+extraCount),retries=record.items.slice(initial.length);
  if(initial.some(q=>q?.allocatedAt!==undefined)||retries.some(q=>!q||!recoveryClock.inWindow(londonDay(q.allocatedAt),date,q.allocatedAt)||
    londonDay(q.allocatedAt)>today||Date.parse(q.allocatedAt)<Date.parse(record.createdAt)))return fail('invalid-retry-allocation-time');
  const concepts=new Set(),ids=new Set(),slots=new Set(),originals=new Set(proof.originalConcepts);
  const pins=new Map(pool.map(p=>[p.questionId,p]));
  for(const q of record.items){
   const slot=q.slotId||q.questionId;
   if(!q||!pins.has(q.questionId)||!samePin(q,pins.get(q.questionId))||!allocatable(pins.get(q.questionId))||
      slots.has(slot)||!['missing-credit','extra-practice'].includes(q.purpose))return fail('invalid-saved-vocab-item');
   if(proof.languageOnly){
    const identity=vocabularyIdentity(subject,q.concept);
    if(!identity||(q.purpose==='missing-credit'&&originals.has(identity)))return fail('invalid-saved-vocab-item');
   }else if(!q.repeated&&(originals.has(q.concept)||concepts.has(q.concept)||ids.has(q.questionId)))return fail('invalid-saved-vocab-item');
   slots.add(slot);
   if(!q.repeated){concepts.add(q.concept);ids.add(q.questionId)}
  }
  const initialCredits=initial.filter(q=>q.purpose==='missing-credit');
  if(proof.languageOnly&&(initialCredits.length!==needed||new Set(initialCredits.map(q=>vocabularyIdentity(subject,q.concept))).size!==needed))return fail('invalid-saved-vocab-credits');
  if((!proof.languageOnly&&(initial.filter(q=>q.purpose==='missing-credit'&&q.year===8).length!==proof.remainingOlder||
     initial.filter(q=>q.purpose==='missing-credit'&&q.year===9).length!==proof.remainingNewer))||
     initial.filter(q=>q.purpose==='extra-practice').length!==extraCount)return fail('invalid-saved-vocab-quota');
  return {eligible:true,record:clone(record)};
 }catch{return fail('invalid-saved-vocab-plan')}
}
export function prepareV3VocabRecovery(input={}){
 const {state={},date,today,subject,pool,storage,now}=input;
 if(!recoveryClock.inWindow(today,date,now)||londonDay(now)!==today)return fail('outside-window');
 const all=read(storage);if(!all)return fail('vocab-plan-storage-unavailable');
 const k=key(date,subject);
 if(Object.hasOwn(all,k))return validate(all[k],input);
 const proof=original(input);if(!proof.eligible)return fail(proof.reason);
 if(proof.complete)return fail('already-complete');
 const journal=state.formalAttemptLog||[],taskId=subject+'-vocab';
 if(journal.some(e=>e?.recoveryFor===date&&e.dailyTaskId===taskId&&e.formal===true&&!e.repair))return fail('existing-recovery-requires-saved-plan');
 if(proof.languageOnly){
  const extraCount=recoveryClock.extras(date);
  const items=allocateLanguageVocabulary({pool,subject,credited:new Set(proof.originalConcepts),needed:proof.remaining,extraCount});
  if(!items)return fail('insufficient-distinct-vocabulary');
  const record={version:1,eligibilityVersion:DAILY_ELIGIBILITY_VERSION,extraItems:extraCount,date,subject,
   createdOn:today,createdAt:now,originalCorrect:proof.originalCorrect,originalConcepts:proof.originalConcepts,items};
  const checked=validate(record,input);
  if(!checked.eligible||input.preview===true)return checked;
  return savePlan({storage,read,name:V3_VOCAB_RECOVERY_KEY,prior:all,key:k,record,error:'vocab-plan',quota:true})||checked;
 }
 const used=new Set(proof.originalConcepts),exclusive=new Set();
 const byId=new Map(pool.map(p=>[p.questionId,p]));
 // Reserve all lexical encounters within the original day and subsequent
 // recovery window, including reverse translations, wrong marks and
 // original split-ledger credits. Ordinary spaced review before that day
 // is allowed; it must not permanently exhaust a vocabulary curriculum.
 for(const e of journal){
  if(e?.subject!==subject||e.formal!==true||e.repair===true||e.day<date||e.day>today||londonDay(e.at)!==e.day)continue;
  addEncounterConcepts(used,e,byId);
  if(e.day!==date&&e.recoveryFor!==date)addEncounterConcepts(exclusive,e,byId);
 }
 for(const [d,rows] of Object.entries(state.dailyVocabByDay||{})){
  if(d<date||d>today)continue;
  for(const [concept,correct] of Object.entries(rows?.[subject]?.splitConcepts||{}))if(correct===true){
   used.add(concept);if(d!==date)exclusive.add(concept);
  }
 }
 for(const p of Object.values(all)){
  if(p?.subject!==subject||!dayOk(p.date)||!recoveryClock.intersects(p.date,date)||!Array.isArray(p.items))continue;
  for(const q of p.items)if(q?.concept){used.add(q.concept);exclusive.add(q.concept)}
 }
 const draft=reservedVocabularyDraft(input,byId);
 for(const c of draft)exclusive.add(c);
 const available={8:[],9:[]},added=new Set();
 reserveDailyPins(state,today,subject,byId,exclusive);
 for(const q of pool){
  if(used.has(q.concept)||exclusive.has(q.concept)||added.has(q.concept)||!allocatable(q))continue;
  added.add(q.concept);available[Number(q.year)].push(pin(q));
 }
 const items=[],occupied=new Set(),daily=dailyQuota(input,draft);
 const reusePool={8:[],9:[]};
 for(const q of pool)if(allocatable(q)&&[8,9].includes(Number(q.year)))reusePool[Number(q.year)].push(pin(q));
 const takeFresh=(year,purpose)=>{
  if(available[year].length<=daily[year])return false;
  const q=available[year].shift();occupied.add(q.questionId);
  items.push({...q,purpose,repeated:false,presentation:1,slotId:q.questionId});return true;
 };
 const takeRepeat=(year,purpose)=>{
  // A separate Recovery presentation may use a word already owned by this
  // allocation. It must not draw from the distinct Daily quota.
  const owned=new Set([...proof.originalConcepts,...items.map(q=>q.concept)]);
  const preferred=reusePool[year].filter(q=>!exclusive.has(q.concept)),ownedPreferred=preferred.filter(q=>owned.has(q.concept));
  const bank=daily[year]>0&&ownedPreferred.length?ownedPreferred:preferred.length?preferred:reusePool[year];
  if(!bank.length)return false;
  const last=items[items.length-1];
  const choice=bank.find(q=>q.questionId!==last?.questionId&&!(last&&q.concept===last.concept&&q.direction&&last.direction&&q.direction!==last.direction))||bank[0];
  const repeat=repeatSlot(choice.questionId,occupied);
  occupied.add(repeat.slotId);
  items.push({...choice,purpose,repeated:true,...repeat});
  return true;
 };
 const take=(year,purpose)=>takeFresh(year,purpose)||takeRepeat(year,purpose);
 for(const [year,remaining] of [[8,proof.remainingOlder],[9,proof.remainingNewer]]){
  for(let i=0;i<remaining;i++)if(!take(year,'missing-credit'))return fail('insufficient-year-'+year+'-approved-vocab');
 }
 for(const year of [8,9,8,9,8].slice(0,recoveryClock.extras(date)))if(!take(year,'extra-practice')&&!take(year===8?9:8,'extra-practice'))return fail('insufficient-five-extra-vocab');
 const record={version:1,...(recoveryClock.extras(date)===0?{extraItems:0}:{}),date,subject,createdOn:today,createdAt:now,originalCorrect:proof.originalCorrect,
  originalOlder:proof.older,originalNewer:proof.newer,originalConcepts:proof.originalConcepts,items};
 const checked=validate(record,input);if(!checked.eligible)return checked;
 if(input.preview===true)return checked;
 const error=savePlan({storage,read,name:V3_VOCAB_RECOVERY_KEY,prior:all,key:k,record:record,error:'vocab-plan',quota:true});
 if(error)return error;
 return checked;
}
export function scoreV3VocabRecovery(input={}){
 return scoreEvidence(input);
}
// Only history projection can use an issued plan after closing. Allocation,
// submitting and retrying still require the current clock to be in range.
function scoreEvidence(input,historyOnly=false){
 const {state={},date,today,subject,storage,pool}=input;
 const open=recoveryClock.inWindow(today,date);
 if(!open&&(!historyOnly||!dayOk(date)||!dayOk(today)||date>=today||recoveryClock.relief(date)?.action==='exempt'||Date.now()<recoveryClock.expiry(date)))return fail('outside-window');
 const all=read(storage);if(!all)return fail('vocab-plan-storage-unavailable');
 const recordAtIssue=all[key(date,subject)];
 if(!open&&!recordAtIssue?.createdAt)return fail('missing-issued-proof');
 const checked=validate(recordAtIssue,input,open?undefined:recordAtIssue.createdAt);if(!checked.eligible)return checked;
 const record=checked.record,taskId=subject+'-vocab',pins=new Map(record.items.map(q=>[q.slotId||q.questionId,q])),
  byId=new Map(pool.map(q=>[q.questionId,q])),first=new Map(),slots=new Map();
 const languageOnly=record.eligibilityVersion===DAILY_ELIGIBILITY_VERSION;
 for(const e of state.formalAttemptLog||[]){
  if(e?.subject!==subject||e.formal!==true||e.repair===true||!recoveryClock.inWindow(e.day,date,e.at)||e.day>today||londonDay(e.at)!==e.day||Date.parse(e.at)<Date.parse(record.createdAt))continue;
  const p=byId.get(idOf(e));if(!p)continue;
  if(e.dailyTaskId!==taskId||e.recoveryFor!==date)continue;
  if(e.slotId!=null&&!pins.has(e.slotId))continue;
  const slot=e.slotId||null;
  const q=slot?pins.get(slot):record.items.find(item=>!item.repeated&&item.questionId===idOf(e)&&item.concept===p.concept);
  if(!q||idOf(e)!==q.questionId||e.topicId!==q.topicId||e.vocabConcept!==q.concept||Number(e.year)!==q.year||typeof e.correct!=='boolean'||!e.attemptId||Date.parse(e.at)<Date.parse(q.allocatedAt||record.createdAt))continue;
  // Legacy opaque identifiers predate pinned attempts. Never reinterpret
  // an explicitly scoped receipt as another date, task or presentation.
  if(typeof e.attemptId!=='string'||(e.attemptId.startsWith('v3-pinned-recovery:')&&
    e.attemptId!==['v3-pinned-recovery',date,taskId,q.slotId||q.questionId].join(':')))continue;
  const independent=e.assisted!==true&&e.hintUsed!==true&&e.scaffolded!==true;
  const mark={time:Date.parse(e.at),correct:e.correct===true&&independent,independent,id:e.attemptId};
  const bucket=languageOnly||q.repeated?slots:first,key=languageOnly||q.repeated?q.slotId:q.concept;
  const prior=bucket.get(key);
  if(!prior||mark.time<prior.time)bucket.set(key,mark);
  else if(mark.time===prior.time&&(mark.id!==prior.id||mark.correct!==prior.correct||mark.independent!==prior.independent))
   bucket.set(key,{time:mark.time,correct:false,independent:false,id:null});
 }
 const marked=q=>languageOnly||q.repeated?slots.get(q.slotId):first.get(q.concept);
 const credits=year=>record.items.filter(q=>q.year===year&&q.purpose==='missing-credit'&&marked(q)?.correct).length;
 const older=Math.min(20,record.originalOlder+credits(8)),newer=Math.min(10,record.originalNewer+credits(9));
 const extraSubmitted=Math.min(5,record.items.filter(q=>q.purpose==='extra-practice'&&marked(q)?.independent).length);
 const remainingItems=record.items.filter(q=>(q.purpose!=='extra-practice'||recoveryClock.extras(date))&&!marked(q)).map(q=>q.slotId||q.questionId);
 if(languageOnly){
  const credited=[...new Set(record.items.filter(q=>q.purpose==='missing-credit'&&marked(q)?.correct)
   .map(q=>vocabularyIdentity(subject,q.concept)))];
  const progress=Math.min(30,record.originalCorrect+credited.length);
  const complete=progress===30&&extraSubmitted>=recoveryClock.extras(date);
  return {eligible:true,record,credited,progress,extraSubmitted,remainingItems,complete,exhausted:!complete&&!remainingItems.length};
 }
 const complete=older===20&&newer===10&&extraSubmitted>=recoveryClock.extras(date);
 return {eligible:true,record,older,newer,progress:older+newer,extraSubmitted,remainingItems,complete,exhausted:!complete&&!remainingItems.length};
}

// Only commit once the dated vocabulary quota is proven. No changes to today's vocabulary split ledger or rewards.
export function reconcileV3VocabRecoveryHistory(input={}){
 const {state={},date,subject,history=state.dailyLog}=input;
 const row=history?.[date],taskId=subject+'-vocab';
 if(!Array.isArray(row?.tasks)||row.tasks.filter(t=>t.id===taskId).length!==1)return history;
 const task=row.tasks.find(t=>t.id===taskId);
 if(task.done===true)return history;
 const result=scoreEvidence({...input,state:{...state,dailyLog:history}},true);
 if(!result.eligible||!result.complete)return history;
 return projectCompletion(history,date,taskId,result,{target:30,original:result.record.originalCorrect,
  correct:30-result.record.originalCorrect,split:result.record.eligibilityVersion===DAILY_ELIGIBILITY_VERSION?undefined:{v3RecoveryOlder:20,v3RecoveryNewer:10}});
}

export function extendV3VocabRecovery(input={}){
 const {state={},date,today,subject,pool,storage,now}=input;
 if(!recoveryClock.inWindow(today,date,now)||londonDay(now)!==today)return fail('outside-window');
 const score=scoreV3VocabRecovery(input);if(!score.eligible)return score;
 if(score.complete)return fail('already-complete');
 if(!score.exhausted)return fail('finish-current-allocation-first');
 const all=read(storage);if(!all)return fail('vocab-plan-storage-unavailable');
 const record=score.record,owned=new Set([...record.originalConcepts,...record.items.map(q=>q.concept)]);
 if(record.eligibilityVersion===DAILY_ELIGIBILITY_VERSION){
  const additions=allocateLanguageVocabulary({pool,subject,credited:new Set([...record.originalConcepts,...score.credited]),
   previous:record.items,needed:30-score.progress,extraCount:Math.max(0,recoveryClock.extras(date)-score.extraSubmitted),allocatedAt:now});
  if(!additions)return fail('insufficient-distinct-vocabulary');
  const next={...record,items:[...record.items,...additions]},checked=validate(next,input);
  if(!checked.eligible)return checked;
  return savePlan({storage,read,name:V3_VOCAB_RECOVERY_KEY,prior:all,key:key(date,subject),record:next,error:'vocab-retry',quota:true})||{...checked,added:additions.length};
 }
 const used=new Set(owned),byId=new Map(pool.map(q=>[q.questionId,q])),draft=reservedVocabularyDraft(input,byId);
 const exclusive=new Set(draft),daily=dailyQuota(input,draft);
 for(const e of state.formalAttemptLog||[]){
  if(e?.subject!==subject||e.formal!==true||e.repair===true||e.day<date||e.day>today||londonDay(e.at)!==e.day)continue;
  addEncounterConcepts(used,e,byId);
  if(e.day!==date&&e.recoveryFor!==date)addEncounterConcepts(exclusive,e,byId);
 }
 for(const [d,rows] of Object.entries(state.dailyVocabByDay||{})){
  if(d<date||d>today)continue;
  for(const [c,ok] of Object.entries(rows?.[subject]?.splitConcepts||{}))if(ok===true){used.add(c);if(d!==date)exclusive.add(c)}
 }
 for(const other of Object.values(all)){
  if(other?.subject!==subject||!dayOk(other.date)||!recoveryClock.intersects(other.date,date))continue;
  for(const q of other.items||[])if(q?.concept){used.add(q.concept);if(other.date!==date)exclusive.add(q.concept)}
 }
 // As with initial allocation, exhaust fresh approved words first, then
 // allow separately identified repeat presentations rather than deadlocking.
 // The immutable first answer for every previous slot stays unchanged.
 const additions=[],occupied=new Set(record.items.map(q=>q.slotId||q.questionId));
 reserveDailyPins(state,today,subject,byId,exclusive);
 const correctConcepts=new Set(record.originalConcepts);
 for(const e of state.formalAttemptLog||[]){
  if(e?.subject===subject&&e.dailyTaskId===subject+'-vocab'&&e.recoveryFor===date&&e.correct===true&&
     e.formal===true&&!e.repair&&!e.assisted&&!e.hintUsed&&!e.scaffolded){
   const q=byId.get(idOf(e));if(q&&e.vocabConcept===q.concept)correctConcepts.add(q.concept);
  }
 }
 const take=(year,purpose)=>{
  const fresh=pool.filter(q=>Number(q.year)===year&&!used.has(q.concept)&&!exclusive.has(q.concept)&&allocatable(q)&&!occupied.has(q.questionId));
  if(new Set(fresh.map(q=>q.concept)).size>daily[year]){
   const q=fresh[0];used.add(q.concept);owned.add(q.concept);occupied.add(q.questionId);
   additions.push({...pin(q),purpose,allocatedAt:now});return true;
  }
  const last=additions.at(-1)||record.items.at(-1);
  const bank=pool.filter(q=>Number(q.year)===year&&allocatable(q));
  const preferred=bank.filter(q=>!exclusive.has(q.concept)),ownedPreferred=preferred.filter(q=>owned.has(q.concept));
  const eligible=daily[year]>0&&ownedPreferred.length?ownedPreferred:preferred.length?preferred:bank;
  const q=eligible.find(q=>!correctConcepts.has(q.concept)&&q.concept!==last?.concept)||
    eligible.find(q=>!correctConcepts.has(q.concept))||
    eligible.find(q=>q.concept!==last?.concept)||eligible[0];
  if(!q)return false;
  const repeat=repeatSlot(q.questionId,occupied);
  occupied.add(repeat.slotId);used.add(q.concept);
  additions.push({...pin(q),purpose,allocatedAt:now,repeated:true,...repeat});return true;
 };
 for(const [year,n] of [[8,20-score.older],[9,10-score.newer]])for(let i=0;i<n;i++)if(!take(year,'missing-credit'))return fail('insufficient-fresh-year-'+year+'-vocab');
 for(let i=score.extraSubmitted;i<recoveryClock.extras(date);i++)if(!take(i%2?9:8,'extra-practice')&&!take(i%2?8:9,'extra-practice'))return fail('insufficient-fresh-extra-vocab');
 const next={...record,items:[...record.items,...additions]},checked=validate(next,input);
 if(!checked.eligible)return checked;
 const error=savePlan({storage,read,name:V3_VOCAB_RECOVERY_KEY,prior:all,key:key(date,subject),record:next,error:'vocab-retry',quota:true});
 if(error)return error;
 return {...checked,added:additions.length};
}
