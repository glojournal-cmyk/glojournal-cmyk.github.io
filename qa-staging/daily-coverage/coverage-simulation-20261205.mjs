// READ-ONLY scenario model. Candidate pools are never production approval.
import {selectDaily} from './eligibility-engine-20261205.mjs';
const subjects=['latin','french','biology','chemistry','physics','english'];
const finite=new Set(['typed_exact','typed_short','typed_equivalent','controlled_translation','spelling_restore','mc_single']);
const core=new Set(['native-topic','school-bundle','school-delta','released-assessment']);
const count=(xs,key)=>Object.fromEntries([...xs.reduce((m,x)=>m.set(key(x),(m.get(key(x))||0)+1),new Map())].sort());
const identity=r=>JSON.stringify([r.id,r.source,r.payloadSHA256]);
const concept=r=>JSON.stringify([r.subject,r.year,r.conceptId||r.id]);
const dayAt=i=>new Date(Date.UTC(2026,11,6+i)).toISOString().slice(0,10);
const checkpoints=new Set([30,90,180,365]);
const targets=[['french-vocab',30],['latin-vocab',30],['languages-standard',10],['standard-a',10],['standard-b',10],['mastery-a',20],['mastery-b',20],['weakness',10],['due',10],['year9-light',15],['maths',10]];
const target=targets.reduce((n,[,v])=>n+v,0);
if(target!==175)throw Error('Workload drift');
function routes(r,mode,reviewed){
 if(!r.id||!r.topicId||!r.conceptId||!r.sourceSHA256||!r.payloadSHA256)return ['IDENTITY_MISSING',[]];
 if(r.vocabSuppressed)return ['VOCAB_SUPERSEDED_OR_CONSTRUCTOR_FILTER',[]];
 if(!r.active||!r.formal||r.reviewOnly||r.guided)return ['INACTIVE_REVIEW_OR_GUIDED',[]];
 if(r.kind==='math-revised'&&r.mathScheduled&&r.hasMarking)return ['HYPOTHETICAL_SCHEDULED_MATHS',['maths']];
 if(r.kind==='generated-vocab-route'&&r.finiteKey)return ['HYPOTHETICAL_RECONSTRUCTED_VOCAB_NOT_TAUGHT_VERIFIED',['vocab']];
 if(r.kind==='generated-y9-vocab'&&r.finiteKey)return ['HYPOTHETICAL_Y9_VOCAB_TAUGHT_NOT_VERIFIED',['vocab']];
 if(!core.has(r.kind)||r.status!=='enabled'||![8,9].includes(r.year)||!subjects.includes(r.subject))return ['SOURCE_OR_SCOPE_UNRESOLVED',[]];
 if(!r.scenarioStructuredVerified&&!r.scenarioNumericVerified&&(!finite.has(r.format)||!r.finiteKey))return ['MARKING_RULE_REVIEW_REQUIRED',[]];
 if(r.vocabCandidate)return ['HYPOTHETICAL_VOCAB',['vocab']];
 if(mode==='prior'&&!reviewed.has(identity(r)))return ['NO_PRIOR_EXACT_REVIEW',[]];
 if(mode==='static'&&!['Y8_STATIC_TOPIC_CANDIDATE','Y9_STATIC_TOPIC_CANDIDATE'].includes(r.routeStatus))return ['CURRENT_STATIC_GATE',[]];
 if(r.scenarioStructuredVerified)return ['HYPOTHETICAL_STRUCTURED_STANDARD_ONLY',['standard']];
 return ['HYPOTHETICAL_FINITE_KEY', ['standard','weakness','due',...(r.year===8&&(mode==='expanded'||r.masteryStaticCandidate)?['mastery']:[])]];
}
export function runCoverageSimulation({inventory,exactReview,conflicts,scopeOpen,registerOnly=false,resolvedVersions=[]}){
 const byId=new Map();for(const r of inventory){const a=byId.get(r.id)||[];a.push(r);byId.set(r.id,a);}
 const reviewed=new Set(exactReview.map(identity)),scope=new Set(scopeOpen);
 // Any differing version of the same raw ID remains excluded pending canonical resolution.
 const unresolved=new Set(conflicts.filter(c=>c.rawVariants>1).map(c=>c.id));
 const resolved=new Map(resolvedVersions.map(r=>[r.id,identity(r)]));
 for(const id of resolved.keys())unresolved.delete(id);
 const canonical=new Map();
 for(const [id,rs] of byId){
  const main=rs.filter(r=>core.has(r.kind)||['generated-y9-vocab','generated-vocab-route','math-revised'].includes(r.kind));
  if(main.length===1)canonical.set(id,identity(main[0]));
  else if(main.length>1&&new Set(main.map(r=>r.payloadSHA256)).size===1)canonical.set(id,identity(main.slice().sort((a,b)=>a.source.localeCompare(b.source))[0]));
 }
 for(const [id,k] of resolved)canonical.set(id,k);
 const register=inventory.map(r=>{
  let verdict,paths=[];
  if(scope.has(r.id))verdict='KNOWN_CURRICULUM_HOLD';
  else if(unresolved.has(r.id))verdict='UNRESOLVED_DUPLICATE_VERSION';
  else if(canonical.get(r.id)!==identity(r))verdict='NONCANONICAL_OR_SPECIAL_SOURCE';
  else [verdict,paths]=routes(r,'expanded',reviewed);
  return {id:r.id,source:r.source,kind:r.kind,payloadSHA256:r.payloadSHA256,sourceSHA256:r.sourceSHA256,subject:r.subject,year:r.year,topicId:r.topicId,conceptId:r.conceptId,format:r.format,routeStatus:r.routeStatus,priorExactReview:reviewed.has(identity(r)),academic:'NOT_INDEPENDENTLY_RELEASE_VERIFIED',curriculum:'NOT_CURRENT_LEARNER_TAUGHT_VERIFIED',marking:'NOT_FULL_ROUTE_VERIFIED',technicalEvidenceTier:r.technicalEvidenceTier||null,technicalEvidencePayloadSHA256:r.technicalEvidencePayloadSHA256||null,technicalEvidenceProbes:r.technicalEvidenceProbes||0,release:'HOLD',dailyEligible:false,scenarioReason:verdict,scenarioRoutes:paths};
 });
 if(registerOnly)return {register};
 const regMap=new Map(register.map(r=>[identity(r),r]));
 const topics=new Map();
 for(const r of register){const k=JSON.stringify([r.subject,r.year,r.topicId]);const a=topics.get(k)||{subject:r.subject,year:r.year,topicId:r.topicId,occurrences:0,uniqueIds:new Set(),hypotheticalIds:new Set(),priorExactReviewIds:new Set()};a.occurrences++;a.uniqueIds.add(r.id);if(r.scenarioRoutes.length)a.hypotheticalIds.add(r.id);if(r.priorExactReview)a.priorExactReviewIds.add(r.id);topics.set(k,a);}
 const reportTopics=[...topics.values()].map(t=>({...t,uniqueIds:t.uniqueIds.size,hypotheticalIds:t.hypotheticalIds.size,priorExactReviewIds:t.priorExactReviewIds.size}));
 const scenario=(mode,accuracy,rotation='legacy')=>{
  const selectedPool=inventory.filter(r=>regMap.get(identity(r))?.scenarioRoutes.length).flatMap(r=>{
   const [reason,paths]=routes(r,mode,reviewed);
   if(mode==='prior'&&!reviewed.has(identity(r)))return [];
   if(!paths.length)return [];
   // Simulation-only adaptation to prototype API. Not saved as a released item.
   return [{...r,eligibility:'ELIGIBLE',approvedRoutes:paths}];
  });
  const pool=[...new Map(selectedPool.map(r=>[r.id,r])).values()];
  const byRoute=new Map();
  for(const r of pool)for(const route of r.approvedRoutes){const k=[route,r.subject,r.year].join('|');const a=byRoute.get(k)||[];a.push(r);byRoute.set(k,a);}
  const history=Object.create(null),seen=new Set(),seenConcepts=new Set(),dayTotals=[],taskCounts=Object.fromEntries(targets.map(([k,n])=>[k,{target:n,assigned:0,shortfall:0,daysShort:0}])),subjectCounts={},snapshots=[];
  let duplicateAttempts=0,wrong=0,attempted=0,repeat=0,firstSeenDays={};
  function rankGroup(rows){if(!rows.length)return Infinity;return rows.reduce((n,r)=>n+(seen.has(r.id)?1:0),0)/rows.length;}
  for(let d=0;d<365;d++){
   const day=dayAt(d),usedIds=[],usedConcepts=[],usedIdSet=new Set(),usedConceptSet=new Set(),assignments={};const perTask=Object.fromEntries(targets.map(([k])=>[k,0]));
   // Review slots before ordinary slots, to reserve due items rather than consuming them twice.
   function take(task,route,subject,year,n){
    const rows=byRoute.get([route,subject,year].join('|'))||[];
    if(!rows.length||n<1)return 0;
    const topicIds=[...new Set(rows.map(r=>r.topicId))];
    const s=selectDaily(rows,{subject,year,route,target:n,topicIds},{day,history,usedIds,usedConcepts,rotation});
    for(const q of s.selected){if(usedIdSet.has(q.id)||usedConceptSet.has(concept(q)))duplicateAttempts++;usedIds.push(q.id);usedConcepts.push(concept(q));usedIdSet.add(q.id);usedConceptSet.add(concept(q));(assignments[task]??=[]).push(q);}
    perTask[task]+=s.selected.length;return s.selected.length;
   }
   function chooseGroup(task,route,years,n,subjs=subjects){
    const groups=years.flatMap(y=>subjs.map(s=>({s,y,rows:byRoute.get([route,s,y].join('|'))||[]}))).filter(g=>g.rows.length);
    // Reviews choose actual due supply, ordinary slots favour least-covered subject/year pool.
    const available=g=>g.rows.filter(r=>!usedIdSet.has(r.id)&&!usedConceptSet.has(concept(r))&&history[r.id]?.lastDay!==day&&((route==='due'||route==='weakness')?history[r.id]?.dueDay<=day&&(route!=='weakness'||history[r.id]?.wrong===true):!history[r.id]?.wrong||history[r.id]?.dueDay<=day));
    const ranked=groups.map(g=>{const a=available(g);return {...g,available:a,unseen:a.filter(r=>!seen.has(r.id)).length,seenRatio:rankGroup(g.rows)};}).filter(g=>g.available.length);
    ranked.sort((a,b)=>route==='due'||route==='weakness'?b.available.length-a.available.length||a.s.localeCompare(b.s)||a.y-b.y:(rotation==='coverage'?Number(b.unseen>0)-Number(a.unseen>0):0)||a.seenRatio-b.seenRatio||b.unseen-a.unseen||b.available.length-a.available.length||a.s.localeCompare(b.s));
    // One subject/year group per task; explicitly disclose short supply instead of cross-scope filler.
    if(ranked.length){const g=ranked.find(g=>new Set(g.available.map(concept)).size>=n)||ranked[0];take(task,route,g.s,g.y,n);}
   }
   chooseGroup('weakness','weakness',[8,9],10);
   chooseGroup('due','due',[8,9],10);
   for(const sub of ['french','latin']){take(sub+'-vocab','vocab',sub,8,20);take(sub+'-vocab','vocab',sub,9,10);}
   take('languages-standard','standard','latin',8,5);
   take('languages-standard','standard','french',8,5);
   chooseGroup('standard-a','standard',[8],10);
   chooseGroup('standard-b','standard',[9],10);
   chooseGroup('mastery-a','mastery',[8],20);
   chooseGroup('mastery-b','mastery',[8],20);
   chooseGroup('year9-light','standard',[9],15);
   take('maths','maths','maths',9,10);
   const daily=Object.values(assignments).flat();
   if(daily.length>175||duplicateAttempts)throw Error('Simulated workload or duplicate breach');
   for(const q of daily){
    const h=history[q.id]||{attempts:0};
    // Deterministic simulated errors; no learner data or prediction.
    let seed=0;for(const ch of q.id)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
    const correct=accuracy===100||(seed+d*13+h.attempts*17)%100<accuracy;
    if(!correct)wrong++;
    if(seen.has(q.id))repeat++;else firstSeenDays[q.id]=d+1;
    seen.add(q.id);seenConcepts.add(concept(q));attempted++;
    subjectCounts[q.subject]=(subjectCounts[q.subject]||0)+1;
    history[q.id]={attempts:h.attempts+1,lastDay:day,wrong:!correct,dueDay:dayAt(d+(!correct?2:h.attempts===0?7:30))};
   }
   for(const [k,n] of targets){const t=taskCounts[k],v=perTask[k];t.assigned+=v;t.shortfall+=n-v;if(v<n)t.daysShort++;}
   dayTotals.push(daily.length);
   if(checkpoints.has(d+1))snapshots.push({days:d+1,uniqueSeen:seen.size,uniqueConceptsSeen:seenConcepts.size,pool:pool.length,coveragePct:pool.length?Math.round(seen.size/pool.length*10000)/100:0,attempted,repeat,wrong,shortfall:(d+1)*175-attempted,daysFull:dayTotals.filter(n=>n===175).length,taskCounts:structuredClone(taskCounts),subjectCounts:{...subjectCounts}});
  }
  const never=pool.filter(r=>!seen.has(r.id)).map(r=>({id:r.id,subject:r.subject,year:r.year,topicId:r.topicId,routes:r.approvedRoutes}));
  return {summary:{mode,accuracy,rotation,model:'Prototype capacity scenario only; hypothetical approvals, same-subject/year pooled topics, synthetic results, no credit',pool:pool.length,bySubjectYear:count(pool,r=>r.subject+' Y'+r.year),byRoute:count(pool.flatMap(r=>r.approvedRoutes),r=>r),snapshots,neverCount:never.length,neverBySubject:count(never,r=>r.subject),duplicateAttempts},never};
 };
 const scenarios=[scenario('expanded',100,'coverage'),scenario('expanded',85,'coverage')];
 return {register,topics:reportTopics,unreached:scenarios.map(s=>({mode:s.summary.mode,accuracy:s.summary.accuracy,rotation:s.summary.rotation,rows:s.never})),summary:{target,taskSpec:targets,inventoryOccurrences:register.length,uniqueIds:byId.size,strictReleased:0,strictReason:'No verified new-release authority and route acceptance; all rows HOLD',priorReviewed:reviewed.size,scenarioCandidates:register.filter(r=>r.scenarioRoutes.length).length,byScenarioReason:count(register,r=>r.scenarioReason),bySubjectYear:count(register,r=>r.subject+' Y'+r.year),scenarios:scenarios.map(s=>s.summary),limitations:['Comparison baseline preserved in workflow run 47530689842. This run repeats only the two expanded-pool scenarios with the new rotation.','Source inventory plus generated Year 9 vocabulary; older inline vocabulary and dynamic assessment still not exhaustive.','All scenario candidates assumed available/taught for capacity exploration only; no learner records, no academic approval, no production eligibility.','V3 fixed draft 175-target contract; not proof of deployed workload, Mastery progression, grade demand, exact question equivalence, or real storage.','Reconstructed vocabulary uses actual checked-in constructor including legacy words, canonical booklet preference and runtime-added French Year 9 rows. Learner-specific flags and semantic synonym duplicates remain unverified.','Topic pooling across same subject/year is a stress-test upper bound; curriculum-compatible grouping remains to be approved.','No due or weakness filler; early/empty review shortages intentional.','New unchanged structured marker-probed items enter standard-only hypothetical supply; no Mastery or review-route approval. Revised payloads, manual, audio and semantic rubric holds remain outside this expansion.']}};
}
