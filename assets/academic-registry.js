import {validReviewRule} from './review-rule.js';
import {V3_ACADEMIC_WHITELIST} from './daily-v3-approved-content-20261122.js';
import {HISTORICAL_FRENCH_RECOVERY_APPROVED,HISTORICAL_QUICK_RULES_EXTRA} from './historical-french-recovery-approved-20261213.js';
import {HISTORICAL_BIOLOGY_ALCOHOL_RECOVERY_APPROVED} from './historical-biology-alcohol-recovery-approved-20261213.js';
import {year8SupplyGroups} from './year8-question-supply-manifest-20261111.js';
import {holds} from './academic-review-holds.js';
// Source lists retain their individual use permissions. The Daily capacity
// manifest is never sufficient evidence of taught or approved Recovery scope.
export {V3_ACADEMIC_WHITELIST,year8SupplyGroups};
function reviewedTopic(t){
 if(!t.concepts?.some(g=>g.ids.some(id=>Object.hasOwn(holds,id))))return t;
 const concepts=t.concepts.map(g=>({...g,ids:g.ids.filter(id=>{
  const h=holds[id];
  if(!h)return true;
  // Parent authorised reuse of released Daily questions. Only route-test
  // candidates may enter this Recovery QA; scope, repair and marker holds stay.
  return releasedDailyRecoveryTopics.includes(t)&&h[0]===t.topicId&&h[1]===g.conceptId&&
   h[2]==='CANDIDATE_AFTER_SCOPE_PARENT_AND_RUNTIME_GATES'&&h[3]==='HOLD_RECOVERY_ROUTE_E2E';
 })})).filter(g=>g.ids.length);
 return {...t,concepts};
}
// Parent-authorised reuse of existing released Year 8 Daily question families.
const releasedDailyRecoveryTopics=[{"subject":"physics","year":8,"topicId":"phys-y8-energy-stores-transfers","taughtVerified":true,"academicQA":"approved","concepts":[{"conceptId":"phys-y8-energy-stores-transfers-concept-store-list","ids":["phys-y8-energy-stores-transfers-store-list-mc","phys-y8-energy-stores-transfers-store-list-typed"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-pathways","ids":["phys-y8-energy-stores-transfers-pathways-mc","phys-y8-energy-stores-transfers-pathways-typed"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-conservation","ids":["phys-y8-energy-stores-transfers-conservation-mc","phys-y8-energy-stores-transfers-conservation-typed"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-falling-object","ids":["phys-y8-energy-stores-transfers-falling-object-mc","phys-y8-energy-stores-transfers-falling-object-typed"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-elastic","ids":["phys-y8-energy-stores-transfers-elastic-mc","phys-y8-energy-stores-transfers-elastic-typed"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-chemical","ids":["phys-y8-energy-stores-transfers-chemical-mc","phys-y8-energy-stores-transfers-chemical-typed"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-dissipation","ids":["phys-y8-energy-stores-transfers-dissipation-mc","phys-y8-energy-stores-transfers-dissipation-typed"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-energy-chain","ids":["phys-y8-energy-stores-transfers-energy-chain-mc","phys-y8-energy-stores-transfers-energy-chain-typed"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-kinetic-faster","ids":["phys-y8-energy-stores-transfers-kinetic-faster"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-raising-backpack","ids":["phys-y8-energy-stores-transfers-raising-backpack"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-hot-water-cold-spoon","ids":["phys-y8-energy-stores-transfers-hot-water-cold-spoon"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-sunlight-vacuum","ids":["phys-y8-energy-stores-transfers-sunlight-vacuum"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-lamp-electrical-pathway","ids":["phys-y8-energy-stores-transfers-lamp-electrical-pathway"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-thermal-insulation","ids":["phys-y8-energy-stores-transfers-thermal-insulation"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-brake-friction","ids":["phys-y8-energy-stores-transfers-brake-friction"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-efficiency-40-percent","ids":["phys-y8-energy-stores-transfers-efficiency-40-percent"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-sankey-width","ids":["phys-y8-energy-stores-transfers-sankey-width"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-joule-unit","ids":["phys-y8-energy-stores-transfers-joule-unit"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-mass-at-equal-speed","ids":["phys-y8-energy-stores-transfers-mass-at-equal-speed-typed"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-thermal-mass-compare","ids":["phys-y8-energy-stores-transfers-thermal-mass-compare-typed"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-specific-heat-capacity","ids":["phys-y8-energy-stores-transfers-specific-heat-capacity-mc"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-system-meaning","ids":["phys-y8-energy-stores-transfers-system-meaning-mc"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-lubrication","ids":["phys-y8-energy-stores-transfers-lubrication-mc"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-renewable-resource","ids":["phys-y8-energy-stores-transfers-renewable-resource-mc"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-resource-reliability","ids":["phys-y8-energy-stores-transfers-resource-reliability-mc"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-hydro-environmental-impact","ids":["phys-y8-energy-stores-transfers-hydro-environmental-impact-mc"]},{"conceptId":"phys-y8-energy-stores-transfers-concept-resource-transport","ids":["phys-y8-energy-stores-transfers-resource-transport-mc"]}]},{"subject":"latin","year":8,"topicId":"la-y8-core-verbs","taughtVerified":true,"academicQA":"approved","concepts":[{"conceptId":"la-y8-concept-vocab-ambulo-ambulare-8eb4d22f55","ids":["la-y8-src-31jul-verb-01"]},{"conceptId":"la-y8-concept-vocab-amo-amare-e582418e86","ids":["la-y8-src-31jul-verb-02"]},{"conceptId":"la-y8-concept-vocab-audio-audire-9460c430a5","ids":["la-y8-src-31jul-verb-03"]},{"conceptId":"la-y8-concept-vocab-bibo-bibere-9c3a63c08e","ids":["la-y8-src-31jul-verb-04"]},{"conceptId":"la-y8-concept-vocab-clamo-clamare-c5ff2aedc8","ids":["la-y8-src-31jul-verb-05"]},{"conceptId":"la-y8-concept-vocab-do-dare-ca7406875f","ids":["la-y8-src-31jul-verb-06"]},{"conceptId":"la-y8-concept-vocab-dormio-dormire-03818170d6","ids":["la-y8-src-31jul-verb-07"]},{"conceptId":"la-y8-concept-vocab-duco-ducere-a89a7f2c70","ids":["la-y8-src-31jul-verb-08"]},{"conceptId":"la-y8-concept-vocab-habeo-habere-2aab0bba0a","ids":["la-y8-src-31jul-verb-09"]},{"conceptId":"la-y8-concept-vocab-inquit-109fd5b519","ids":["la-y8-src-31jul-verb-10"]},{"conceptId":"la-y8-concept-vocab-inquiunt-9b1463917f","ids":["la-y8-src-31jul-verb-11"]},{"conceptId":"la-y8-concept-vocab-invenio-invenire-2c36af53ff","ids":["la-y8-src-31jul-verb-12"]},{"conceptId":"la-y8-concept-vocab-iubeo-iubere-25d975ffde","ids":["la-y8-src-31jul-verb-13"]},{"conceptId":"la-y8-concept-vocab-laboro-laborare-cd58c91dff","ids":["la-y8-src-31jul-verb-14"]},{"conceptId":"la-y8-concept-vocab-lego-legere-1f0a9e9aeb","ids":["la-y8-src-31jul-verb-15"]},{"conceptId":"la-y8-concept-vocab-mitto-mittere-6af07d3dc6","ids":["la-y8-src-31jul-verb-16"]},{"conceptId":"la-y8-concept-vocab-moneo-monere-3960a5dcf4","ids":["la-y8-src-31jul-verb-17"]},{"conceptId":"la-y8-concept-vocab-navigo-navigare-89c14c9da6","ids":["la-y8-src-11aug-verb-18"]},{"conceptId":"la-y8-concept-vocab-neco-necare-36be141a30","ids":["la-y8-src-11aug-verb-19"]},{"conceptId":"la-y8-concept-vocab-paro-parare-461c7854aa","ids":["la-y8-src-11aug-verb-20"]},{"conceptId":"la-y8-concept-vocab-porto-portare-a1a7ae7e53","ids":["la-y8-src-11aug-verb-21"]},{"conceptId":"la-y8-concept-vocab-pugno-pugnare-d5cb19ea89","ids":["la-y8-src-11aug-verb-22"]},{"conceptId":"la-y8-concept-vocab-punio-punire-41e0f1cea9","ids":["la-y8-src-11aug-verb-23"]},{"conceptId":"la-y8-concept-vocab-saluto-salutare-1002e2c1f7","ids":["la-y8-src-11aug-verb-24"]},{"conceptId":"la-y8-concept-vocab-scribo-scribere-5b36eb0a6b","ids":["la-y8-src-11aug-verb-25"]},{"conceptId":"la-y8-concept-vocab-sedeo-sedere-e9954b400d","ids":["la-y8-src-11aug-verb-26"]},{"conceptId":"la-y8-concept-vocab-sum-esse-425b7c6557","ids":["la-y8-src-11aug-verb-27"]},{"conceptId":"la-y8-concept-vocab-terreo-terrere-c446fa230f","ids":["la-y8-src-11aug-verb-28"]},{"conceptId":"la-y8-concept-vocab-timeo-timere-437aaacdaa","ids":["la-y8-src-11aug-verb-29"]},{"conceptId":"la-y8-concept-vocab-traho-trahere-96f4f7512e","ids":["la-y8-src-11aug-verb-30"]},{"conceptId":"la-y8-concept-vocab-venio-venire-fbe4ea6ff0","ids":["la-y8-src-11aug-verb-31"]},{"conceptId":"la-y8-concept-vocab-video-videre-ad61705462","ids":["la-y8-src-11aug-verb-32"]},{"conceptId":"la-y8-concept-vocab-voco-vocare-33da70f776","ids":["la-y8-src-11aug-verb-33"]}]},{"subject":"biology","year":8,"topicId":"bio-y8-balanced-diet","taughtVerified":true,"academicQA":"approved","concepts":[{"conceptId":"bio-y8-concept-balanced-diet-balanced-diet","ids":["bio-y8-balanced-diet-balanced-diet-mc","bio-y8-balanced-diet-balanced-diet-name"]},{"conceptId":"bio-y8-concept-balanced-diet-carbohydrate","ids":["bio-y8-balanced-diet-carbohydrate-mc","bio-y8-balanced-diet-carbohydrate-name"]},{"conceptId":"bio-y8-concept-balanced-diet-protein","ids":["bio-y8-balanced-diet-protein-mc","bio-y8-balanced-diet-protein-name"]},{"conceptId":"bio-y8-concept-balanced-diet-lipid","ids":["bio-y8-balanced-diet-lipid-mc","bio-y8-balanced-diet-lipid-name"]},{"conceptId":"bio-y8-concept-balanced-diet-fibre","ids":["bio-y8-balanced-diet-fibre-mc","bio-y8-balanced-diet-fibre-name"]},{"conceptId":"bio-y8-concept-balanced-diet-vitamins","ids":["bio-y8-balanced-diet-vitamins-mc","bio-y8-balanced-diet-vitamins-name"]},{"conceptId":"bio-y8-concept-balanced-diet-minerals","ids":["bio-y8-balanced-diet-minerals-mc","bio-y8-balanced-diet-minerals-name"]},{"conceptId":"bio-y8-concept-balanced-diet-water","ids":["bio-y8-balanced-diet-water-mc","bio-y8-balanced-diet-water-name"]},{"conceptId":"bio-y8-concept-balanced-diet-glucose","ids":["bio-y8-balanced-diet-glucose-mc","bio-y8-balanced-diet-glucose-name"]},{"conceptId":"bio-y8-concept-balanced-diet-amino-acids","ids":["bio-y8-balanced-diet-amino-acids-mc","bio-y8-balanced-diet-amino-acids-name"]},{"conceptId":"bio-y8-concept-balanced-diet-fatty-acids-and-glycerol","ids":["bio-y8-balanced-diet-fatty-acids-and-glycerol-mc","bio-y8-balanced-diet-fatty-acids-and-glycerol-name"]}]},{"subject":"latin","year":8,"topicId":"la-y8-stage-1-vocabulary","taughtVerified":true,"academicQA":"approved","concepts":[{"conceptId":"la-y8-concept-vocab-canis-f794804481","ids":["la-y8-src-s1-01-l2e","la-y8-src-s1-01-e2l","la-y8-gen-s1-01-l2e-mc","la-y8-gen-s1-01-e2l-mc"]},{"conceptId":"la-y8-concept-vocab-coquus-2210af2f4c","ids":["la-y8-src-s1-02-l2e","la-y8-src-s1-02-e2l","la-y8-gen-s1-02-l2e-mc","la-y8-gen-s1-02-e2l-mc"]},{"conceptId":"la-y8-concept-vocab-est-3c0be7763c","ids":["la-y8-src-s1-03-l2e","la-y8-src-s1-03-e2l","la-y8-gen-s1-03-l2e-mc","la-y8-gen-s1-03-e2l-mc"]},{"conceptId":"la-y8-concept-vocab-filius-73e4d95c5e","ids":["la-y8-src-s1-04-l2e","la-y8-src-s1-04-e2l","la-y8-gen-s1-04-l2e-mc","la-y8-gen-s1-04-e2l-mc"]},{"conceptId":"la-y8-concept-vocab-hortus-22dea66526","ids":["la-y8-src-s1-05-l2e","la-y8-src-s1-05-e2l","la-y8-gen-s1-05-l2e-mc","la-y8-gen-s1-05-e2l-mc"]},{"conceptId":"la-y8-concept-vocab-in-16e38bef2d","ids":["la-y8-src-s1-06-l2e","la-y8-src-s1-06-e2l","la-y8-gen-s1-06-l2e-mc","la-y8-gen-s1-06-e2l-mc"]},{"conceptId":"la-y8-concept-vocab-laborat-88839938d2","ids":["la-y8-src-s1-07-l2e","la-y8-src-s1-07-e2l","la-y8-gen-s1-07-l2e-mc","la-y8-gen-s1-07-e2l-mc"]},{"conceptId":"la-y8-concept-vocab-mater-d723af808d","ids":["la-y8-src-s1-08-l2e","la-y8-src-s1-08-e2l","la-y8-gen-s1-08-l2e-mc","la-y8-gen-s1-08-e2l-mc"]},{"conceptId":"la-y8-concept-vocab-pater-288d357a05","ids":["la-y8-src-s1-09-l2e","la-y8-src-s1-09-e2l","la-y8-gen-s1-09-l2e-mc","la-y8-gen-s1-09-e2l-mc"]},{"conceptId":"la-y8-concept-vocab-sedet-4e892c4230","ids":["la-y8-src-s1-10-l2e","la-y8-src-s1-10-e2l","la-y8-gen-s1-10-l2e-mc","la-y8-gen-s1-10-e2l-mc"]},{"conceptId":"la-y8-concept-vocab-servus-a3b5a06cd4","ids":["la-y8-src-s1-11-l2e","la-y8-src-s1-11-e2l","la-y8-gen-s1-11-l2e-mc","la-y8-gen-s1-11-e2l-mc"]},{"conceptId":"la-y8-concept-vocab-via-65f72a2f50","ids":["la-y8-src-s1-12-l2e","la-y8-src-s1-12-e2l","la-y8-gen-s1-12-l2e-mc","la-y8-gen-s1-12-e2l-mc"]}]}];
export const approvedPracticeRecoveryTopics=Object.freeze([
 ...releasedDailyRecoveryTopics,
 ...V3_ACADEMIC_WHITELIST.latin,...V3_ACADEMIC_WHITELIST.french.map(e=>e.topicId==='fr-y8-s01-quick-rules'?{...e,concepts:[...e.concepts,...HISTORICAL_QUICK_RULES_EXTRA]}:e),...V3_ACADEMIC_WHITELIST.y9,...HISTORICAL_FRENCH_RECOVERY_APPROVED,...HISTORICAL_BIOLOGY_ALCOHOL_RECOVERY_APPROVED
].map(reviewedTopic));

export function academicUse({subject,year,topicId,conceptId,questionId}){
 const row=year8SupplyGroups[topicId];
 const dailySupply=year===8&&row?.[0]===subject&&row[1].some(group=>group.includes(questionId));
 const topic=approvedPracticeRecoveryTopics.find(t=>t.subject===subject&&t.year===year&&t.topicId===topicId&&
   t.academicQA==='approved'&&t.taughtVerified===true);
 const approved=topic?.concepts.some(g=>g.conceptId===conceptId&&g.ids.includes(questionId))===true;
 return {dailySupply,practiceRecovery:approved,hold:holds[questionId]?.[2]??null};
}

// Rendering and submission use the same capability. A supported format
// never grants approval, and Standard B numeric items are scope-specific.
const practiceFormats=new Set(['mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation']);
export function supportsRecovery(q,task){
 if(q?.answer?.reviewRule)return validReviewRule(q);
 return practiceFormats.has(q?.format)||(task?.scienceStandardB===true&&q?.format==='calculation'&&
   q.answer?.mode==='numeric'&&Number.isFinite(q.answer.value));
}

// These permissions belong to a single original assignment, never to the
// general Recovery whitelist, ordinary pool or Daily replacement selector.
import {originalDate,recognitionGroups} from './recovery-permissions-20261215.js';
import {inWindow} from './recovery-policy.js';
import {authorisedRecovery} from './isolated-recovery-58-20261220.js';
function isolatedApprovedTopic(date,today,task,recognition){
 // Match only the exact parent-authorised assignment receipts, not arbitrary topics.
 const fixture=typeof location!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)?globalThis.__scholarRecoveryAcceptance:null;
 for(const {exact,items} of Object.values(authorisedRecovery)){
  const first=items[0],pin=(['synthetic','history'].includes(fixture)?[exact[fixture]]:Object.values(exact)).find(p=>p&&p[0]===task.id&&p[1]===task.href&&p[2]===task.target);
  if(!pin||pin[0]!==task.id||pin[1]!==task.href||pin[2]!==task.target||first.topicId!==task.assignedTopic||
     first.subject!==task.assignedSubject||first.year!==Number(task.assignedYear))continue;
  const mastery=task.id.startsWith('y8-mastery');
  if(items.some(q=>!supportsRecovery(q,task)||(mastery&&q.format==='mc_single')))return null;
  const used=new Set(items.map(q=>q.conceptId));
  return {subject:first.subject,year:first.year,topicId:first.topicId,taughtVerified:true,academicQA:'approved',
   recognitionOnly:true,scopedBank:items,
   concepts:[...items.map(q=>({conceptId:q.conceptId,ids:[q.id],format:q.format})),
     ...(mastery?[]:(recognition?.concepts||[]).filter(q=>!used.has(q.conceptId)))]};
 }
 return null;
}
export function isolatedRecoveryBank(date,today,task){
 return (recoveryScope(date,today,task).topics.find(t=>t.scopedBank)?.scopedBank||[])
   .map(q=>({...q,status:'enabled',enabled:true,formal:true}));
}
const scopedRows=Object.values(recognitionGroups).map(({subject,year,topicId,target,assignments,items})=>
 Object.freeze({subject,year,topicId,target,assignments:Object.freeze({...assignments}),
  academicQA:'approved',taughtVerified:true,recognitionOnly:true,
  concepts:Object.freeze(items.map(([id,conceptId])=>Object.freeze({
   conceptId,ids:Object.freeze([id]),format:'mc_single'
  })))
 }));
export function recoveryScope(date,today,task){
 const normal={topics:approvedPracticeRecoveryTopics};
 if(!inWindow(today,date)||
    !task?.dailyV3||task.planDate!==date||task.masteryCheck||task.supplyBlocked||task.approvedSlotVersion!==undefined)return normal;
 const entry=date===originalDate&&today>='2026-12-16'&&today<='2026-12-18'?scopedRows.find(t=>t.topicId===task.assignedTopic&&t.subject===task.assignedSubject&&
  t.year===Number(task.assignedYear)&&t.target===task.target&&Object.hasOwn(t.assignments,task.id)&&
  t.assignments[task.id]===task.href):undefined;
 const isolated=isolatedApprovedTopic(date,today,task,entry);
 if(isolated)return {topics:[isolated]};
 if(!entry)return normal;
 // Parent permission to recognise an option does not establish recall or mastery.
 if(task.id==='y8-mastery-a'||task.id==='y8-mastery-b')
  return {...normal,recognitionHeld:entry.concepts.length};
 // The prior parent/route hold may be satisfied for this assignment only.
 // Any different hold, concept change or later review still fails closed.
 if(entry.concepts.some(g=>{
   const h=holds[g.ids[0]];
   return h&&(h[0]!==entry.topicId||h[1]!==g.conceptId||
    h[2]!=='CANDIDATE_AFTER_SCOPE_PARENT_AND_RUNTIME_GATES'||h[3]!=='HOLD_RECOVERY_ROUTE_E2E');
 }))return normal;
 return {topics:[entry]};
}
