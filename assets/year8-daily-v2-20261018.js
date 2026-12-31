import {curriculumTopics,curriculumHref} from './daily-curriculum-20261004.js';
import {coveredTopic,masteryStage} from './mastery-v2-20261018.js';
import {dailyVocabTotal} from './daily-vocab-total-20261020.js?v=20261023-final-credit1&runtime=a165202612310001';
import {datedAssignmentEvidence} from './daily-dated-assignment-evidence-20261103.js';
import {latinDailyUncreditedConcepts} from './latin-daily-capacity-20261107.js';
import {canAssignVerifiedYear8Mastery,canAssignVerifiedYear8Standard} from './year8-mastery-source-capacity-20261103.js';
import {preflightYear8Task,year8CorrectQuestionIds} from './question-supply-preflight-20261111.js?runtime=a165202612310001';
import {V3_ACADEMIC_WHITELIST,year8SupplyGroups} from './academic-registry.js?runtime=a165202612310001';

const savedDatedMode=t=>{try{return new URL(t?.href,'https://scholar.invalid').searchParams.get('mode')}catch{return null}};

const rotation = ['physics','chemistry','biology','french'];
const subjects = ['latin','french','biology','chemistry','physics'];
const balancedTaskIds = new Set(['y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','y8-mastery-topup-a','y8-mastery-topup-b','year9-light']);
const label = {latin:'Latin',french:'French',biology:'Biology',chemistry:'Chemistry',physics:'Physics'};
const dayNumber = day => Math.floor((Date.parse(day+'T12:00:00Z')-Date.parse('2026-10-19T12:00:00Z'))/86400000);

// Subject balance looks back six days; preserve the logged assignments
// untouched. Vocabulary and compulsory Latin never count against the quota.
function recentSubjectExposure(state,today){
  const blank=()=>Object.fromEntries(subjects.map(s=>[s,0]));
  const counts={flex:blank(),standard:blank(),mastery:blank(),year9:blank()};
  const current=dayNumber(today);
  for(const [date,row] of Object.entries(state.dailyLog||{})){
    const age=current-dayNumber(date);
    if(!Number.isFinite(age)||age<1||age>6)continue;
    for(const task of row?.tasks||[]){
      if(!balancedTaskIds.has(task?.id))continue;
      const subject=task.assignedSubject||(typeof task.href==='string'?task.href.split('/')[2]:null);
      if(!subjects.includes(subject))continue;
      counts.flex[subject]++;
      const slot=task.id.startsWith('y8-standard-')?'standard':
        task.id.startsWith('y8-mastery-')?'mastery':'year9';
      counts[slot][subject]++;
    }
  }
  return counts;
}
// Stable tie-break by calendar date, with no randomness or persisted counters.
function cyclicRank(subject,order,today){
  const i=order.indexOf(subject);
  return i<0?order.length:
    (i-((dayNumber(today)%order.length)+order.length)%order.length+order.length)%order.length;
}
function balancedCompare(a,b,primary,secondary,order,today){
  return (primary[a.subject]||0)-(primary[b.subject]||0)||
    (secondary[a.subject]||0)-(secondary[b.subject]||0)||
    cyclicRank(a.subject,order,today)-cyclicRank(b.subject,order,today);
}

// Dated assignments, never inferred answer scores. Missing iPad coverage
// evidence must not repeatedly force the earliest Latin Stage in Standard,
// or make the fallback (not genuinely due) review choose Stage 1 every day.
function recentTopicExposure(state,today){
  const counts=new Map(),now=dayNumber(today);
  for(const [date,row] of Object.entries(state.dailyLog||{})){
    const age=now-dayNumber(date);
    if(!Number.isFinite(age)||age<1||age>6)continue;
    for(const t of row?.tasks||[]){
      if(!t?.assignedTopic||t.id==='latin-vocab'||t.id==='french-vocab')continue;
      const subject=t.assignedSubject||
        (typeof t.href==='string'?t.href.split('/')[2]:null);
      if(!subjects.includes(subject)||Number(t.assignedYear||8)!==8)continue;
      const old=counts.get(t.assignedTopic)||{count:0,lastAge:Infinity};
      counts.set(t.assignedTopic,{count:old.count+1,lastAge:Math.min(old.lastAge,age)});
    }
  }
  return counts;
}
function recentReviewSubjectExposure(state,today){
  const counts=Object.fromEntries(subjects.map(s=>[s,0])),now=dayNumber(today);
  for(const [date,row] of Object.entries(state.dailyLog||{})){
    const age=now-dayNumber(date);
    if(!Number.isFinite(age)||age<1||age>6)continue;
    for(const t of row?.tasks||[]){
      if(!['due-review','weakness-review'].includes(t?.id))continue;
      const subject=t.assignedSubject||
        (typeof t.href==='string'?t.href.split('/')[2]:null);
      if(subjects.includes(subject))counts[subject]++;
    }
  }
  return counts;
}

