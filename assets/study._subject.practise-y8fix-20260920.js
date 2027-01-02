
import {markPhysicsWorkbook,validPhysicsResponse} from './physics-stage9c.js?runtime=a168202701010001';
import {readVocabularyRows} from './vocabulary-rows-20261231.js';
import {publishProgress} from './recovery-core.js?runtime=a168202701010001';
import {dailyLockedTopicTitle} from './daily-locked-topic-title-20261206.js?v=20261206a';
import {dailyAcademicReservations,dailyQuestionReserved,dailyVocabReservations} from './recovery-cross-plan-reservations-20261206.js?runtime=a168202701010001';
import {v3RecoveryPending,recoveryCorrectCount} from './recovery-task-ledger-20261017.js?v=20261025-recovery-correct1&ten=20261030-1';
import {PinnedRecoveryView} from './daily-v3-pinned-recovery-view-20261206.js?runtime=a168202701010001';
import {ApprovedDailySlotView} from './daily-approved-slot-view-20261206.js?runtime=a168202701010001';
import {SavedFrenchRepairEntry,isSavedFrenchLegacyRoute} from './saved-french-standard-a-entry-20261213.js?runtime=a168202701010001';
import {loadFrenchRecoveryBank} from './french-recovery-bank-20261129.js';
import {otherYear8DailyReservations,excludeOtherYear8Reservations} from './daily-question-reservations-20261101.js?v=20261101-reservations2';
import {selectUnfinishedDailyQuestions} from './daily-unfinished-retry-20261025.js?v=20261026-bio-year9-savefix2';
import {readDailyRetryReceiptSync,readDailyRetryReceipt} from './daily-completed-session-receipts-20261024.js?runtime=a168202701010001';
import {selectDiverseRecoveryQuestions} from './recovery-question-diversity-20261025.js?v=20261110-science-recovery1';
import {latinRecoveryYear8Sources,latinRecoveryYear8ExtendedSources} from './latin-recovery-topic-pool-20261107.js';
import {year8ScienceRecoveryTopics} from './year8-science-recovery-sources-20261110.js';
import {listRecoveryReceipts} from './recovery-receipt-20261018.js?v=20261025-recovery-correct1';
import {usesLanguageVocabulary} from './daily-eligibility-20261230.js';
import {dailyVocabTotal,vocabularyEvidence} from './daily-vocab-total-20261020.js?v=20261023-final-credit1&runtime=a168202701010001';
import {uniqueFrenchQuestions} from "./french-unique-questions-20261018.js";
import {loadScienceStandardBOverlay} from './science-standard-b-runtime-20261206.js?runtime=a168202701010001';
import {pinnedV3DailyPractice,freezePinnedPractice} from './daily-v3-pinned-practice-20261122.js?corrections=20261226c';
import {fillDailyLockedQuestions,dailyCorrectQuestionIds,enforceDistinctYear8MasteryAfterRetry} from "./daily-locked-question-fallback-20261021.js?v=20261101-year8-reservation2&supply=20261111a";
import {selectProgressionQuestions} from "./daily-curriculum-20261004.js?v=20261010-chem-marking1&ux=20261013-corrections2";
import {BiologyCellPractice} from "./biology-cell-practice-20261003.js?v=20261010-chem-marking1&ux=20261013-corrections2";
import {TopicBrowser} from "./topic-browser-20261018b.js?v=20261018-clarity3&ux=20261013-corrections2";
import {selectDailyVocabulary} from "./daily-vocab-20261003.js?v=20261023-vocab-repair10-v1&dailyfix=20261103a&runtime=a168202701010001";
import {year9DailyVocabulary} from "./daily-vocab-y9-20261021.js?v=20261023-latinbooklet277-v1";
import {groupStudyTopics} from "./study-content-20260930.js?runtime=a168202701010001";
import{i as e,n as t,t as n}from"./jsx-runtime-Cltr0gcK.js?ux=20261013-corrections2";import{t as r}from"./link-bW0ClP5B.js?ux=20261013-corrections2";import{n as i,r as a,t as o,markPinnedRecoveryQuestion}from"./quiz-session-y8fix-20260920.js?runtime=a168202701010001";import{C as s,Ot as c,Ut as l,at as readStudyPack,b as d,bt as f,dt as p,ht as m,lt as h,n as g,ot as _,rt as v,st as y,dt as useLoadedCatalog,tt as b,rankAdaptiveQuestions as RQ,getQuestionSkills as GQS}from"./index-BLVOhKhN.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&mpverify=20261030-save-retry3-modeguard2&scienceRecover=20261110a&frenchShopping=20261110a&nov10Fix=20261110c&frenchDaily=20261114b&assignfreeze=20261206b&runtime=a168202701010001";import{t as x}from"./card-t5JqoXqT.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=a168202701010001";import{t as YS}from"./study-year-select-Dx5P4Ogw.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=a168202701010001";import{r as S}from"./banks-rpZI6Qpy.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=a168202701010001";import{n as C}from"./subjects-B4IlB2zW.js?ux=20261013-corrections2";import{frenchY9PracticeVocab as FY9}from"./french-y9-practice-vocab.js?ux=20261013-corrections2";var w=e(t()),T=n();function FK(v){return String(v??``).normalize(`NFKD`).replace(/[\u0300-\u036f]/g,``).replace(/[’‘`]/g,`'`).toLowerCase().replace(/[^a-z0-9' -]+/g,` `).replace(/\s+/g,` `).trim()}function FC(q){let p=String(q?.prompt??``),quoted=p.match(/[“"]([^”"]+)[”"]/),lines=p.split(/\n/).map(x=>x.trim()).filter(Boolean),core=quoted?.[1]||lines.at(-1)||``,ans=q?.answer?.accepted?.[0]||q?.answer?.modelAnswer||``,label=String(q?.task?.label??``).toLowerCase(),direct=/translate into|which of these french entries can mean|build the french for/i.test(p)||label.includes(`translate into`);if(direct&&core&&ans){let a=FK(core),b=FK(ans);if(a&&b)return`pair:${[a,b].sort().join(`::`)}`}if(q?.conceptId)return`concept:${q.conceptId}`;return`id:${q?.id??FK(p)}`}function FL(q){let p=String(q?.prompt??``).toLowerCase(),l=String(q?.task?.label??``).toLowerCase(),f=String(q?.format??``);if(f===`word_tiles`)return`build`;if(f===`spelling_restore`)return`spelling`;if(/complete the french|fill the gap/.test(p)||l.includes(`complete the french`))return`cloze`;if(/translate into french/.test(p)||l.includes(`translate into french`))return f===`mc_single`?`mc-to-fr`:`translate-to-fr`;if(/translate into english/.test(p)||l.includes(`translate into english`))return f===`mc_single`?`mc-to-en`:`translate-to-en`;if(f===`mc_single`)return`mc`;if(f.startsWith(`typed`)||f===`controlled_translation`)return`typed`;return f||`other`}function FD(items,size){let rows=[...(items||[])].sort((a,b)=>(a._adaptiveRank??1e9)-(b._adaptiveRank??1e9)),target=Math.min(Math.max(1,Number(size)||10),rows.length),lanes=[...new Set(rows.map(FL))],chosen=[],ids=new Set,concepts=new Set,lastLane=null,lastConcept=null,pick=q=>{ids.add(q.id);let k=FC(q);concepts.add(k);chosen.push(q);lastLane=FL(q);lastConcept=k};for(let round=0;chosen.length<target&&round<Math.max(2,target);round++){let progressed=!1;for(let lane of lanes){if(chosen.length>=target)break;let q=rows.find(q=>!ids.has(q.id)&&FL(q)===lane&&!concepts.has(FC(q))&&(round>0||FL(q)!==lastLane));q&&(pick(q),progressed=!0)}if(!progressed)break}for(let q of rows){if(chosen.length>=target)break;if(ids.has(q.id)||concepts.has(FC(q)))continue;if(FL(q)===lastLane&&rows.some(x=>!ids.has(x.id)&&!concepts.has(FC(x))&&FL(x)!==lastLane))continue;pick(q)}while(chosen.length<target){let remaining=rows.filter(q=>!ids.has(q.id));if(!remaining.length)break;let q=remaining.find(q=>FC(q)!==lastConcept&&FL(q)!==lastLane)||remaining.find(q=>FC(q)!==lastConcept)||remaining.find(q=>FL(q)!==lastLane)||remaining[0];pick(q)}let rest=rows.filter(q=>!ids.has(q.id)),ordered=[...chosen,...rest];return ordered.map((q,i)=>({...q,_adaptiveRank:i,_adaptiveBucket:q._adaptiveBucket||`french-diverse`}))}
const DAILY30_CONFIRM_KEY=`lux-needs-confirmation-v1`;const DAILY30_LATIN_ORDER=[`la-y8-stage-1-vocabulary`,`la-y8-stage-2-vocabulary`,`la-y8-stage-3-vocabulary`,`la-y8-core-verbs`,`la-y8-nouns-and-dictionary-entries`,`la-y8-present-person-and-number`,`la-y8-prepositions`,`la-y8-stage-4-vocabulary`,`la-y8-stage-5-vocabulary`,`la-y8-stage-6-vocabulary`,`la-y8-stage-7-vocabulary`,`la-y8-stage-8-vocabulary`,`la-y8-stage-9-vocabulary`,`la-y8-stage-10-vocabulary`,`la-y8-stage-11-vocabulary`,`la-y8-stage-12-vocabulary`,`la-y8-adjective-agreement`,`la-y8-personal-pronouns`,`la-y8-ille-singular`,`la-y8-ille-plural`,`la-y8-nouns-with-genitives`,`la-y8-set-text-translation`,`la-y8-perfect-cues`];function daily30Rank(id=``,subject=`french`){if(subject===`latin`){let i=DAILY30_LATIN_ORDER.indexOf(String(id));return i<0?9999:i}let m=String(id).match(/^fr-y8-s(\d+)-/i);if(m)return Number(m[1]);let n=String(id).match(/(?:^|[-_])(?:s|c|p|b|t|u|topic)?(\d+)(?:[-_]|$)/i);return n?Number(n[1]):9999}function daily30Topics(subject,I){return [...I].sort((a,b)=>daily30Rank(a.topicId,subject)-daily30Rank(b.topicId,subject)||String(a.topicId).localeCompare(String(b.topicId)))}function daily30Stat(raw={}){let attempted=Math.max(0,Number(raw.attempted)||0),correct=Math.max(0,Math.min(attempted,Number(raw.correct)||0)),accuracy=attempted?correct/attempted:0,productionCorrect=Math.max(0,Number(raw.productionCorrect)||0,Array.isArray(raw.productionIds)?new Set(raw.productionIds).size:0),days=new Set((Array.isArray(raw.recentOutcomes)?raw.recentOutcomes:[]).filter(r=>r&&r.correct!==!1).map(r=>r.date||r.day||(r.at?String(r.at).slice(0,10):null)).filter(Boolean)).size;return{attempted,accuracy,productionCorrect,days}}function daily30Mature(subject,raw={}){let x=daily30Stat(raw),language=subject===`latin`||subject===`french`;return x.attempted>=10&&x.accuracy>=.85&&(!language||x.productionCorrect>=1)&&x.days>=2}function daily30Confirm(){try{let v=JSON.parse(localStorage.getItem(DAILY30_CONFIRM_KEY)||`{}`);return v&&typeof v===`object`?v:{}}catch{return{}}}function daily30Shuffle(arr,seed){let a=[...arr],r=Math.abs(seed)%1000003,rnd=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296};for(let i=a.length-1;i>0;i--){let j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}function buildDaily30(subject,items,I,TS,SS,A,R,pinnedTopic,vocabToday,spellingDue,seed,requestedSize,assignment){const recoveryDate=typeof window!=="undefined"?new URLSearchParams(window.location.search).get("recover"):null;let ledger=vocabToday||{};if(recoveryDate){
 // Two different missed dates must not recycle the same 30 correct words.
 // Merge both dated recovery vocab ledgers without replacing today's records.
 for(const [missedDay,subjects] of Object.entries(s.getState()?.recoveryVocabByDay||{})){
  const seen=subjects?.[subject]?.items;
  if(!seen||!Object.keys(seen).length)continue;
  const recordDay=missedDay===recoveryDate?R:missedDay;
  const former=ledger[recordDay]?.[subject]?.items||{};
  ledger={...ledger,[recordDay]:{...(ledger[recordDay]||{}),
    [subject]:{...(ledger[recordDay]?.[subject]||{}),items:{...former,...seen}}}};
 }
}const state=s.getState();
const languageOnly=usesLanguageVocabulary(assignment);
const options={subject,items,languageOnly,weightedOrder:assignment?.vocabularyOrder==='exposure-v1',approvedVariantRotation:assignment?.vocabularyBaseline?.variantPolicy==='qa-open-v2',
 ...(languageOnly?{vocabularyMarks:vocabularyEvidence(state,subject,R),baselineConcepts:assignment.vocabularyBaseline?.concepts}:{}),
 formalAttemptLog:recoveryDate?[]:state.formalAttemptLog||[],
 year9Items:year9DailyVocabulary(subject,FY9),day:R,seed:recoveryDate?String(seed)+':'+recoveryDate:seed,
 ledger,reviews:A||{},spellingDue:spellingDue||{},seenCorrect:state.seenCorrect||{},
 legacyVocabulary:subject==='french'?c:f,
 size:recoveryDate?35:(typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('locked')==='1'?
  Math.max(1,Math.min(30,Number(requestedSize)||30-dailyVocabTotal(state,subject,R).progress)):30),
 topicLearning:(()=>{try{return JSON.parse(localStorage.getItem('lux-topic-learning-v1')||'{}')}catch{return {}}})()};
if(!languageOnly&&!recoveryDate&&R>='2026-12-06'&&typeof localStorage!=='undefined'){
 // Other dates' proposed Recovery slots must not reduce today's available bank.
 options.recoveryReservations=dailyVocabReservations(localStorage,R,subject,state);
}
return selectDailyVocabulary(options)}

// Wrong answers do not count. Remaining questions are correct answers still needed.
function recoveryPracticeSize(subject,params,state){
 const date=params.get('recover');
 if(!date)return 30;
 const proof=state?.recoveryVocabByDay?.[date]?.[subject];
 const progress=globalThis.LuxRecoveryVocabSource?.(state,date,subject)?.task?.progress||0;
 const base=Math.max(0,Math.min(30,Number(proof?.originalCount??progress)||0));
 const correct=Object.values(proof?.items||{}).filter(Boolean).length;
 return Math.max(1,Math.min(30,30-base-correct));
}
function qp(v){if(typeof v!=`string`||v.length<2||v[0]!==`"`||v.at(-1)!==`"`)return v;try{let n=JSON.parse(v);return typeof n==`string`||typeof n==`number`?String(n):v}catch{return v.slice(1,-1)}}function readParams(){let p=typeof window===`undefined`?new URLSearchParams():new URLSearchParams(window.location.search),g=p.get.bind(p);return p.get=k=>{let v=g(k);return v==null?v:qp(v)},p}function mistakeBankSignature(subject,year,mode,topics){return JSON.stringify([subject,year,mode,topics.map(t=>t.topicId)])}
function resolveDailyAssignment(subject,params,daily=[],history={}){
 const recover=params.get('recover');
 if(recover&&/^\d{4}-\d{2}-\d{2}$/.test(recover)){
   // A Recovery practice must use the MISSED day's saved assignment.
   // Today's adaptive Year 9/Year 8 focus often targets a different topic.
   daily=Array.isArray(history?.[recover]?.tasks)?history[recover].tasks:[];
 }

 if(params.get(`daily`)!==`1`||params.get(`locked`)!==`1`)return null;
 const id=params.get(`task`),matches=t=>(t.id===`languages-standard`&&
   t.languageSplit?.[subject]?.subject===subject&&Number(t.languageSplit[subject].year)===8)||
   [t.assignedSubject,t.reviewSubject,t.focusSubject].includes(subject)||(()=>{try{const url=new URL(String(t.href||``),`https://scholar.invalid`);return url.pathname.replace(/\/$/,``)===`/study/${subject}/practise`}catch{return!1}})();
 let task=daily.find(t=>t.id===id&&matches(t));
 // Older review cards linked to y8-mastery before their catalogue topic was available.
 if(!task&&id===`y8-mastery`&&!params.get(`topic`))task=daily.find(t=>t.id===`year8-long-review`&&matches(t));
 return task||null;
}
// Shared by ordinary, fixed-slot, mixed and dated Recovery readers.
const u=(topic,options)=>readStudyPack(topic,{...options,questionsOnly:true});
function E(){const practiceRound=g.useSearch({select:search=>search.redo??''});const loadedCatalog=useLoadedCatalog();const [bioActive,setBioActive]=(0,w.useState)(false);let dailyParams=readParams(),{subject:e}=g.useParams(),dailyPlan=s(e=>e.daily),historyPlan=s(e=>e.dailyLog),assignment=resolveDailyAssignment(e,dailyParams,dailyPlan,historyPlan),canonicalTask=assignment?.id||dailyParams.get(`task`),t=C(e),n=S(e),[E,D]=(0,w.useState)([`year8long`,`mastery`,`standard`,`quick`,`weak`,`due`,`y8vocab`,`mistakes`].includes(dailyParams.get(`mode`))?dailyParams.get(`mode`):`standard`),[O,k]=(0,w.useState)(``),A=s(e=>e.reviews),vocabToday=s(e=>e.dailyVocabByDay),recoveryProgress=s(st=>st.recoveryVocabByDay?.[dailyParams.get(`recover`)]?.[e]),recoveryTaskProof=s(st=>st.recoveryTaskByDay?.[dailyParams.get(`recover`)]?.[canonicalTask]),spellingDue=s(e=>e.spellingDue),TS=s(e=>e.topicStats),SS=s(e=>e.skillStats),M=s(e=>e.lastTopic),storedYear=s(e=>e.year),N=(dailyParams.has('recover')&&Number(dailyParams.get('year'))===8?8:assignment?.assignedYear)|| (assignment?.id===`mistake-review`?assignment.reviewYear:dailyParams.get(`mode`)===`y8vocab`||[`french-vocab`,`latin-vocab`].includes(canonicalTask)?8:Number(dailyParams.get(`year`))===8?8:storedYear),dailyLocked=dailyParams.get(`daily`)===`1`&&dailyParams.get(`locked`)===`1`,pinnedTopic=dailyParams.get(`topic`)||assignment?.assignedTopic||assignment?.reviewTopic||assignment?.focusTopic||``,P=p(),F=v(e,N),I=(0,w.useMemo)(()=>e===`english`&&N===9&&!P?[]:y(e,N),[e,N,P,loadedCatalog]),R=l(),L=Object.entries(A||{}).filter(([qid,rv])=>rv?.due&&rv.due<=R&&(rv.topicId?I.some(t=>t.topicId===rv.topicId):I.some(t=>qid.includes(t.topicId)||qid.startsWith(t.topicId)))).length,[z,B]=(0,w.useState)([]),[V,H]=(0,w.useState)(!1),[loadedReview,reviewLoaded]=(0,w.useState)(!1);
const recoveryDate=dailyParams.get('recover');
const languageVocab=dailyLocked&&!recoveryDate&&usesLanguageVocabulary(assignment);
const gardenExit=globalThis.GardenWay?.current();
const frenchRecovery=!!(dailyLocked&&recoveryDate&&assignment&&N===8&&e==='french'&&
 ['standard','quick','mastery','year8long'].includes(E));
const biologyRecoveryKey=dailyLocked&&recoveryDate&&e==='biology'&&pinnedTopic
 ?JSON.stringify([recoveryDate,canonicalTask,N,E,pinnedTopic]):'';
const frenchBankKey=frenchRecovery?JSON.stringify([recoveryDate,canonicalTask,pinnedTopic,E,assignment.target,I.map(t=>t.topicId)]):'';
const [retryBank,reloadBank]=(0,w.useState)(0);
const [failedBank,setFailedBank]=(0,w.useState)('');
const [vocabReadIssue,setVocabReadIssue]=(0,w.useState)('');
const [draftReservationsReady,setDraftReservationsReady]=(0,w.useState)(()=>globalThis.LuxPracticeDrafts?.isReady()===true);
(0,w.useEffect)(()=>{
 if(!dailyLocked||draftReservationsReady)return;
 let active=true;
 const ready=()=>{if(active)setDraftReservationsReady(true)};
 Promise.resolve().then(()=>globalThis.LuxPracticeDrafts?.ready()).then(ready,ready);
 return()=>{active=false};
},[dailyLocked,draftReservationsReady]);
// Keep a failed assigned Biology load visible until an explicit Retry.
// Catalog hydration and incidental re-renders may rerun the load effect.
// They must not silently replace the error panel or start a competing quiz.
const biologyFailureRef=(0,w.useRef)(null);
const [scienceLoad,setScienceLoad]=(0,w.useState)({key:'',issue:null});
const verifiedScienceBank=(0,w.useRef)(null);
const scienceAssignmentKey=assignment?.scienceStandardB===true?JSON.stringify([assignment.planDate,assignment.scienceReleaseId,assignment.approvedQuestionIds,assignment.approvedConceptByQuestion]):'';
// A legacy Standard B pin can arrive after initial browser hydration. Track
// its identity too, so a previously cached bank cannot mask a new saved pin.
const legacyStandardBPinKey=dailyLocked&&!dailyParams.has('recover')&&canonicalTask==='y8-standard-b'&&assignment?.dailyV3===true&&assignment?.scienceStandardB!==true?JSON.stringify([assignment.planDate,assignment.assignedSubject,assignment.assignedYear,assignment.assignedTopic,assignment.target,assignment.approvedQuestionIds,assignment.approvedConceptByQuestion]):'';
// A verified bank belongs to the exact immutable assignment, not the transient catalogue.
const scienceBankScope=JSON.stringify([scienceAssignmentKey,R,e,N,E,O,pinnedTopic,canonicalTask,dailyParams.get('recover'),assignment?.supplyBlocked===true,assignment?.target,assignment?.assignedSubject,assignment?.assignedTopic,assignment?.assignedYear,assignment?.dailyV3,assignment?.approvedSlotVersion,retryBank]);
(0,w.useEffect)(()=>{if(typeof window===`undefined`)return;let t=qp(new URLSearchParams(window.location.search).get(`mode`)),n=[`quick`,`standard`,`mastery`,`weak`,`due`,`dictation`,`vocab`,`year8long`,`y8vocab`,`mistakes`];e===`french`&&N===9&&n.push(`exam`),e===`english`&&N===9&&n.push(`engmix`),e===`biology`&&n.push(`cellstructure`),e===`biology`&&N===9&&n.push(`biomix`),e===`chemistry`&&N===9&&n.push(`chemmix`),e===`physics`&&N===9&&n.push(`physmix`),t&&n.includes(t)&&D(t)},[e,N]),(0,w.useEffect)(()=>{if(dailyLocked&&pinnedTopic&&O!==pinnedTopic){k(pinnedTopic);return}if(!O&&pinnedTopic&&((!dailyLocked&&pinnedTopic==="all")||I.some(e=>e.topicId===pinnedTopic))){k(pinnedTopic);return}if(dailyLocked){if(pinnedTopic&&I.some(e=>e.topicId===pinnedTopic)){O!==pinnedTopic&&k(pinnedTopic);return}if(E===`year8long`){O!==`all`&&k(`all`);return}if(E===`y8vocab`){if(I.length&&O!==`y8vocab`)k(`y8vocab`);return}}!dailyLocked&&!pinnedTopic&&O&&O!==`all`&&!I.some(e=>e.topicId===O)&&k(``)},[O,M,I,dailyLocked,pinnedTopic,E]),(0,w.useEffect)(()=>{let t=!0;async function n(){
 if(biologyRecoveryKey&&biologyFailureRef.current?.key===biologyRecoveryKey&&
    biologyFailureRef.current.retry===retryBank)return;
 const reviewKey=mistakeBankSignature(e,N,E,I);reviewLoaded(!1);
 if(dailyLocked&&canonicalTask==='y8-standard-b'&&assignment?.scienceStandardB===true){
   if(verifiedScienceBank.current===scienceBankScope)return;
   H(true);
   B([]);
   setScienceLoad({key:scienceAssignmentKey,issue:null});
   try{
     const overlay=await loadScienceStandardBOverlay({dailyLocked,taskId:canonicalTask,assignment,subject:e,year:N,topicId:pinnedTopic,day:R,recovery:dailyParams.has('recover')});
     if(t){
       if(!overlay.issue&&overlay.items.length===overlay.required&&overlay.required===10)verifiedScienceBank.current=scienceBankScope;
       B(overlay.items);setScienceLoad({key:scienceAssignmentKey,issue:overlay.issue});reviewLoaded(reviewKey);
     }
   }finally{if(t)H(false)}
   return;
 }
 if(F){B([]);return}if(e===`english`&&N===9&&!P){B([]);return}if(e===`english`&&!I.length){B(b(N));return}
 // Year 8 English core labels describe the bundled bank, not JSON filenames.
 if(!dailyLocked&&e==='english'&&N===8&&I.every(row=>row.unitId==='english-core')){
   const selected=I.find(row=>row.topicId===O);
   const all=O==='all'||E==='weak'||E==='due';
   B(b(N).filter(row=>all||row.topic===selected?.title));
   H(false);reviewLoaded(reviewKey);return;
 }
 let n=E===`mistakes`?I:E===`y8vocab`?I:dailyLocked&&pinnedTopic?(I.some(t=>t.topicId===pinnedTopic)?I.filter(e=>e.topicId===pinnedTopic):[{topicId:pinnedTopic}]):E===`year8long`||E===`engmix`||E===`biomix`||E===`chemmix`||E===`physmix`?I:E===`exam`?I.filter(e=>e.unitId===`french-y9-assessment`):E===`due`||E===`weak`||O===`all`?I:O?I.filter(e=>e.topicId===O):dailyLocked?I.slice(0,1):[];
 if(frenchRecovery){
   H(true);
   const target=Math.max(1,Number(assignment.target)-Number(assignment.progress||0));
   const options={state:{...s.getState(),recoveryReceipts:listRecoveryReceipts()},
     date:recoveryDate,taskId:canonicalTask,subject:e,year:N,topicId:pinnedTopic,size:target,mode:E};
   try{
     const pick=rows=>selectDiverseRecoveryQuestions([],rows,options,RQ,selectProgressionQuestions);
     const result=await loadFrenchRecoveryBank({catalog:I,topicId:pinnedTopic,needed:target,
       readTopic:u,pick,active:()=>t});
     if(t){
       B(result.rows);
       setFailedBank(result.failed?frenchBankKey:'');
       reviewLoaded(frenchBankKey);
     }
   }finally{if(t)H(false)}
   return;
 }
 // Latin Recovery previously loaded ONLY the depleted assigned topic.
 // The existing safe cross-topic Recovery allocator cannot use alternatives
 // until their real Year 8 bank files are present in 'z'. Never reassign the
 // missed-day card; this only offers additional genuine unanswered questions.
 if(dailyLocked&&dailyParams.has('recover')&&assignment&&N===8&&e==='latin'&&
    ['standard','quick','mastery','year8long'].includes(E)){
   const fallbacks=latinRecoveryYear8Sources(I,pinnedTopic,s.getState()?.seenCorrect,12);
   const known=new Set(n.map(t=>t.topicId));
   n=[...n,...fallbacks.filter(t=>!known.has(t.topicId))];
   // A completely mastered vocabulary-stage pool is NOT the end of Year 8
   // Latin: the audited inventory includes grammar, verbs and translation.
   // Lazy-load the manifest only for this dated Latin Recovery (not all
   // Practice visits) and offer genuine uncredited concept groups.
   try{
     const {year8TopicSupply,year8CorrectQuestionIds}=
       await import('./question-supply-preflight-20261111.js?runtime=a168202701010001');
     if(!t)return;
     const recoveryState=s.getState();
     const correctIds=year8CorrectQuestionIds(recoveryState,'latin');
     const extended=latinRecoveryYear8ExtendedSources(I,pinnedTopic,
       id=>year8TopicSupply(id,recoveryState,{correctIds,countReservations:false}),12);
     const loaded=new Set(n.map(topic=>topic.topicId));
     n=[...n,...extended.filter(topic=>!loaded.has(topic.topicId))];
   }catch(error){
     console.warn('Latin Year 8 Recovery extended question sources unavailable:',error);
   }
 }
 // The November 8 Chemistry Recovery can run out of unused questions in
 // its originally assigned topic (e.g. 7 available for a 10-answer task).
 // Load actual ENABLED Year 8 packs of the SAME science subject. The dated
 // allocator takes only fresh, non-duplicate, formally eligible questions.
 // No Year 9, preview topic, unrelated subject or review-task reassignment.
 if(dailyLocked&&dailyParams.has('recover')&&assignment&&N===8&&
    ['chemistry','biology','physics'].includes(e)&&
    ['standard','quick','mastery','year8long'].includes(E)&&pinnedTopic){
   n=[...n,...year8ScienceRecoveryTopics(I,e,pinnedTopic,n)];
 }
 if(E==='y8vocab'&&n.length){
   H(true);setVocabReadIssue('');
   try{
    let learning={};
    if(!languageVocab)learning=JSON.parse(localStorage.getItem('lux-topic-learning-v1')||'{}');
    const assigned=n.filter(row=>learning[row.topicId]!==false);
    const rows=await readVocabularyRows(e,assigned,u,h);
    if(t){B(rows);reviewLoaded(reviewKey)}
   }catch(error){if(t)setVocabReadIssue(error.message||'Vocabulary read failed')}
   finally{if(t)H(false)}
   return;
 }
 if(!n.length){H(false);B([]);reviewLoaded(!1);return}H(!0);try{let assignedLoadFailed=false;
 const banks=await Promise.all(n.map(async topic=>{
   try{return await u(topic.topicId,{manualRetryOnly:Boolean(biologyRecoveryKey&&topic.topicId===pinnedTopic)})}
   catch{
     if(biologyRecoveryKey&&topic.topicId===pinnedTopic)assignedLoadFailed=true;
     return null;
   }
 }));
 if(!t)return;
 if(biologyRecoveryKey){
   biologyFailureRef.current=assignedLoadFailed?{key:biologyRecoveryKey,retry:retryBank}:null;
   setFailedBank(assignedLoadFailed?biologyRecoveryKey:'');
 }
 let rows=banks.filter(Boolean).flatMap(e=>h(e,{includePreview:!0})).filter(q=>!(/this Latin entry/i.test(String(q.prompt||``))&&!String(q.stimulus?.text||``).trim()));
 // Saved, non-overlay Standard B pins may refer to questions added after
 // the legacy topic URL was cached. Revalidate the exact saved IDs against
 // a fresh topic response; never replace a missing pin with an arbitrary item.
 if(dailyLocked&&!dailyParams.has('recover')&&canonicalTask==='y8-standard-b'&&
    assignment?.dailyV3===true&&assignment?.scienceStandardB!==true&&
    assignment.assignedSubject===e&&assignment.assignedTopic===pinnedTopic&&
    Number(assignment.assignedYear)===N&&/^[a-z0-9-]+$/.test(pinnedTopic)){
   const input={dailyLocked,taskId:canonicalTask,assignment,subject:e,year:N,topicId:pinnedTopic,day:R};
   const initial=pinnedV3DailyPractice({...input,questions:rows});
   if(initial.applicable&&initial.issue){
     const controller=new AbortController();
     const timer=setTimeout(()=>controller.abort(),8000);
     try{
       const response=await fetch('/content/topics/'+encodeURIComponent(pinnedTopic)+'.json?v=20261213-pinned-bank-retry1',{cache:'no-store',signal:controller.signal});
       if(!response.ok)throw Error('Assigned topic unavailable');
       const bank=await response.json();
       if(bank.topicId!==pinnedTopic||bank.subject!==e||Number(bank.year)!==N)throw Error('Assigned topic mismatch');
       const refreshed=h(bank,{includePreview:false}).filter(q=>q.status==='enabled'&&q.preview!==true&&q.formal!==false);
       const verified=pinnedV3DailyPractice({...input,questions:refreshed});
       if(!verified.applicable||verified.issue||verified.items.some(q=>q.conceptId!==assignment.approvedConceptByQuestion?.[q.id]))throw Error('Assigned IDs or concepts not verified');
       rows=refreshed;
     }catch(error){console.warn('Pinned Daily topic refresh unavailable:',error)}
     finally{clearTimeout(timer)}
   }
 }
 if(t){B(rows);reviewLoaded(reviewKey)}}finally{t&&H(!1)}}return n(),()=>{t=!1}},[e,N,O,E,F,P,pinnedTopic,I,frenchBankKey,biologyRecoveryKey,retryBank,scienceAssignmentKey,legacyStandardBPinKey,languageVocab]);const recoverySize=(0,w.useRef)(recoveryPracticeSize(e,dailyParams,s.getState())).current,[vocabSeed]=(0,w.useState)(()=>String(R)+":"+Math.random()+":"+Date.now()),vocabSessionSeed=vocabSeed+":"+practiceRound;const lockedRemainingRef=(0,w.useRef)({key:'',remaining:null});
const remainingKey=[R,e,N,E,canonicalTask,assignment?.assignedTopic,assignment?.target,assignment?.eligibilityVersion,practiceRound,dailyParams.get('recover')||''].join(':');
if(lockedRemainingRef.current.key!==remainingKey){
 const target=Math.max(0,Number(assignment?.target)||0);
 const credited=Math.max(0,Math.min(target,Number(assignment?.progress)||0));
 // Freeze the initial vocabulary set size while correct answers update today's total.
 const remaining=dailyLocked&&E==='y8vocab'&&!dailyParams.has('recover')
   ?30-dailyVocabTotal(s.getState(),e,R).progress:target-credited;
 lockedRemainingRef.current={key:remainingKey,remaining:Math.max(0,remaining)};
}
let W=dailyLocked&&dailyParams.has('recover')&&E!==`y8vocab`&&assignment?.target?Math.max(1,lockedRemainingRef.current.remaining):E===`mistakes`?Math.max(1,assignment?.target||10):E===`y8vocab`?(dailyLocked&&!dailyParams.has('recover')?Math.max(1,lockedRemainingRef.current.remaining):recoverySize):dailyLocked&&assignment?.target&&!dailyParams.has('recover')&&String(assignment?.href||``).includes(`mode=${E}`)?lockedRemainingRef.current.remaining:dailyLocked&&E===`mastery`&&/^y8-mastery-(?:a|b|topup-a|topup-b)$/.test(canonicalTask||``)?Math.max(15,Number(assignment?.target)||20):E===`due`&&dailyLocked&&assignment?.masteryCheck?5:E===`quick`?5:E===`biomix`?16:E===`year8long`||E===`mastery`||E===`exam`||E===`engmix`||E===`chemmix`||E===`physmix`?15:10;
if(dailyLocked&&!dailyParams.has('recover')&&assignment&&
   Number(assignment.progress)<Number(assignment.target)&&
   ['standard','quick','weak','due','y8vocab'].includes(E)&&
   !(E==='y8vocab'&&(assignment.vocabSplit===true||languageVocab))){
  // Keep legacy continuation practice sets useful. V3 split vocabulary has
  // exact remaining 20+10 credits: demanding five when only 1–4 remain
  // leaves the frozen-player readiness check permanently false.
  W=Math.max(W,5);
}
const academicHolds=dailyLocked&&assignment?.dailyV3===true&&!dailyParams.has('recover')&&E!=='y8vocab'&&typeof localStorage!=='undefined'
 ?dailyAcademicReservations(localStorage,R,s.getState(),canonicalTask):null;
const eligibleBank=academicHolds?z.filter(q=>!dailyQuestionReserved(q,academicHolds)):z;
const U=(0,w.useMemo)(()=>{let t=e===`biology`&&N===9&&E!==`due`&&E!==`weak`?eligibleBank.filter(q=>q.format!==`spelling_restore`):eligibleBank;if(e===`french`&&!['mistakes','y8vocab'].includes(E))t=uniqueFrenchQuestions(t,s.getState(),E);if(E===`mistakes`)return t.filter(q=>assignment?.reviewQuestionIds?.includes(q.id)).map((q,i)=>({...q,_adaptiveRank:i}));if(E===`y8vocab`){const chosen=buildDaily30(e,t,I,TS,SS,A,R,pinnedTopic,vocabToday,spellingDue,vocabSessionSeed,W,languageVocab?assignment:null);return dailyLocked?chosen:chosen.map(q=>({...q,_dailyVocab:null}));}if(dailyLocked&&[`y8-practise`,`y8-mastery`].includes(canonicalTask)&&pinnedTopic)return selectProgressionQuestions(RQ(t,e,W),E,W);if(E===`year8long`){let formal=t.filter(q=>q.formal!==!1),longFormats=new Set([`extended_response`,`mark_points`,`controlled_translation`,`practical_design`,`sequence`,`unordered_set`]),long=RQ(formal.filter(q=>longFormats.has(q.format)),e,2),used=new Set(long.map(q=>q.id)),rest=RQ(formal.filter(q=>!used.has(q.id)),e,Math.max(0,W-long.length)),mixed=[...long,...rest].slice(0,W).map((q,i)=>({...q,_adaptiveRank:i,_adaptiveBucket:i<long.length?`year8-long-form`:`year8-consolidation`,_dailyYear8:!0}));return FD(mixed,W).slice(0,W)}if(E===`physmix`){let formal=t.filter(q=>q.formal!==!1),num=q=>Number(String(q.topicId||``).match(/phys-y9-p(\d+)/)?.[1]||0),groups=[formal.filter(q=>num(q)>=1&&num(q)<=8),formal.filter(q=>num(q)>=9&&num(q)<=15),formal.filter(q=>num(q)>=16&&num(q)<=18)],quota=5,ranked=groups.map(items=>{let picked=[],used=new Set,take=pool=>{let q=RQ(pool.filter(x=>!used.has(x.id)),e,1)[0];q&&(used.add(q.id),picked.push(q))};take(items.filter(x=>x.format===`mc_single`));take(items.filter(x=>x.format===`typed_exact`||x.format===`typed_short`));take(items.filter(x=>x.format===`mark_points`));take(items.filter(x=>[`calculation`,`matching`,`sorting`,`diagram_label`,`word_tiles`].includes(x.format)));for(let q of RQ(items.filter(x=>!used.has(x.id)),e,quota-picked.length)){if(picked.length>=quota)break;used.add(q.id),picked.push(q)}return picked.slice(0,quota)}),mixed=[];for(let i=0;i<quota;i++)for(let items of ranked)if(items[i])mixed.push({...items[i],_adaptiveRank:mixed.length,_adaptiveBucket:`physics-mix`});return FD(mixed,W).slice(0,W)}if(E===`chemmix`){let formal=t.filter(q=>q.formal!==!1),num=q=>Number(String(q.topicId||``).match(/chem-y9-c(\d+)/)?.[1]||0),groups=[formal.filter(q=>num(q)>=1&&num(q)<=7),formal.filter(q=>num(q)>=8&&num(q)<=14),formal.filter(q=>num(q)>=15&&num(q)<=17)],quota=5,ranked=groups.map(items=>{let picked=[],used=new Set,take=pool=>{let q=RQ(pool.filter(x=>!used.has(x.id)),e,1)[0];q&&(used.add(q.id),picked.push(q))};take(items.filter(x=>x.format===`mc_single`));take(items.filter(x=>x.format===`typed_exact`||x.format===`typed_short`));take(items.filter(x=>x.format===`mark_points`));take(items.filter(x=>[`calculation`,`matching`,`sorting`,`diagram_label`,`word_tiles`,`practical_design`].includes(x.format)));for(let q of RQ(items.filter(x=>!used.has(x.id)),e,quota-picked.length)){if(picked.length>=quota)break;used.add(q.id),picked.push(q)}return picked.slice(0,quota)}),mixed=[];for(let i=0;i<quota;i++)for(let items of ranked)if(items[i])mixed.push({...items[i],_adaptiveRank:mixed.length,_adaptiveBucket:`chemistry-mix`});return FD(mixed,W).slice(0,W)}if(E===`biomix`){let formal=t.filter(q=>q.formal!==!1),topicIds=[...new Set(I.map(x=>x.topicId).filter(Boolean))],lanes=[q=>q.format===`mc_single`,q=>q.format===`typed_exact`||q.format===`typed_short`,q=>q.format===`mark_points`,q=>[`calculation`,`matching`,`sorting`,`diagram_label`,`word_tiles`,`practical_design`,`unordered_set`,`extended_response`,`sequence`].includes(q.format)],onePerTopic=topicIds.map((id,idx)=>{let items=formal.filter(q=>q.topicId===id),preferred=items.filter(lanes[idx%lanes.length]),q=RQ(preferred.length?preferred:items,e,1)[0];return q?{...q,_adaptiveBucket:`biology-mix-topic`}:null}).filter(Boolean),ranked=RQ(onePerTopic,e,W);return FD(ranked,W).slice(0,W)}if(E===`engmix`){let formal=t.filter(q=>q.formal!==!1),groups=[...new Set(formal.map(q=>I.find(x=>x.topicId===q.topicId)?.unitId).filter(Boolean))].map(unit=>formal.filter(q=>I.find(x=>x.topicId===q.topicId)?.unitId===unit)),quota=Math.ceil(W/Math.max(1,groups.length)),ranked=groups.map(items=>{let picked=[],used=new Set;for(let format of[`typed_equivalent`,`mark_points`,`mc_single`]){let q=RQ(items.filter(x=>x.format===format),e,1)[0];q&&!used.has(q.id)&&(used.add(q.id),picked.push(q))}if(picked.length<quota){for(let q of RQ(items.filter(x=>!used.has(x.id)),e,quota-picked.length)){if(picked.length>=quota)break;used.add(q.id),picked.push(q)}}return picked.slice(0,quota)}),mixed=[],max=Math.max(0,...ranked.map(items=>items.length));for(let i=0;i<max&&mixed.length<W;i++)for(let items of ranked)if(items[i]&&mixed.length<W)mixed.push({...items[i],_adaptiveRank:mixed.length,_adaptiveBucket:`english-mix`});return mixed}if(E===`exam`){let groups=[...new Map(t.map(q=>[q.topicId,[]])).keys()].map(id=>[id,t.filter(q=>q.topicId===id)]),quota=Math.ceil(W/Math.max(1,groups.length)),ranked=groups.map(([,items])=>{let long=RQ(items.filter(q=>q.format===`extended_response`),e,1)[0],rest=RQ(items.filter(q=>q.id!==long?.id),e,Math.max(0,quota-(long?1:0)));return long?[{...long,_adaptiveBucket:`exam-production`},...rest]:rest}),mixed=[],max=Math.max(0,...ranked.map(items=>items.length));for(let i=0;i<max&&mixed.length<W;i++)for(let items of ranked)if(items[i]&&mixed.length<W)mixed.push({...items[i],_adaptiveRank:mixed.length,_adaptiveBucket:items[i]._adaptiveBucket||`exam`});return e===`french`?FD(mixed,W):mixed}if(dailyLocked&&pinnedTopic&&(canonicalTask===`weakness-review`||canonicalTask===`due-review`)){const scoped=t.filter(q=>q.topicId===pinnedTopic);return selectProgressionQuestions(RQ(scoped.length?scoped:t,e,W),`standard`,W)}if(E===`due`){let dueIds=Object.entries(A).filter(([,rv])=>rv.due<=R).map(([id])=>id);t=t.filter(q=>dueIds.includes(q.id)||GQS(q,e).some(id=>SS[id]?.retentionDue&&SS[id].retentionDue<=R))}else if(E===`weak`){t=t.filter(q=>{let topic=TS[q.topicId],topicWeak=!!topic&&topic.attempted>=2&&topic.state!==`mastered`,skillWeak=GQS(q,e).some(id=>{let st=SS[id];if(!st||st.attempted<2)return!1;let acc=Number.isFinite(st.accuracy)?st.accuracy:(st.correct||0)/Math.max(1,st.attempted||0);return acc<.8});return topicWeak||skillWeak})}let ranked=RQ(t,e,W);return ranked.slice(0,Math.min(ranked.length,W+6))},[z,E,R,W,e,I,A,TS,SS,vocabToday,spellingDue,pinnedTopic,assignment,eligibleBank.map(q=>q.id).join("|")]),
// Standard V3 submissions must show the exact individually QA-whitelisted IDs.
// The legacy filler, adaptive ranking and retry bank must never override them.
v3Pin=pinnedV3DailyPractice({dailyLocked,taskId:canonicalTask,
 assignment,subject:e,year:N,topicId:pinnedTopic,day:R,
 recovery:dailyParams.has('recover'),questions:z,journal:s.getState().formalAttemptLog||[]}),
sessionSnapshot=(0,w.useRef)(null),pinnedSnapshot=(0,w.useRef)(null),
sessionKey=[R,frenchBankKey,e,N,E,O,assignment?.eligibilityVersion,practiceRound,dailyParams.get(`task`)||``,dailyParams.get(`recover`)||``].join(`:`),
// A started, frozen Daily quiz must not remount when its first credit
// makes the historical retry lookup eligible. The lookup belongs to entry,
// before the current session is mounted, not to its own in-flight answers.
hasFrozenDailySession=!!(dailyLocked&&sessionSnapshot.current?.key===sessionKey&&sessionSnapshot.current.items.length>=W&&W>0),
retryConfig={day:R,taskId:canonicalTask,subject:e,year:N,topicId:pinnedTopic,mode:E},
retryKey=[R,canonicalTask,e,N,pinnedTopic,E].join('|'),
[retryLoaded,setRetryLoaded]=(0,w.useState)({key:'',receipt:null}),
retrySync=dailyLocked&&!dailyParams.has('recover')?readDailyRetryReceiptSync(retryConfig):null,
needRetryLookup=!!(dailyLocked&&!hasFrozenDailySession&&!v3Pin.applicable&&!dailyParams.has('recover')&&assignment?.target&&
 Number(assignment?.progress)>0&&Number(assignment.progress)<Number(assignment.target)&&
 E!==`y8vocab`),
retryReady=!needRetryLookup||!!retrySync||retryLoaded.key===retryKey,
retryData=retryLoaded.key===retryKey?retryLoaded.receipt||retrySync:retrySync,
retryEffect=(0,w.useEffect)(()=>{
 if(!needRetryLookup)return;
 let alive=true;
 void readDailyRetryReceipt(retryConfig).then(receipt=>{
  if(alive)setRetryLoaded({key:retryKey,receipt});
 }).catch(()=>{if(alive)setRetryLoaded({key:retryKey,receipt:null})});
 return()=>{alive=false};
},[retryKey,needRetryLookup]),
// This same-day vocabulary path already uses its own eligibility and
// credited-concept selector. It never consumes the academic candidate list.
dedicatedVocab=languageVocab&&E==='y8vocab',
dailyReservations=dedicatedVocab?null:otherYear8DailyReservations(s.getState(),z,{day:R,taskId:canonicalTask,subject:e,year:N,topicId:pinnedTopic,recoveryDate:dailyParams.get('recover')||null}),
safeU=dedicatedVocab?U:excludeOtherYear8Reservations(enforceDistinctYear8MasteryAfterRetry(selectUnfinishedDailyQuestions(selectDiverseRecoveryQuestions(fillDailyLockedQuestions(U,eligibleBank,{locked:dailyLocked,mode:E,size:W,topicId:pinnedTopic,subject:e,
 requireDistinctConcepts:dailyLocked&&N===8&&(E===`mastery`||(e===`latin`&&E===`standard`&&canonicalTask===`latin-standard`&&!Number(assignment?.progress))),
 reservedIds:dailyReservations,
 correctIds:(()=>{const state=s.getState();const ids=dailyCorrectQuestionIds(state,{day:R,taskId:canonicalTask,subject:e,year:N,topicId:pinnedTopic});
 if(dailyLocked&&!dailyParams.has('recover')&&['standard','quick','mastery'].includes(E))
  for(const [id,count] of Object.entries(state.seenCorrect||{}))if(Number(count)>0)ids.add(String(id));
 return ids;})()},RQ,selectProgressionQuestions),eligibleBank,{
 state:{...s.getState(),recoveryReceipts:listRecoveryReceipts()},
 date:dailyParams.get('recover')||null,taskId:canonicalTask,subject:e,year:N,
 topicId:pinnedTopic,size:W,mode:E,reviewQuestionIds:assignment?.reviewQuestionIds
},RQ,selectProgressionQuestions),eligibleBank,{
 // Today's retry receipts must never replace a different missed day's Recovery pool.
 state:dailyParams.has('recover')?null:s.getState(),receipt:retryData,day:R,taskId:canonicalTask,subject:e,
 year:N,topicId:pinnedTopic,mode:E,remaining:W
}),eligibleBank,{locked:dailyLocked&&!dailyParams.has("recover"),year:N,mode:E,seenCorrect:s.getState().seenCorrect,
 creditedIds:dailyCorrectQuestionIds(s.getState(),{day:R,taskId:canonicalTask,subject:e,year:N,topicId:pinnedTopic})}),dailyReservations),
freshRecoverySafeU=languageVocab&&E==='y8vocab'?U:academicHolds?safeU.filter(q=>!dailyQuestionReserved(q,academicHolds)):safeU,
intendedMode=dailyParams.get(`mode`);
if(sessionSnapshot.current?.key!==sessionKey)sessionSnapshot.current=null;
const fullFrenchSetReady=!frenchRecovery||(loadedReview===frenchBankKey&&safeU.length>=W);
const keepSession=E!=='y8vocab'||((assignment?.vocabSplit||languageVocab)&&!dailyParams.has('recover'));
// Do not mount today's protected vocabulary player until the selector has
// settled. Once the full set is frozen, incidental catalog reloads must not
// unmount the editor or discard its blank-submit/answer feedback state.
const fixedVocab=dailyLocked&&E==='y8vocab'&&(assignment?.vocabSplit===true||languageVocab)&&!dailyParams.has('recover');
const vocabReady=!fixedVocab||(O==='y8vocab'&&freshRecoverySafeU.length>=W);
const assignedBankReady=!biologyRecoveryKey||failedBank!==biologyRecoveryKey;
if(draftReservationsReady&&vocabReady&&assignedBankReady&&fullFrenchSetReady&&dailyLocked&&keepSession&&(!intendedMode||E===intendedMode)&&!V&&retryReady&&freshRecoverySafeU.length&&!sessionSnapshot.current)
 sessionSnapshot.current={key:sessionKey,items:N===8?freshRecoverySafeU.map(q=>({...q,_dailyYear8:!0})):freshRecoverySafeU};
const sessionItemsRaw=dailyLocked&&keepSession&&sessionSnapshot.current?.key===sessionKey
 ?sessionSnapshot.current.items:!retryReady?[]:dailyLocked&&N===8?freshRecoverySafeU.map(q=>({...q,_dailyYear8:!0})):freshRecoverySafeU;
const pinSource=canonicalTask==='languages-standard'?assignment?.languageSplit?.[e]:assignment;
const pinScope=JSON.stringify([assignment?.planDate,canonicalTask,e,N,pinnedTopic,assignment?.supplyBlocked===true,
 pinSource?.subject||pinSource?.assignedSubject,pinSource?.year||pinSource?.assignedYear,pinSource?.topicId||pinSource?.assignedTopic,
 pinSource?.target,pinSource?.approvedQuestionIds,pinSource?.approvedConceptByQuestion]);
pinnedSnapshot.current=freezePinnedPractice(pinnedSnapshot.current,{key:sessionKey,scope:pinScope,pin:v3Pin,ready:!V,year:N});
const sessionItems=v3Pin.applicable?(pinnedSnapshot.current?.items||v3Pin.items):sessionItemsRaw;
// The frozen assignment is already verified. Catalogue refresh can continue
// in the background; its loading state must not replace the active editor.
const frozenDailyReady=dailyLocked&&!dailyParams.has('recover')&&!v3Pin.applicable&&W>0&&
 (!pinnedTopic||O===pinnedTopic)&&sessionSnapshot.current?.key===sessionKey&&sessionSnapshot.current.items.length>=W;
const frozenVocabReady=fixedVocab&&O==='y8vocab'&&frozenDailyReady;

// Capacity shortfall is a content/assignment problem, never evidence of Mastery.
// Do NOT reduce a saved Daily target, mark a task done, or rewrite dailyLog
// simply because the current bank contains no unused questions. Keep any
// already-credited attempts and the original pinned assignment intact.
const stillNeeded=Math.max(0,(Number(assignment?.target)||0)-(Number(assignment?.progress)||0));
const actualRequiredRaw=dailyLocked&&!dailyParams.has('recover')&&stillNeeded>0?Math.min(W,stillNeeded):W;
const actualRequired=v3Pin.applicable?Math.min(actualRequiredRaw,pinnedSnapshot.current?.required??v3Pin.required):actualRequiredRaw;
const vocabShortage=fixedVocab&&!V&&loadedCatalog&&loadedReview&&O==='y8vocab'&&!frozenVocabReady;
const dailyQuestionShortage=dailyLocked&&E!=='y8vocab'&&retryReady&&!V&&actualRequired>0&&z.length>0&&sessionItems.length<actualRequired;
const G=[{id:`quick`,label:`Quick 5`,hint:`Warm-up`},{id:`standard`,label:`Standard 10`,hint:`A focused set`},{id:`mastery`,label:dailyLocked&&/^y8-mastery-(?:a|b|topup-a|topup-b)$/.test(canonicalTask||``)?`Mastery ${assignment?.target||20}`:`Mastery 15`,hint:`Stay until it sticks`},...e===`french`&&N===9?[{id:`exam`,label:`Exam Mix 15`,hint:`15 mixed questions · includes production`}]:[],...e===`english`&&N===9?[{id:`engmix`,label:`Year 9 Mix 15`,hint:`5 units · recall + analysis + MC`}]:[],...e===`biology`?[{id:`cellstructure`,label:`Cell structure · 72`,hint:`School assessment revision · short answers + diagrams`}]:[],...e===`biology`&&N===9?[{id:`biomix`,label:`Year 9 Mix 16`,hint:`All 16 topics · one question per topic · varied skills`}]:[],...e===`chemistry`&&N===9?[{id:`chemmix`,label:`Year 9 Mix 15`,hint:`Atoms + organic/rates + atmosphere · varied skills`}]:[],...e===`physics`&&N===9?[{id:`physmix`,label:`Year 9 Mix 15`,hint:`Autumn + Spring + Summer · varied skills`}]:[],{id:`weak`,label:`Weakness Review`,hint:`Target gaps`},{id:`due`,label:`Due Review`,hint:L?`${L} waiting`:`Nothing due`},...n?[{id:`dictation`,label:`Dictation`,hint:e===`french`?`Use the learned vocabulary bank`:`Spelling from the learned word bank`},{id:`vocab`,label:`Vocabulary Bank`,hint:e===`french`?`Year 7–8 revision words`:`Full learned word bank`}]:[]];
// When a saved previous-mistake ID is retired, reassign only a real
// earlier wrong question present in the loaded bank. Never invent an answer.
(0,w.useEffect)(()=>{
 if(E!==`mistakes`||!dailyLocked||canonicalTask!==`mistake-review`||V||loadedReview!==mistakeBankSignature(e,N,E,I)||!I.length||!assignment?.reviewQuestionIds?.length)return;
 const matched=[...new Set(z.filter(q=>assignment.reviewQuestionIds.includes(q.id)).map(q=>q.id))];
 if(matched.length===new Set(assignment.reviewQuestionIds).size)return;
 const candidate=matched.length?null:z.find(q=>{
   const record=A?.[q.id],date=record?.lastWrong||record?.last||String(record?.lastAt||``).slice(0,10);
   return record&&!record.repair&&record.subject===e&&date&&date<R&&
    (record.wrong===true||(record.mistakeFollowup&&record.due<=R));
 });
 const state=s.getState(),task=state.daily?.find(t=>t.id===`mistake-review`);
 if(!task||task.planDate!==R||task.reviewUnavailable)return;
 if(!matched.length&&!candidate){
   const lost=task.reviewQuestionIds||[];
   const all={...(state.reviewUnavailableByDay||{})};
   all[R]=[...new Set([...(all[R]||[]),...lost])];
   s.setState({reviewUnavailableByDay:all});
   return;
 }
 const ids=matched.length?matched:[candidate.id];
 const completed=(task.reviewCompletedIds||[]).filter(id=>ids.includes(id));
 const topics=[...new Set(z.filter(q=>ids.includes(q.id)).map(q=>q.topicId).filter(Boolean))];
 publishProgress(s,state,{daily:state.daily.map(t=>t.id!==`mistake-review`?t:{
  ...t,reviewQuestionIds:ids,reviewTopicIds:topics,
  reviewCompletedIds:completed,reviewAutoReassigned:true,target:ids.length,progress:completed.length,
  detail:`Available previous mistakes are assigned for revision.`
 })});
},[E,dailyLocked,canonicalTask,V,loadedReview,I,z,assignment,A,R,e]);
if(scienceAssignmentKey&&scienceLoad.key===scienceAssignmentKey&&scienceLoad.issue&&!V)
 return (0,T.jsxs)(x,{className:'p-6 space-y-3',children:[
   (0,T.jsx)('p',{role:'status',children:dailyParams.has('recover')?'This new Science Standard B assignment is not yet supported by Recovery. Your saved answers are kept.':'The assigned Science questions could not be verified or loaded. Your saved answers are kept.'}),
   !dailyParams.has('recover')?(0,T.jsx)('button',{type:'button',className:'btn-primary',onClick:()=>reloadBank(value=>value+1),children:'Retry loading questions'}):null]});
if(v3RecoveryPending(historyPlan,dailyParams.get('recover')))
 return (0,T.jsxs)(x,{className:'p-6 space-y-3',children:[
   (0,T.jsx)('p',{role:'status',children:'Daily V3 Recovery is not yet available for this date. Your saved progress is kept.'}),
   (0,T.jsx)('a',{href:gardenExit?.href||'/',className:'btn-primary',children:'Return to '+(gardenExit?.label||'Home')})]});
if(biologyRecoveryKey&&failedBank===biologyRecoveryKey)
 return (0,T.jsxs)(x,{className:'p-6',children:[
   (0,T.jsx)('p',{role:'status',children:V?'Loading your assigned Biology questions…':'The assigned Biology questions could not load. Your saved answers are kept.'}),
   (0,T.jsx)('button',{type:'button',className:'btn-primary',disabled:V,onClick:()=>reloadBank(value=>value+1),children:'Retry loading questions'})]});
if(frenchRecovery&&(!loadedCatalog||loadedReview!==frenchBankKey||V))
 return (0,T.jsx)(x,{className:'p-6',children:'Finding fresh Year 8 French questions for this Recovery task…'});
if(frenchRecovery&&failedBank===frenchBankKey&&sessionItems.length<W)
 return (0,T.jsxs)(x,{className:'p-6 space-y-3',children:[
   (0,T.jsx)('p',{children:'Some French questions could not be loaded. Reconnect and retry to continue this Recovery task.'}),
   (0,T.jsx)('button',{className:'btn-primary',onClick:()=>reloadBank(value=>value+1),children:'Retry loading questions'})]});
if(fixedVocab&&vocabReadIssue&&!frozenVocabReady)return (0,T.jsxs)(x,{className:'p-6 space-y-3',children:[
 (0,T.jsx)('p',{role:'status',children:'The assigned vocabulary could not load. Your answers are saved.'}),
 (0,T.jsx)('button',{type:'button',onClick:()=>reloadBank(n=>n+1),children:'Retry loading vocabulary'})
]});
if(vocabShortage)return (0,T.jsxs)(x,{className:'p-6 space-y-3',children:[
 (0,T.jsx)('p',{role:'status',children:'Only '+freshRecoverySafeU.length+' eligible words are ready for the '+W+' remaining answers. Your earlier answers are saved.'}),
 (0,T.jsx)('button',{type:'button',onClick:()=>reloadBank(value=>value+1),children:'Recheck assigned vocabulary'})
]});
return dailyLocked&&(!draftReservationsReady||!retryReady)?(0,T.jsx)(`div`,{className:`p-6 text-sm text-muted`,children:`Restoring your unfinished Daily questions…`}):F?(0,T.jsxs)(x,{className:`p-6`,children:[(0,T.jsx)(`h1`,{className:`font-display text-3xl font-semibold`,children:`Year 9 French is waiting`}),(0,T.jsx)(`p`,{className:`mt-2 text-muted`,children:`There is no verified Year 9 French question bank yet. Open Previous year revision for Year 8.`})]}):(0,T.jsxs)(`div`,{className:`lux-practice-view space-y-5`,children:[(0,T.jsxs)(`p`,{className:`text-xs text-muted`,children:[(0,T.jsx)(r,{to:`/study/$subject`,params:{subject:e},className:`hover:text-ink`,children:t.name}),` `,`· Practise`]}),(0,T.jsxs)(`header`,{children:[(0,T.jsxs)(`h1`,{className:`font-display text-4xl font-semibold`,children:[t.name,` · Practise`]}),(0,T.jsx)(`p`,{className:`mt-2 text-muted`,children:`Notes first, then easier questions before harder ones.`}),dailyLocked?(0,T.jsx)(`div`,{className:`mt-3 rounded-lg bg-sage/60 px-3 py-2 text-sm text-navy`,children:assignment?.curriculumVersion?`Year ${N} · ${assignment?.masteryCheck?`Mastery recall (Day 2/7): five questions`:E===`mastery`?`Mastery: 17/20 correct, 3 independent answers`:`Foundation: recall and build`} · assigned topic`:N===8?E===`y8vocab`?`${e===`french`?`French`:`Latin`} Vocabulary 30 · ${languageVocab?'30 distinct correct words from the language bank.':assignment?.vocabSplit?'20 Year 7–8 words and 10 Year 9 words. Due mistakes come first.':'Year 7–8 words and phrases only. Due mistakes come first.'} English ↔ French/Latin recall; questions are assigned.`:(E===`mastery`||E===`year8long`)?`Year 8 topic mastery · assigned. You cannot change the topic.`:`Year 8 topic practise · assigned. You cannot change the topic.`:`Today’s assigned focus · topic and mode locked`}):(0,T.jsx)(`div`,{className:`mt-3`,children:(0,T.jsx)(YS,{subjectName:t.name})})]}),dailyLocked?(0,T.jsx)(x,{className:`p-4 text-sm`,children:dailyParams.get(`recover`)?(E===`y8vocab`?`Recovery · ${dailyParams.get(`recover`)} · ${Object.values(recoveryProgress?.items||{}).filter(Boolean).length}/${recoveryProgress?.totalNeeded||(30-(globalThis.LuxRecoveryVocabSource?.(s.getState(),dailyParams.get(`recover`),e)?.task?.progress||0)+5)} correct. This credits the missed date; today’s Vocab is separate.`:(()=>{const baseline=Math.max(0,Number(recoveryTaskProof?.originalCount??assignment?.progress)||0),target=Math.max(1,Number(recoveryTaskProof?.totalNeeded)||Math.max(1,Number(assignment?.target||5)-baseline)),correct=Math.min(target,recoveryCorrectCount(recoveryTaskProof?.items));return `Recovery · ${dailyParams.get(`recover`)} · ${correct}/${target} correct for the assigned Practice task. Verified correct answers credit the missed date; today's tasks are separate.${N===8&&sessionItems.some(q=>q.topicId!==pinnedTopic)&&['french','latin','biology','chemistry','physics'].includes(e)?` The assigned topic has too few fresh questions, so other uncredited Year 8 ${e} questions are offered as extra practice. They do not count towards making up this missed date.`:``}`})()):E===`mistakes`?`Previous mistakes only · ${assignment?.progress||0}/${assignment?.target||0} corrected. Wrong answers do not count. Questions are assigned.`:E===`y8vocab`?`Today’s vocabulary test · ${dailyVocabTotal(s.getState(),e,l()).progress}/30 correct. Each set tests different words. Up to 6 words may be scheduled reviews; other words rotate, avoiding recent correct answers when alternatives exist. Wrong answers do not count.`:pinnedTopic?`This daily task is locked to ${dailyLockedTopicTitle({topics:I,pinnedTopic,assignment})}. Finish the assigned set before choosing free practice.`:E===`year8long`?`Today’s Year 8 mastery review is a fixed 15-question assigned set. Free topic choice is disabled for this task.`:`This daily task is system assigned. Free topic choice is disabled.`}):((0,T.jsxs)(`details`,{open:E===`cellstructure`&&!bioActive,className:`rounded-xl bg-card p-3 ring-1 ring-line`,children:[(0,T.jsx)(`summary`,{className:`cursor-pointer min-h-11 py-2 text-sm font-medium text-navy`,children:`${G.find(mode=>mode.id===E)?.label||`Practice mode`} · change activity`}),(0,T.jsx)(`div`,{className:`flex flex-wrap gap-2`,children:G.map(e=>(0,T.jsxs)(`button`,{type:`button`,onClick:()=>{D(e.id),(e.id===`dictation`||e.id===`vocab`)&&k(`all`)},className:`rounded-xl px-3 py-2 text-left ${E===e.id?`bg-navy text-card`:`bg-card ring-1 ring-line hover:bg-sage`}`,children:[(0,T.jsx)(`span`,{className:`block text-sm font-medium`,children:e.label}),(0,T.jsx)(`span`,{className:`block text-[11px] ${E===e.id?`text-card/70`:`text-muted`}`,children:e.hint})]},e.id))})]})),!dailyLocked&&I.length&&E!==`engmix`&&E!==`biomix`&&E!==`chemmix`&&E!==`physmix`&&E!==`cellstructure`?(0,T.jsxs)(`details`,{className:`study-topic-picker rounded-xl bg-card p-4 ring-1 ring-line`,open:!O&&!dailyLocked,children:[(0,T.jsx)(`summary`,{className:`cursor-pointer text-sm font-medium text-navy`,children:!O?`Choose a topic`:`Topic: ${O===`all`?`All topics`:I.find(t=>t.topicId===O)?.title||`Choose a topic`}`}),(0,T.jsx)(`div`,{className:`mt-4`,children:(0,T.jsx)(TopicBrowser,{topics:I,selected:O,onSelect:id=>{k(id);document.querySelector(`.study-topic-picker`)?.removeAttribute(`open`)},subject:e,year:N,stats:TS,allowAll:!0},`${e}:${N}`)})]}):null,E===`cellstructure`&&e===`biology`?(0,T.jsx)(BiologyCellPractice,{onSessionActive:setBioActive}):E===`dictation`&&n?(0,T.jsx)(i,{key:`${e}:${N}:${E}:${O}`,lang:e,topic:O===`all`?void 0:I.find(e=>e.topicId===O)?.title,size:W,backHref:`/study/${e}`}):E===`vocab`&&n?(0,T.jsxs)(x,{className:`p-5`,children:[(0,T.jsx)(`h2`,{className:`font-display text-2xl font-semibold`,children:`Vocabulary Bank`}),(0,T.jsx)(`p`,{className:`mt-1 text-sm text-muted`,children:e===`french`?`Browse all learned vocabulary, including Year 8 revision and Year 9 words already loaded into the app. Search, filter, or start Dictation from the same bank.`:`Browse the full learned word bank. Search, filter, then start Dictation from the same bank.`}),(0,T.jsx)(`div`,{className:`mt-4`,children:(0,T.jsx)(a,{lang:e})})]}):e===`english`&&N===9&&!P?(0,T.jsx)(x,{className:`p-6 text-sm text-muted`,children:`Loading the verified Year 9 English bank…`}):((fixedVocab&&!frozenVocabReady)||(!frozenDailyReady&&((V&&!(v3Pin.applicable&&!v3Pin.issue))||(dailyLocked&&!z.length)))||(dailyLocked&&pinnedTopic&&O!==pinnedTopic)||(String(O).startsWith(`fr-y9-oct17-future-tense-holidays`)&&(!z.length||z.some(q=>q.topicId!==O))))?(0,T.jsx)(x,{className:`p-6 text-sm text-muted`,children:`Loading this topic’s questions…`}):dailyLocked&&!v3Pin.applicable&&!V&&retryReady&&z.length&&!sessionItems.length&&(W>0||assignment?.cappedBecauseQuestionBankExhausted)?(0,T.jsx)(x,{className:`p-6 text-sm text-muted`,children:dailyParams.has('recover')?`No eligible unused Year 8 questions could be loaded for this Recovery assignment. Your earlier correct answers are preserved on the missed date and the target is unchanged. For safety, the task is not automatically marked complete. Please update or reload Scholar Garden before retrying this same Recovery task.`:assignment?.cappedBecauseQuestionBankExhausted?`No fresh questions remain for this assigned set (${assignment.progress}/${assignment.target} saved). The original target and all answer evidence are preserved. This Daily task is NOT automatically marked complete.`: `This assignment does not have enough eligible unused questions to finish the original target. Your saved answers and original target are preserved; this task is NOT automatically marked complete. The bank needs repair or a verified same-subject reallocation.`}):v3Pin.applicable&&v3Pin.issue?(0,T.jsx)(x,{className:`p-5 text-sm`,children:`This Daily V3 assignment is blocked because its approved question IDs could not be safely loaded (${v3Pin.issue}). No other question can replace an unapproved or missing ID. Nothing was marked or credited.`}):dailyQuestionShortage&&N===8&&[`standard`,`quick`,`mastery`,`year8long`].includes(E)?(0,T.jsxs)(x,{className:`p-5 space-y-3`,children:[
 (0,T.jsx)(`h2`,{className:`text-lg font-semibold`,children:`Not enough fresh Year 8 questions`}),
 (0,T.jsx)(`p`,{className:`text-sm text-muted`,children:`This locked assignment needs ${W} more question${W===1?``:`s`}, but only ${sessionItems.length} eligible unused question${sessionItems.length===1?``:`s`} can be loaded. To avoid a false Mastery pass, this set cannot start with a reduced target. Your correct answers, assignment, original target, XP/MP and Recovery record are unchanged; this task is NOT automatically marked complete.`}),
 (0,T.jsx)(`a`,{href:gardenExit?.href||'/',className:`inline-block min-h-11 rounded-xl bg-navy px-4 py-3 text-card`,children:'Back to '+(gardenExit?.label||'Daily Tasks')})
]}):(E===`due`||E===`weak`)&&!U.length?(0,T.jsx)(x,{className:`p-6 text-sm text-muted`,children:E===`due`?`Nothing is due in this year bank right now.`:`No weak topics in this year bank yet.`}):E===`mistakes`&&dailyLocked&&canonicalTask===`mistake-review`&&!assignment&&dailyPlan.some(q=>q.id===`mistake-review`&&q.reviewSubject&&q.reviewSubject!==e)?
(0,T.jsxs)(x,{className:`p-5 space-y-3`,children:[
 (0,T.jsx)(`h2`,{className:`text-lg font-semibold`,children:`Today's mistakes are now in another subject`}),
 (0,T.jsx)(`p`,{className:`text-sm text-muted`,children:`The previous ${e} question is unavailable; an answerable question from another subject has been assigned.`}),
 (0,T.jsx)(`a`,{href:dailyPlan.find(q=>q.id===`mistake-review`)?.href||`/`,className:`inline-block min-h-11 rounded-xl bg-navy px-4 py-3 text-card`,children:`Open the reassigned mistakes →`})
]}):E===`mistakes`&&dailyLocked&&canonicalTask===`mistake-review`&&assignment&&!V&&!U.length?
(0,T.jsxs)(x,{className:`p-5 space-y-3`,children:[
 (0,T.jsx)(`h2`,{className:`text-lg font-semibold`,children:`This older mistake is no longer available`}),
 (0,T.jsx)(`p`,{className:`text-sm text-muted`,children:`No matching question was found in the current bank. You may excuse this unavailable task without XP; your mistake history will be kept.`}),
 (0,T.jsx)(`button`,{type:`button`,className:`min-h-11 rounded-xl bg-navy px-4 py-3 text-card`,onClick:()=>{
  const state=s.getState(),task=state.daily?.find(t=>t.id===`mistake-review`);
  if(!task||task.planDate!==R||task.reviewUnavailable)return;
  publishProgress(s,state,{daily:state.daily.map(q=>q.id!==`mistake-review`?q:{
   ...q,reviewUnavailable:true,reviewQuestionIds:[],reviewTopicIds:[],
   reviewCompletedIds:[],title:`Previous mistakes · unavailable`,
   detail:`The assigned older question is no longer in the bank. Excused without XP.`,
   href:`/study`,progress:1,target:1,xp:0
  })});
 },children:`Excuse unavailable task (0 XP)`})
]}):(!O&&!dailyLocked&&![`engmix`,`biomix`,`chemmix`,`physmix`,`cellstructure`].includes(E)?(0,T.jsx)(x,{className:`p-5 text-sm text-muted`,children:`Choose a topic above. All topics is there if you want a mix.`}):(0,T.jsx)(o,{key:`${e}:${N}:${E}:${O}:${dailyParams.get(`recover`)||`today`}:${practiceRound}`,title:t.name+(E===`y8vocab`?` vocabulary test`:` practise`),kicker:E===`year8long`?`Year 8 topic mastery`:E===`due`?`Due review`:E===`weak`?`Weak areas`:E===`exam`?`Year 9 exam practice`:E===`engmix`?`Year 9 English mixed check`:E===`biomix`?`Year 9 Biology mixed check`:E===`chemmix`?`Year 9 Chemistry mixed check`:E===`physmix`?`Year 9 Physics mixed check`:E===`y8vocab`?(dailyParams.has(`recover`)?`Recovery vocabulary · remaining words`:`Daily vocabulary · 30 words`):`Easy → hard`,repairItems:dailyLocked?[]:z,items:sessionItems,subject:e,dailyTaskId:dailyLocked?canonicalTask:void 0,resumeMode:E,dailyId:dailyLocked&&[`y8-practise`,`y8-mastery`,`year8-long-review`].includes(canonicalTask)?canonicalTask:E===`year8long`?`year8-long-review`:void 0,fold:e===`french`?`french`:`latin`,backHref:`/study/${e}`,size:W,topicId:O===`all`||E===`due`||E===`weak`||E===`exam`||E===`engmix`||E===`biomix`||E===`chemmix`||E===`physmix`||E===`y8vocab`?void 0:O}))]})}let Batch6Device;
function markPracticeSlot(question, answer, subject, options){
 if(question.physicsFields){
  if(!validPhysicsResponse(question,answer))throw Error('Enter at least one response.');
  return markPhysicsWorkbook(question,answer);
 }
 return markPinnedRecoveryQuestion(question,answer,subject,options);
}
function V3PinnedRecoveryEntry(){
 const {subject}=g.useParams();
 return (0,T.jsx)(PinnedRecoveryView,{react:w,jsx:T,store:s,subject,today:l,readTopic:u,questionsForTopic:h,markQuestion:markPracticeSlot});
}
function ApprovedDailySlotEntry(){
 const {subject}=g.useParams();
 return (0,T.jsx)(ApprovedDailySlotView,{react:w,jsx:T,store:s,subject,today:l,readTopic:u,questionsForTopic:h,markQuestion:markPracticeSlot});
}
function PracticeWithWorkbook(){
 const {subject}=g.useParams(),params=new URLSearchParams(location.search);
 if(subject!=='physics'||params.has('daily')||params.has('recover'))return (0,T.jsx)(E,{});
 return (0,T.jsxs)(T.Fragment,{children:[(0,T.jsxs)('div',{role:'navigation','aria-label':'Thermal Physics',className:'mb-4 flex flex-wrap gap-3',children:[
  (0,T.jsx)('a',{className:'btn-primary',href:'/study/physics/thermal/?view=workbook',children:'Thermal Physics Workbook'}),
  (0,T.jsx)('a',{className:'btn-primary',href:'/study/physics/thermal/?view=mock',children:'Thermal Physics Mock Paper'})
 ]}),(0,T.jsx)(E,{})]});
}
function PracticeEntry(){
 if(isSavedFrenchLegacyRoute(location.pathname,location.search))return (0,T.jsx)(SavedFrenchRepairEntry,{react:w,jsx:T,store:s,today:l,Legacy:E});
 if(new URLSearchParams(location.search).has('v3slots'))return (0,T.jsx)(ApprovedDailySlotEntry,{});
 // Separate component boundary: the legacy quiz must not mount or restore a
 // V2 draft for a V3 fixed allocation, even for an invalid recovery URL.
 if(new URLSearchParams(location.search).has('v3recovery'))return (0,T.jsx)(V3PinnedRecoveryEntry,{});
 if(new URLSearchParams(location.search).get('batch6')!=='device'||!localStorage.getItem('lux-batch6-device-fixture-v1'))return (0,T.jsx)(PracticeWithWorkbook,{});
 Batch6Device??=w.lazy(()=>import('../preview/year8-batch6/session.js').then(m=>({default:m.DeviceSession})));
 return (0,T.jsx)(w.Suspense,{fallback:(0,T.jsx)('p',{children:'Opening device test…'}),children:(0,T.jsx)(Batch6Device,{react:w,jsx:T.jsx,store:s,Quiz:o,today:l})});
}
export{PracticeEntry as component};

function readTopicLearning(){try{return JSON.parse(localStorage.getItem("lux-topic-learning-v1")||"{}")}catch{return {}}}