// Ten assignments, normally 165 answers: 60 vocab, 10 Latin, 20 Standard,
// two separate 20-question Mastery sets, 10 weakness, 10 due, 15 Year 9.
// Day 2/7 retention stays in Due Review; it never replaces daily Mastery A/B.
// On an existing in-flight date, preserve the originally scored five-question
// recall as a separate task and ADD a make-up 20-question Mastery assignment.
// Never turn five marked answers into a fake 20/20, or overwrite their receipt.
// October 23 was an IN-PROGRESS Daily day when its assignments were
// unintentionally regenerated. The student's before/after iPad screenshots
// independently establish these exact same-day task receipts. Restore only
// this one proven record, NOT historical question attempts or Mastered status.
// All new plans, beginning October 24, continue with two full Mastery 20 sets.
const OCT23_RESTORED_TASKS = [
  ['latin-standard','latin',8,'la-y8-stage-1-vocabulary','standard',10,10,false],
  ['y8-standard-a','biology',8,'bio-y8-food-tests','standard',10,10,false],
  ['y8-standard-b','biology',8,'bio-y8-digestion-absorption','standard',10,10,false],
  // The student's 23 October 17:55 JSON contains both original
  // Mastery tasks completed 20/20, not a five-answer recall. Preserve it.
  ['y8-mastery-a','latin',8,'la-y8-miscellaneous-words','mastery',20,20,false],
  ['y8-mastery-b','french',8,'fr-y8-s12-ks3-extension-irregular-verbs','mastery',20,20,false],
  ['weakness-review','latin',8,'la-y8-core-verbs','weak',10,10,false],
  ['due-review','latin',8,'la-y8-preposition-dictionary-entries','weak',10,10,false],
  ['year9-light','french',9,'fr-y9-u1-paris-travel','standard',15,15,false]
];
function restoreVerifiedOct23Daily(state,getCatalog){
  const date='2026-10-23';
  const rows=[...(Array.isArray(state.daily)?state.daily:[]),
    ...(state.dailyLog?.[date]?.tasks||[]),
    // Earlier versions archived the ORIGINAL completed task before
    // replacing its slot with a new 0/20. Archived dated evidence is valid
    // for restoration, but never create progress from the calendar alone.
    ...(state.dailyLog?.[date]?.preRestoreTasks||[])];
  const has=(id,min)=>rows.some(t=>t?.id===id&&Number(t.progress||0)>=min);
  // Limit the repair to the photographed, substantially completed plan.
  // Never give another device a completion from a calendar date alone.
  // Only this exact dated in-flight plan is eligible. The earlier
  // exported JSON verifies the two Mastery 20/20 receipts independently of
  // the later iPad screen that erroneously replaced them with 0/20.
  if(!has('french-vocab',29)||!has('latin-standard',10)||
     !has('y8-standard-a',10)||!has('y8-standard-b',10)||
     !has('weakness-review',10)||!has('due-review',5))return null;
  const byId=new Map((state.daily||[]).filter(t=>t.planDate===date).map(t=>[t.id,t]));
  const logged=state.dailyLog?.[date]?.tasks||[];
  const archived=state.dailyLog?.[date]?.preRestoreTasks||[];
  const linked=(id,topic)=>[byId.get(id),...logged.filter(t=>t.id===id),
    ...archived.filter(t=>t.id===id)]
    .filter(t=>t?.assignedTopic===topic);
  const vocab=subject=>{
    const id=subject+'-vocab',old=byId.get(id);
    const proven=subject==='french'?29:0;
    const count=Math.min(30,Math.max(proven,Number(dailyVocabTotal(state,subject,date).progress)||0,
      ...[old,...logged.filter(t=>t.id===id)].map(t=>Number(t?.progress)||0)));
    return {...old,id,title:label[subject]+' Vocab',
      detail:'30 vocabulary words: 27 Year 7–8 + 3 Year 9; no sentences.',
      href:`/study/${subject}/practise?daily=1&locked=1&year=8&mode=y8vocab&task=${id}`,
      target:30,progress:count,xp:15,requiredCorrect:30,planDate:date};
  };
  const restored=OCT23_RESTORED_TASKS.map(([id,subject,year,topicId,mode,target,receipt,masteryCheck])=>{
    const row=(getCatalog(subject,year)||[]).find(t=>t.topicId===topicId);
    const title=label[subject]+' · '+(row?.title||topicId);
    const matches=linked(id,topicId);
    const progress=Math.min(target,Math.max(receipt,...matches.map(t=>Number(t.progress)||0)));
    return {id,title,detail:'23 October · original completed Daily assignment',
      href:curriculumHref({subject,year,topicId},mode,id),target,progress,
      xp:mode==='mastery'?20:15,planDate:date,assignedSubject:subject,
      assignedTopic:topicId,assignedYear:year,assignedLabel:row?.title||topicId,
      masteryCheck,curriculumVersion:4,restoredOriginalDaily:true};
  });
  return [vocab('latin'),vocab('french'),...restored];
}
export function buildYear8DailyV2(state,getCatalog,learning={},reservations=null) {
  // Only Oct 23's already-proven receipts are frozen. Future dates always
  // follow the normal 20+20 Mastery policy, with retention kept separately.
  if(state.today==='2026-10-23'){
    const restored=restoreVerifiedOct23Daily(state,getCatalog);
    if(restored)return restored;
  }
  const today=state.today, previous=new Map((state.daily||[]).filter(t=>t.planDate===today).map(t=>[t.id,t]));
  // Read-only learner preflight: count distinct UNcredited Year 8 source concepts.
  // Lifetime: this single synchronous build. Reservations still vary by task.
  const correctBySubject=new Map();
  const supply=(topicId,count,taskId)=>{
    const subject=year8SupplyGroups[String(topicId||'')]?.[0];
    if(subject&&!correctBySubject.has(subject))correctBySubject.set(subject,year8CorrectQuestionIds(state,subject));
    return preflightYear8Task(topicId,state,count,
      {taskId,day:today,countReservations:!!taskId,correctIds:correctBySubject.get(subject)});
  };
  // Pick a different certified source before issuing a new card when a
  // still-open dated Recovery depends on this topic. Saved topics stay pinned.
  const freeOfRecovery=topicId=>!reservations?.topics?.has(topicId);
  const canStart=(topicId,count,taskId)=>supply(topicId,count,taskId).canStart;
  const hasBuffer=(topicId,count)=>supply(topicId,count).buffered;
  // Read actual dated task receipts, including an archived pre-reassignment
  // slot. Once an assignment has real credited work, keep that subject,
  // topic, route, and target instead of replacing it with today's 0/20.
  const datedRow=state.dailyLog?.[today]||{};
  for(const saved of [...(datedRow.tasks||[]),...(datedRow.preRestoreTasks||[])]){
    if(!saved?.id||!(Number(saved.progress)>0||saved.done===true))continue;
    const current=previous.get(saved.id);
    const currentProgress=Number(current?.progress)||0;
    const proof=Number(saved.progress)||0;
    if(!current||proof>currentProgress||
       (saved.done===true&&current?.done!==true&&proof>=currentProgress))
      previous.set(saved.id,{...current,...saved,planDate:today});
    else if(current){
      // A catalog-not-ready rebuild can keep the score but drop the topic.
      // Put the dated assignment back before prior credit is judged.
      const generic=!current.href||current.href==='/study';
      const savedHref=typeof saved.href==='string'&&saved.href.startsWith('/study/')?saved.href:'';
      if((!current.assignedTopic&&saved.assignedTopic)||(generic&&savedHref))
        previous.set(saved.id,{...current,
          assignedTopic:current.assignedTopic||saved.assignedTopic,
          assignedSubject:current.assignedSubject||saved.assignedSubject,
          assignedYear:current.assignedYear||saved.assignedYear,
          assignedLabel:current.assignedLabel||saved.assignedLabel,
          href:generic&&savedHref?savedHref:current.href,
          planDate:today});
    }
  }
  // One dated projection per synchronous build, never shared across updates.
  // The per-task evidence validator still checks each original record.
  const entries=(state.formalAttemptLog||[]).filter(e=>e.day===today&&!e.repair&&e.formal!==false&&!e.recoveryFor&&!e.dailyVocab);
  const evidenceState={formalAttemptLog:entries};
  // A saved Daily card can be re-planned after a Safari restart while its
  // already-marked quiz still belongs to the ORIGINAL dated topic. Restore the
  // route/label from at least three consistent real answer IDs, never from
  // general topic stats or an unrelated same-day practice session.
  for(const [id,old] of previous){
    if(!old||old.planDate!==today)continue;
    const evidence=datedAssignmentEvidence(evidenceState,today,id,getCatalog);
    if(!evidence)continue;
    if(old.assignedSubject===evidence.subject&&
       old.assignedTopic===evidence.topicId&&
       Number(old.assignedYear)===evidence.year&&
       savedDatedMode(old)===evidence.mode)continue;
    const original={subject:evidence.subject,year:evidence.year,
      topicId:evidence.topicId,topicLabel:evidence.title};
    previous.set(id,{...old,assignedSubject:evidence.subject,
      assignedTopic:evidence.topicId,assignedYear:evidence.year,
      assignedLabel:evidence.title,
      href:curriculumHref(original,evidence.mode,id)});
  }
  const pools=Object.fromEntries(['latin',...rotation].map(subject=>[subject,curriculumTopics(subject,8,getCatalog,learning)]));
  // A 10-correct Standard cannot draw from a nine-concept science bank.
  // Choose the balanced subject among independently certifiable sources,
  // while retaining each already-started assignment below.
  const standardPools=Object.fromEntries(rotation.map(subject=>[
    subject,pools[subject].filter(t=>freeOfRecovery(t.topicId)&&canAssignVerifiedYear8Standard(t.topicId)&&canStart(t.topicId,10))]));
  const exposure=recentSubjectExposure(state,today);
  const active=rotation.filter(subject=>standardPools[subject].some(t=>!coveredTopic(state,t.topicId)));
  const available=active.length?active:rotation.filter(subject=>
    standardPools[subject].some(t=>masteryStage(state.topicStats?.[t.topicId])!=='mastered'));
  const candidates=available.length?available:rotation.filter(subject=>standardPools[subject].length);
  const subject=[...candidates].sort((a,b)=>
    (exposure.standard[a]||0)-(exposure.standard[b]||0)||
    cyclicRank(a,rotation,today)-cyclicRank(b,rotation,today))[0];
  const assigned=new Set();
  // One marked answer belongs to its opened assignment. Two tasks may visit
  // the same topic, but cannot both claim that answer toward the 155 total.
  // A marked answer is tied to its exact Daily task ID by the locked quiz.
  // Some older iPad science banks supplied inconsistent topicId metadata;
  // preserve that genuine answer when the dated task, subject and year match.
  const taskEvents=(topicId,taskId,modes=null)=>entries.filter(e=>{
    if(e.dailyTaskId!==taskId||!e.questionId||typeof e.correct!=='boolean'||
       (modes&&!modes.includes(e.mode)))return false;
    if(e.topicId===topicId)return true;
    if(!['biology','chemistry','physics'].includes(e.subject))return false;
    const assigned=previous.get(taskId);
    return !!assigned&&assigned.assignedTopic===topicId&&
      assigned.assignedSubject===e.subject&&Number(assigned.assignedYear)===Number(e.year);
  });
  const tally=(topicId,taskId,modes=null,correctOnly=false)=>new Set(taskEvents(topicId,taskId,modes)
    .filter(e=>!correctOnly||e.correct===true).map(e=>String(e.questionId).split('@')[0])).size;
  const pick=(id,pool,condition,compare)=>{
    const old=previous.get(id);
    // A zero-credit, unopened Mastery from a 9-concept bank is not a
    // permanent lock: choose a certified 20+ concept source instead.
    // Any dated attempt (even wrong) or correct credit keeps its original task.
    const unopenedIneligibleMastery=id.startsWith('y8-mastery-')&&
      old?.assignedTopic&&(!canAssignVerifiedYear8Mastery(old.assignedTopic)||
        !canStart(old.assignedTopic,Math.max(20,Number(old.target)||20),id))&&
      !old.done&&!(Number(old.progress)>0)&&
      !entries.some(e=>e.dailyTaskId===id);
    const unopenedIneligibleStandard=/^(?:y8-standard-[ab]|latin-standard|weakness-review|due-review)$/.test(id)&&
      Number(old?.target||10)>=10&&
      old?.assignedTopic&&(!canAssignVerifiedYear8Standard(old.assignedTopic)||
        !canStart(old.assignedTopic,Math.max(10,Number(old.target)||10),id))&&
      !old.done&&!(Number(old.progress)>0)&&
      !entries.some(e=>e.dailyTaskId===id);
    // Stage 1 can contain 72 real questions yet have none left after
    // earlier correct attempts. An unopened 0/10 card may safely rotate;
    // any actual attempt, credit or independently saved evidence stays pinned.
    const remainingLatin=id==='latin-standard'&&old?.assignedTopic
      ? latinDailyUncreditedConcepts(old.assignedTopic,state.seenCorrect):null;
    const latinUnopened=id==='latin-standard'&&old?.assignedTopic&&
      old.planDate===today&&!old.done&&!(Number(old.progress)>0)&&
      !(Array.isArray(old.verifiedCorrectIds)&&old.verifiedCorrectIds.length)&&
      !entries.some(e=>e.dailyTaskId===id);
    const unopenedDepletedLatin=latinUnopened&&remainingLatin!==null&&
      remainingLatin<Math.max(1,Number(old.target)||10);
    // Pre-fix idle cards may have Stage 1 even though it was assigned recently.
    // Rotate this untouched card once; keep every attempted/credited task frozen.
    const unopenedRepeatedLatin=latinUnopened&&
      (recentTopicExposure(state,today).get(old.assignedTopic)?.count||0)>0&&
      pool.some(t=>t.topicId!==old.assignedTopic);
    const frozen=!(unopenedIneligibleMastery||unopenedIneligibleStandard||
      unopenedDepletedLatin||unopenedRepeatedLatin)&&old?.assignedTopic&&
      (pool.find(t=>t.topicId===old.assignedTopic)||
      {topicId:old.assignedTopic,topicLabel:old.assignedLabel,subject:old.assignedSubject,year:old.assignedYear||8});
    const free=t=>!assigned.has(t.topicId)&&freeOfRecovery(t.topicId);
    const eligible=pool.filter(t=>free(t)&&condition(t));
    // Do not reuse a reserved topic merely because the eligible pool ran out.
    const choice=frozen||(compare?[...eligible].sort(compare)[0]:eligible[0])||
      pool.find(free)||null;
    if(choice)assigned.add(choice.topicId);
    return choice;
  };
  const savedMode=t=>{try{return new URL(t?.href,'https://scholar.invalid').searchParams.get('mode')}catch{return null}};
  const task=(id,topic,mode,target,description,masteryCheck=false)=>{
    const old=previous.get(id);
    let savedTopic=old?.assignedTopic;
    if(!savedTopic&&old?.href){try{savedTopic=new URL(old.href,'https://scholar.invalid').searchParams.get('topic')}catch{}}
    const same=!!topic&&savedTopic===topic.topicId;
    // This is the original planned threshold, before reading a legacy
    // exhausted-bank record that may have falsely shrunk 20 to 6.
    const intendedTarget=Number(target)||0;
    // Repair a saved pre-fix route. "retention" was not a recognised
    // practice mode, so its recorded answers cannot prove the Day 2/7 check.
    const legacyRecall=same&&savedMode(old)==='retention';
    if(same&&old?.href){
      mode=legacyRecall?'due':savedMode(old)||mode;
      // Upgrade an unopened legacy 15-question assignment to 20.
      // Retain the original 15 for a set with actual marked evidence.
      const existingAnswers=tally(topic.topicId,id,['mastery','year8long']);
      const untouchedMastery=id.startsWith('y8-mastery-')&&
        savedMode(old)==='mastery'&&Number(old.target)===15&&
        Number(old.progress||0)===0&&existingAnswers===0;
      target=legacyRecall?5:untouchedMastery?20:Number(old.target)||target;
      masteryCheck=legacyRecall||old.masteryCheck===true;
      // A prior version reduced target to the partial correct score on
      // exhaustion. Never perpetuate that fabricated completion when rebuilding
      // a CURRENT day. Historical dates and earned XP/MP are not rewritten.
      if(old.cappedBecauseQuestionBankExhausted&&old.planDate===today&&
         intendedTarget>Number(old.target||0))
        target=intendedTarget;
    }
    const modes=mode==='mastery'?['mastery','year8long']:mode==='retention'?['retention','due']:
      mode==='due'?['due','retention']:mode==='weak'?['weak']:null;
    let prior=same&&!legacyRecall?Number(old.progress)||0:0;
    const attempted=topic?tally(topic.topicId,id,modes):0;
    const correct=topic?tally(topic.topicId,id,modes,today>='2026-10-24'):0;
    const journalIds=topic?[...new Set(taskEvents(topic.topicId,id,modes).filter(e=>today<'2026-10-24'||e.correct===true).map(e=>String(e.questionId).split('@')[0]))]:[];
    // From 24 Oct onward the Home fraction means CORRECT answers, not taps.
    // Trust the formal journal only when it covers the prior saved count:
    // an iPad with a partly lost journal must not lose genuine old credit.
    // This task may have an independently verified completed quiz whose
    // iPad journal was only partially persisted (e.g. saved 10/10 -> 6/10).
    // Never throw away identified correct questions from that SAME locked task.
    const verifiedKey=[today,id,topic?.subject,topic?.topicId,
      Number(topic?.year),mode,Number(target)].join('|');
    const verifiedPrior=!!topic&&old?.planDate===today&&
      old.verifiedCorrectAssignment===verifiedKey&&
      old.assignedTopic===topic.topicId&&old.assignedSubject===topic.subject&&
      Number(old.assignedYear)===Number(topic.year)&&
      savedMode(old)===mode&&Number(old.target)===Number(target)&&
      Array.isArray(old.verifiedCorrectIds);
    const verifiedIds=verifiedPrior?[...new Set(old.verifiedCorrectIds.map(String).filter(Boolean))]:[];
    const verifiedSlots=verifiedPrior?Math.max(0,Math.min(target,
      Number(old.verifiedCorrectSlots)||0)):0;
    // Only a full dated, task-scoped formal answer journal can correct an
    // old attempted-count that included wrong answers. A shorter journal is
    // not grounds to erase a score that may have lost its iPad answer logs.
    const completeCorrectJournal=today>='2026-10-24'&&same&&
      attempted>=prior&&attempted>0&&!verifiedPrior&&
      taskEvents(topic.topicId,id,modes).every(e=>e.dailyTaskId===id);
    if(completeCorrectJournal)prior=correct;
    // Never replace a saved score with a shorter or wrong-inclusive journal.
    // A complete correct-ID journal can raise the score. A partial journal cannot lower it.
    const savedIds=verifiedIds;
    const absorbed=!!(verifiedPrior&&old?.verifiedCorrectIdsAbsorbed===true);
    let creditIds=savedIds,nextAbsorbed=absorbed;
    let progress=0;
    if(topic){
      if(savedIds.length&&absorbed){
        const known=new Set(savedIds);
        const fresh=journalIds.filter(id=>!known.has(id));
        creditIds=[...known,...fresh];
        progress=Math.min(target,Math.max(prior+fresh.length,verifiedSlots));
      }else if(savedIds.length){
        creditIds=[...new Set([...savedIds,...journalIds])];
        progress=Math.min(target,Math.max(prior,creditIds.length,verifiedSlots,correct));
      }else{
        progress=Math.min(target,Math.max(prior,journalIds.length,verifiedSlots,correct));
        // A shorter journal is not a new baseline: those IDs may already be inside the saved score.
        creditIds=journalIds.length>=prior?journalIds:[];
        nextAbsorbed=false;
      }
    }
    // Mastery assessment still separately assesses 85% and recall. A wrong
    // response remains in attempt history, but cannot fill the Home quota.
    const passedToday=state.topicStats?.[topic?.topicId]?.masteryV2?.passedMasteryAt===today;
    const outcome=id.startsWith('y8-mastery-')&&mode==='mastery'&&progress>=target
      ? (passedToday?' · Mastery pass; Day 2/7 recall next':' · All correct credits; Mastery standard not yet passed')
      : '';
    const fullMastery=id.startsWith('y8-mastery-')&&mode==='mastery';
    const recallInOldMastery=id.startsWith('y8-mastery-')&&masteryCheck&&mode==='due';
    const displaySubject=label[topic?.subject]||'Year 8';
    const displayTopic=topic?.topicLabel||description;
    const displaySlot=id.endsWith('-b')?'B':'A';
    const title=!topic?`Question supply unavailable · ${id}`:
      fullMastery?`Mastery ${displaySlot} · ${displaySubject} · ${displayTopic}`:
      recallInOldMastery?`Day 2/7 recall · ${displaySubject} · ${displayTopic}`:
      `${displaySubject} · ${displayTopic}`;
    return {id,title,
      detail:topic?description+outcome:'Not enough eligible fresh Year 8 concepts. Existing credit remains untouched; this task cannot be auto-completed.',
      href:topic?curriculumHref(topic,mode,id):'/study',target,progress,xp:mode==='mastery'?20:15,supplyBlocked:!topic,
      planDate:today,assignedSubject:topic?.subject||null,assignedTopic:topic?.topicId||null,
      assignedYear:topic?.year||8,assignedLabel:topic?.topicLabel||null,masteryCheck,curriculumVersion:4,
      ...((completeCorrectJournal||verifiedPrior)?{correctOnlyEvidence:true}:{}),
      ...(same&&old?.cappedBecauseQuestionBankExhausted?
        {cappedBecauseQuestionBankExhausted:true,done:progress>=target}:{}),
      ...(creditIds.length&&(verifiedPrior||progress>=target)?{verifiedCorrectIds:creditIds.slice(0,80),
        verifiedCorrectSlots:Math.min(target,progress),
        verifiedCorrectAssignment:verifiedKey,
        ...(nextAbsorbed?{verifiedCorrectIdsAbsorbed:true}:{})}:{})};
  };
  const pendingRecall=t=>['check2','check7'].includes(
    state.topicStats?.[t.topicId]?.masteryV2?.stage);
  // Reserve every in-progress recall topic for its five-question due date.
  // Keep the Standard frontier gradual (up to four Year 8 topics), but
  // rotate by actual recent Daily assignments rather than repeatedly forcing
  // the first uncovered Stage 1/2 when its credit/coverage has not caught up.
  // Intentionally due and weakness-review tasks remain independently eligible.
  // Read-only preflight: do not offer an exhausted Stage when another source
  // has ten independently fresh concepts. Unknown source capacity is left
  // eligible, not guessed from nominal catalog question counts.
  const latinHasFreshTen=t=>{
    const remaining=latinDailyUncreditedConcepts(t.topicId,state.seenCorrect);
    return canStart(t.topicId,10)&&(remaining===null||remaining>=10);
  };
  const latinReady=pools.latin.filter(t=>!pendingRecall(t)&&
    canAssignVerifiedYear8Standard(t.topicId)&&latinHasFreshTen(t));
  const latinAvailable=latinReady.length?latinReady:pools.latin.filter(t=>
    canAssignVerifiedYear8Standard(t.topicId)&&latinHasFreshTen(t));
  // A four-topic "uncovered" frontier pinned Stage 1/2 indefinitely when
  // Stage mastery was incomplete or iPad topic coverage was not persisted.
  // Daily Latin Standard is a revision rotation, not a mastery unlock gate:
  // rotate across all *eligible and Year-8-taught* Stage 1–12 word lists.
  // Stage 1/2 errors still receive their proper due/weakness review separately.
  const latinStages=latinAvailable.filter(t=>/^la-y8-stage-(?:[1-9]|1[0-2])-vocabulary$/.test(t.topicId));
  const latinWindow=latinStages.length?latinStages:latinAvailable;
  const rotated=[...latinWindow];
  const start=rotated.length?((dayNumber(today)%rotated.length)+rotated.length)%rotated.length:0;
  const rotationOrder=new Map([...rotated.slice(start),...rotated.slice(0,start)]
    .map((t,i)=>[t.topicId,i]));
  const latinHistory=recentTopicExposure(state,today);
  const latin=pick('latin-standard',latinWindow,()=>true,(a,b)=>{
    const aSeen=latinHistory.get(a.topicId),bSeen=latinHistory.get(b.topicId);
    return (aSeen?.count||0)-(bSeen?.count||0)||
      (bSeen?.lastAge||7)-(aSeen?.lastAge||7)||
      (rotationOrder.get(a.topicId)||0)-(rotationOrder.get(b.topicId)||0);
  });
  const standardPool=(standardPools[subject]||[]).filter(t=>!pendingRecall(t));
  const alternateStandardPool=rotation.flatMap(s=>standardPools[s])
    .filter(t=>!pendingRecall(t));
  const standards=['y8-standard-a','y8-standard-b'].map(id=>{
    // E.g. Physics Energy has nineteen independent concepts: sufficient for
    // ONE 10/10 Standard, not TWO independent sets of ten. Fall back to
    // another already-verified subject/topic for the second slot.
    const eligibleLocal=standardPool.filter(t=>!assigned.has(t.topicId));
    const pool=eligibleLocal.length?standardPool:alternateStandardPool.filter(t=>
      !assigned.has(t.topicId));
    // Prefer an independently sourced 25% reserve when possible.
    const topic=pick(id,pool,t=>!coveredTopic(state,t.topicId),
      (a,b)=>Number(hasBuffer(b.topicId,10))-Number(hasBuffer(a.topicId,10)));
    if(topic?.subject){exposure.standard[topic.subject]++;exposure.flex[topic.subject]++;}
    return topic;
  });
  const allTopics=['latin',...rotation].flatMap(s=>pools[s]);
  const dueMastery=allTopics.filter(t=>{
    const m=state.topicStats?.[t.topicId]?.masteryV2;
    return ['check2','check7'].includes(m?.stage)&&m.due&&m.due<=today;
  }).sort((a,b)=>String(state.topicStats[a.topicId].masteryV2.due)
    .localeCompare(String(state.topicStats[b.topicId].masteryV2.due))||
    (state.topicStats[a.topicId].masteryV2.stage==='check7'?-1:1));
  const generalDue=allTopics.filter(t=>Object.values(state.reviews||{}).some(r=>
    r?.topicId===t.topicId&&r?.due&&r.due<=today));
  // A no-due day is consolidation, not a fake due date. Distribute it
  // across familiar early Year 8 topics and subjects instead of repeatedly
  // taking the first Latin Stage. Actual Day 2/7/due reviews override rotation.
  const reviewWindow=subjects.flatMap(s=>{
    const available=(pools[s]||[]).filter(t=>!pendingRecall(t)&&canAssignVerifiedYear8Standard(t.topicId));
    const uncovered=available.filter(t=>!coveredTopic(state,t.topicId));
    return [...uncovered,...available.filter(t=>coveredTopic(state,t.topicId))]
      .slice(0,3);
  });
  const reviewSubjects=recentReviewSubjectExposure(state,today);
  const reviewCompare=(a,b)=>
    (reviewSubjects[a.subject]||0)-(reviewSubjects[b.subject]||0)||
    (latinHistory.get(a.topicId)?.count||0)-(latinHistory.get(b.topicId)?.count||0)||
    (latinHistory.get(b.topicId)?.lastAge||7)-(latinHistory.get(a.topicId)?.lastAge||7)||
    (exposure.flex[a.subject]||0)-(exposure.flex[b.subject]||0)||
    cyclicRank(a.subject,subjects,today)-cyclicRank(b.subject,subjects,today);
  const answerableDue=generalDue.filter(t=>canAssignVerifiedYear8Standard(t.topicId));
  const hasActualDue=dueMastery.length>0||answerableDue.length>0;
  const dueFallback=allTopics.filter(t=>!pendingRecall(t)&&canAssignVerifiedYear8Standard(t.topicId));
  const duePrimary=dueMastery.length?dueMastery:answerableDue.length?answerableDue:
    reviewWindow.length?reviewWindow:dueFallback;
  const duePool=duePrimary.some(t=>!assigned.has(t.topicId)&&freeOfRecovery(t.topicId))?duePrimary:
    dueFallback.filter(t=>freeOfRecovery(t.topicId)&&canStart(t.topicId,10));
  const due=pick('due-review',duePool,()=>true,
    hasActualDue?undefined:reviewCompare);
  if(due?.subject)reviewSubjects[due.subject]++;
  const oldDue=previous.get('due-review');
  const dueCheck=oldDue?.assignedTopic?oldDue.masteryCheck===true:
    dueMastery.some(t=>t.topicId===due?.topicId);
  const dueMode=(oldDue?.assignedTopic?savedMode(oldDue):null)||
    (dueCheck?'due':answerableDue.length?'due':'weak');
  // Never reassign a pending Day 2/7 topic to a new 15-question gate.
  const learningTopics=allTopics.filter(t=>
    ['learning','needs-reinforcement'].includes(masteryStage(state.topicStats?.[t.topicId])));
  // A 20-question formal Mastery needs at least 20 enabled questions.
  // Some shorter Year 8 Biology banks remain available for Standard/review.
  const masteryEligible=learningTopics.filter(t=>
    Number(t.enabled??t.questions??0)>=20&&
    canAssignVerifiedYear8Mastery(t.topicId)&&canStart(t.topicId,20));
  const covered=masteryEligible.filter(t=>coveredTopic(state,t.topicId))
    .sort((a,b)=>(Number(state.topicStats?.[a.topicId]?.attempted)||0)-
      (Number(state.topicStats?.[b.topicId]?.attempted)||0));
  // A single covered topic is insufficient for two distinct Mastery slots.
  const masteryPool=covered.length>=2?covered:masteryEligible;
  const mastery=['y8-mastery-a','y8-mastery-b'].map(id=>{
    const old=previous.get(id);
    const oldMode=savedMode(old);
    const oldRecall=!!old?.assignedTopic&&
      (old.masteryCheck===true||['due','retention'].includes(oldMode));
    const recallStarted=oldRecall&&(
      Number(old.progress||0)>0||
      tally(old.assignedTopic,id,['due','retention'])>0);
    // Earlier planners spent Mastery slots on five-question recall checks.
    // Replace an unopened legacy check with a new full Mastery assignment;
    // keep an already-answered check intact until the next date.
    if(oldRecall&&!recallStarted)previous.delete(id);
    const retained=previous.get(id);
    const topic=pick(id,recallStarted?[...masteryPool,...dueMastery]:masteryPool,
      t=>!assigned.has(t.topicId),(a,b)=>
        Number(hasBuffer(b.topicId,20))-Number(hasBuffer(a.topicId,20))||
        balancedCompare(a,b,exposure.flex,exposure.mastery,subjects,today));
    if(topic?.subject){exposure.mastery[topic.subject]++;exposure.flex[topic.subject]++;}
    return {topic,mode:recallStarted?'due':retained?.assignedTopic?(savedMode(retained)||'mastery'):'mastery',
      check:!!recallStarted};
  });
  // An older device may have already completed a five-question check under
  // y8-mastery-a/b. It MUST still see two real 20-question Mastery sets TODAY.
  // Do not reuse the saved ID: date-ledger merging would falsely turn 5/5
  // into 20/20. The compensating slot has its own durable task identity.
  const makeUpMastery=mastery.flatMap((m,i)=>{
    if(!m.check)return [];
    const id='y8-mastery-topup-'+('ab'[i]);
    const chosen=pick(id,masteryPool,t=>!assigned.has(t.topicId),(a,b)=>
      Number(hasBuffer(b.topicId,20))-Number(hasBuffer(a.topicId,20))||
      balancedCompare(a,b,exposure.flex,exposure.mastery,subjects,today));
    if(chosen?.subject){exposure.mastery[chosen.subject]++;exposure.flex[chosen.subject]++;}
    return [task(id,chosen,'mastery',20,'Year 8 Mastery · 20 new questions; previous five-question recall remains recorded')];
  });
  // No attempted answers means UNKNOWN accuracy, not 0%. Do not put an
  // unattempted Stage 1/2 into Weakness Review solely because no score exists.
  const accuracy=t=>{
    const stat=state.topicStats?.[t.topicId]||{},attempted=Number(stat.attempted)||0;
    if(attempted<=0)return null;
    const saved=Number(stat.accuracy);
    return stat.accuracy!=null&&Number.isFinite(saved)?saved:
      (Number(stat.correct)||0)/attempted;
  };
  const genuineWeak=learningTopics.filter(t=>canAssignVerifiedYear8Standard(t.topicId)&&accuracy(t)!==null&&accuracy(t)<.85);
  // Do not assign the same weak topic a second time in one Daily plan
  // when a Standard, Mastery or due check has already reserved it.
  const availableWeak=genuineWeak.filter(t=>!assigned.has(t.topicId));
  // The three-topic consolidation window can already be occupied by
  // Standard, Mastery and Due slots. Expand to other Year 8 topics rather
  // than silently allocating its first (already reserved) Stage again.
  const weakConsolidation=reviewWindow.some(t=>!assigned.has(t.topicId))
    ?reviewWindow:allTopics.filter(t=>!pendingRecall(t)&&canAssignVerifiedYear8Standard(t.topicId));
  const weak=pick('weakness-review',availableWeak.length?availableWeak:
    weakConsolidation.length?weakConsolidation:allTopics.filter(t=>canAssignVerifiedYear8Standard(t.topicId)),
    ()=>true,availableWeak.length?(a,b)=>accuracy(a)-accuracy(b)||
      reviewCompare(a,b):reviewCompare);
  // The legacy catalog can omit unitName on flattened topic records.
  // Do not issue this documented spring topic in the autumn merely because
  // its question bank is enabled. Preserve all already saved assignments.
  const laterTerm=t=>/^(spring|summer)\b/i.test(String(t?.unitName||'').trim())||
    (today<'2027-01-01'&&t?.topicId==='phys-y9-p11');
  const taught=['latin','french','chemistry','biology','physics'].flatMap(s=>(getCatalog(s,9)||[])
    .filter(t=>t?.status==='enabled'&&Number(t.enabled??t.questions??0)>=15&&!laterTerm(t))
    .map(t=>({...t,subject:s,year:9,topicLabel:t.title||t.topicId})));
  const unmasteredY9=taught.filter(t=>masteryStage(state.topicStats?.[t.topicId])!=='mastered');
  // Exam-focus Daily revision, 14–26 November only. Use existing, teacher-taught
  // Year 9 French banks: no invented question IDs, no extra Daily credits.
  // Crucially, an already-started or previously marked 15-question task stays
  // pinned even if another subject was assigned before this release.
  const frenchExamWindow=today>='2026-11-14'&&today<='2026-11-26';
  // New teacher-authorised focus; do not replace any dated assignment.
  const unit2TeacherWindow=today>='2026-12-13'&&today<='2026-12-22'&&!previous.get('year9-light')&&!(state.dailyLog?.[today]?.tasks||[]).some(t=>t.id==='year9-light'&&t.assignedTopic);
  const unit2TeacherId='fr-y9-u2-teacher-four-tenses-dictation-20261212';
  const frenchExamTopicIds=[
    'fr-y9-20260919-unit-1-holidays-and-opinions',
    'fr-y9-oct17-future-tense-holidays',
    'fr-y9-u1-perfect-tense',
    'fr-y9-20260919-unit-1-places-and-activities',
    'fr-y9-oct17-future-tense-holidays-reading-translation',
    'fr-y9-20260919-unit-1-weather-and-future',
    'fr-y9-20260919-perfect-tense-and-agreement',
    'fr-y9-oct17-future-tense-holidays-vocabulary',
    'fr-y9-20260919-useful-language-and-connectors'
  ];
  // Avoid selecting obviously depleted banks using actual previously marked
  // question IDs (never visits, XP, or a guessed score). The catalog total is
  // only a cautious estimate; live question selection still decides supply.
  const examUsedIds=new Map();
  for(const answer of state.formalAttemptLog||[]){
    if(answer?.subject!=='french'||Number(answer.year)!==9||
       answer.correct!==true||answer.formal===false||
       !answer.topicId||!answer.questionId)continue;
    if(!examUsedIds.has(answer.topicId))examUsedIds.set(answer.topicId,new Set());
    examUsedIds.get(answer.topicId).add(String(answer.questionId).split('@')[0]);
  }
  const examCandidates=(frenchExamWindow||unit2TeacherWindow)?(unit2TeacherWindow?[unit2TeacherId]:frenchExamTopicIds).map(id=>
    taught.find(t=>t.subject==='french'&&t.topicId===id&&
      t.status==='enabled'&&Number(t.enabled??t.questions??0)>=15))
    .filter(t=>t&&Number(t.enabled??t.questions??0)-
      (examUsedIds.get(t.topicId)?.size||0)>=15):[];
  const examRecent=new Map();
  for(const [date,row] of Object.entries(state.dailyLog||{})){
    const age=dayNumber(today)-dayNumber(date);
    if(!Number.isFinite(age)||age<1||age>6)continue;
    for(const item of row?.tasks||[]){
      if(item?.id!=='year9-light'||!item.assignedTopic)continue;
      examRecent.set(item.assignedTopic,(examRecent.get(item.assignedTopic)||0)+1);
    }
  }
  const examRank=new Map(frenchExamTopicIds.map((id,i)=>[id,i]));
  const examStart=(((dayNumber(today)-dayNumber('2026-11-14'))%frenchExamTopicIds.length)+frenchExamTopicIds.length)%frenchExamTopicIds.length;
  const examCompare=(a,b)=>
    (examRecent.get(a.topicId)||0)-(examRecent.get(b.topicId)||0)||
    ((examRank.get(a.topicId)-examStart+frenchExamTopicIds.length)%frenchExamTopicIds.length)-
    ((examRank.get(b.topicId)-examStart+frenchExamTopicIds.length)%frenchExamTopicIds.length);
  const oldYear9=previous.get('year9-light');
  const y9Started=oldYear9&&(oldYear9.done===true||Number(oldYear9.progress)>0||
    (Array.isArray(oldYear9.verifiedCorrectIds)&&oldYear9.verifiedCorrectIds.length>0)||
    (state.formalAttemptLog||[]).some(e=>e.day===today&&e.dailyTaskId==='year9-light'));
  // Only a genuinely untouched out-of-scope slot may be changed.
  if(examCandidates.length&&oldYear9&&!y9Started&&!examCandidates.some(t=>t.topicId===oldYear9.assignedTopic))
    previous.delete('year9-light');
  const freeExam=examCandidates.filter(t=>freeOfRecovery(t.topicId)&&!assigned.has(t.topicId));
  // The preferred exam topic can belong to an original-date Recovery.
  // Preflight existing taught Year 9 alternatives before issuing a new card.
  const verifiedAlternatives=examCandidates.length&&!freeExam.length?taught.filter(t=>freeOfRecovery(t.topicId)&&
    !assigned.has(t.topicId)&&V3_ACADEMIC_WHITELIST.y9.some(e=>e.topicId===t.topicId&&e.subject===t.subject&&
      e.academicQA==='approved'&&e.taughtVerified===true&&e.concepts.filter(g=>
        !reservations?.concepts?.has(g.conceptId)&&!g.ids.some(id=>reservations?.ids?.has(id))).length>=15)):null;
  const year9Pool=freeExam.length?freeExam:verifiedAlternatives??(unmasteredY9.length?unmasteredY9:taught);
  const year9Balance=(a,b)=>balancedCompare(a,b,exposure.year9,exposure.flex,subjects,today);
  const year9=pick('year9-light',year9Pool,freeExam.length||verifiedAlternatives?()=>true:
    t=>!coveredTopic(state,t.topicId),freeExam.length?examCompare:verifiedAlternatives?
    (a,b)=>Number(b.subject==='french')-Number(a.subject==='french')||year9Balance(a,b):year9Balance);
  const vocab=s=>{
    const old=previous.get(s+'-vocab')||state.daily?.find(t=>t.id===s+'-vocab');
    // The 2026-10-19 home task used to read ONLY the new ledger, so an
    // older iPad session's valid formal journal was ignored (e.g. 13/30).
    const total=dailyVocabTotal(state,s,today);
    const correct=total.correct;
    return {...old,id:s+'-vocab',title:`${label[s]} Vocab`,detail:'30 vocabulary words: 27 Year 7–8 (including review) + 3 Year 9; no sentences.',
      href:`/study/${s}/practise?daily=1&locked=1&year=8&mode=y8vocab&task=${s}-vocab`,
      target:30,progress:total.progress,
      xp:15,requiredCorrect:30,planDate:today};
  };
  return [vocab('latin'),vocab('french'),task('latin-standard',latin,'standard',10,'Daily Latin Standard 10'),
    ...standards.map((t,i)=>task('y8-standard-'+('ab'[i]),t,'standard',10,'Year 8 Standard 10 · topic '+(i+1)+' of 2')),
    ...mastery.map((m,i)=>task('y8-mastery-'+('ab'[i]),m.topic,m.mode,m.check?5:20,m.check?'Year 8 Day 2/7 recall · five questions':'Year 8 Mastery · 17/20 including three independent answers',m.check)),
    ...makeUpMastery,
    task('weakness-review',weak,'weak',10,availableWeak.length?'Repair weak concepts':'Consolidation · no recorded weak topic'),
    task('due-review',due,dueMode,dueCheck?5:10,dueCheck?'Year 8 Day 2/7 recall · five questions':dueMode==='weak'?'Consolidation · nothing due today':'Due review',dueCheck),
    task('year9-light',year9,'standard',15,freeExam.some(t=>t.topicId===year9?.topicId)?(unit2TeacherWindow?'Teacher Unit 2 · four tenses and dictation · 15 questions':'Exam focus · French holidays, perfect/future tenses & written sentence practice · 15 questions'):'Year 9 · light daily study')];
}

/* Restore an older 23 October Daily Record from the user's verified earlier
   export. Do not change XP, marked answers, Mastered, or another date.
   Requires the specific dated six-part surviving receipt, not just a date. */
export function verifiedOct23DatedRow(state,getCatalog){
 const date='2026-10-23',row=state?.dailyLog?.[date];
 if(!Array.isArray(row?.tasks)||!row.tasks.length)return null;
 const historic=restoreVerifiedOct23Daily({...state,today:date,
   daily:state.today===date?(state.daily||[]):[]},getCatalog);
 if(!historic||historic.length!==10)return null;
 const tasks=historic.map(t=>({...t,done:Number(t.progress)>=Number(t.target)}));
 const done=tasks.filter(t=>t.done).length;
 if(done!==8)return null;
 const saved=Array.isArray(row.preRestoreTasks)?row.preRestoreTasks:[];
 const archive=[...saved];
 for(const old of row.tasks)if(!tasks.some(t=>t.id===old.id&&
   t.assignedTopic===old.assignedTopic&&Number(t.target)===Number(old.target))){
   if(!archive.some(t=>t.id===old.id&&t.assignedTopic===old.assignedTopic))
     archive.push(old);
 }
 return {...row,date,tasks,done,total:10,complete:false,
   restoredOct23Record:true,restoredFromVerifiedOriginalExport:true,
   ...(archive.length?{preRestoreTasks:archive.slice(-25)}:{})};
}
