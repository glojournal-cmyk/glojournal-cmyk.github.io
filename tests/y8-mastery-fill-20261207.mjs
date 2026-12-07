// Year 8 Mastery fill regression (2026-12-07). Academic QA by Grok Bot.
// For every new hand-written item: schema/ID integrity, REAL scorer B() from BOTH
// Practice bundles (positive + negative cases), Mastery route (verified capacity
// gate, supply manifest, distinct-concept locked fill + guard), and Year 8 Daily
// assignment in a synthetic profile. Synthetic inputs only; no learner state.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const here=path.dirname(new URL(import.meta.url).pathname);
const ROOT=path.resolve(here,'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const fx=JSON.parse(fs.readFileSync(path.join(here,'fixtures/y8-mastery-fill-cases-20261207.json'),'utf8'));
const {canAssignVerifiedYear8Mastery,verifiedYear8MasteryConcepts,verifiedYear8ScienceStandardConcepts}=await import('../assets/year8-mastery-source-capacity-20261103.js');
const {year8SupplyGroups}=await import('../assets/year8-question-supply-manifest-20261111.js');
const {fillDailyLockedQuestions:fill,enforceDistinctYear8MasteryAfterRetry:guard}=await import('../assets/daily-locked-question-fallback-20261021.js');
const {buildYear8DailyV2}=await import('../assets/year8-daily-v2-20261018.js');
const core=read('assets/index-BLVOhKhN.core.js');
const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const bundles=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'];
const markers=bundles.map(p=>{const s=read(p);return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),t=>t.normalize('NFC').trim())});
const full=(B,q,v,subj)=>{const k=B(q,v,subj,{});return !!(k.ok&&(k.score||0)/(k.total||1)>=.999)};
const banks={};const bank=f=>banks[f]??=JSON.parse(read(f));
// 1. Integrity
const allIds=new Map();
for(const f of fs.readdirSync(path.join(ROOT,'content/topics')).filter(f=>f.endsWith('.json')))
 for(const q of JSON.parse(read('content/topics/'+f)).questions||[])allIds.set(q.id,(allIds.get(q.id)||0)+1);
const newIds=new Set(fx.cases.map(c=>c.id));
assert.equal(newIds.size,fx.cases.length,'duplicate fixture id');
for(const c of fx.cases){
 assert.equal(allIds.get(c.id),1,'ID must exist exactly once across all banks: '+c.id);
 const d=bank(c.bank),q=d.questions.find(x=>x.id===c.id);
 assert.equal(q.topicId,d.topicId);assert.equal(q.status,d.status==='preview'?'preview':'enabled',c.id);
 assert.ok(q.feedback?.short&&q.prompt&&q.conceptId,c.id);
 const sharers=d.questions.filter(x=>x.conceptId===q.conceptId);
 assert.deepEqual(sharers.map(x=>x.id),[c.id],'new conceptId must be its own family: '+c.id);
 if(q.format==='mc_single'){assert.equal(q.answer.accepted.length,1);assert.equal(q.options.filter(o=>o===q.answer.accepted[0]).length,1);assert.equal(new Set(q.options).size,q.options.length);}
}
// 2. Real scorers, both bundles
let trials=0,failures=0;
for(const c of fx.cases){
 const q=bank(c.bank).questions.find(x=>x.id===c.id);
 const pos=[...c.P,...(q.format==='mc_single'?[q.answer.accepted[0]]:(q.answer.accepted||[]))];
 const neg=[...c.N,'',...(q.format==='mc_single'?q.options.filter(o=>o!==q.answer.accepted[0]):[]),c.subject==='french'?'bonjour':'hello'];
 for(const B of markers){
  for(const v of pos){trials++;if(!full(B,q,v,c.subject)){failures++;console.error('should accept',c.id,JSON.stringify(v));}}
  for(const v of neg){trials++;if(full(B,q,v,c.subject)){failures++;console.error('should reject',c.id,JSON.stringify(v));}}
 }
}
assert.equal(failures,0,'marking failures');
// 3. Mastery route
let routeChecks=0;
for(const [topicId,n] of Object.entries(fx.verifiedConcepts)){
 const cases=fx.cases.filter(c=>c.topicId===topicId),d=bank(cases[0].bank);
 const row=verifiedYear8MasteryConcepts[topicId];
 if(d.status==='preview'){assert.equal(row,undefined,'preview topic must stay closed: '+topicId);assert.equal(year8SupplyGroups[topicId],undefined);continue;}
 assert.deepEqual(row,{concepts:n,independent:n},topicId);
 assert.equal(canAssignVerifiedYear8Mastery(topicId),n>=25,topicId);
 if(/^(phys|chem)-/.test(topicId))assert.equal(verifiedYear8ScienceStandardConcepts[topicId],n,topicId);
 const groups=year8SupplyGroups[topicId][1];
 for(const c of cases)assert.ok(groups.some(g=>g.length===1&&g[0]===c.id),'supply group '+c.id);
 const live=d.questions.filter(q=>q.status==='enabled').map(q=>({...q,year:8,subject:d.subject}));
 const fresh=new Set(cases.map(c=>c.id));
 const rank=rows=>rows.slice().sort((a,b)=>fresh.has(b.id)-fresh.has(a.id));
 const picked=fill([],live,{locked:true,mode:'mastery',size:20,topicId,subject:d.subject,requireDistinctConcepts:true,reservedIds:[]},rank,(rows,m,k)=>rows.slice(0,k));
 assert.equal(picked.length,20,topicId);
 assert.equal(new Set(picked.map(q=>q.conceptId)).size,20,topicId);
 const kept=guard(picked,live,{locked:true,year:8,mode:'mastery'});
 assert.equal(kept.length,20,topicId);
 for(const c of cases.slice(0,20))assert.ok(kept.some(q=>q.id===c.id),'mastery route keeps '+c.id);
 routeChecks++;
}
// 4. Synthetic Year 8 Daily profile: every filled live topic is assigned to Mastery
const cat=JSON.parse(read('content/catalog.json')).topics;
const get=(s,y)=>cat.filter(t=>t.subject===s&&t.year===y);
const seen={};
// Progressing synthetic profile (batch 2): each Mastery assignment is marked
// passed and logged, so the planner rotates through every eligible topic as a
// real learner would. Synthetic state only; never learner storage.
const sim={daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[],topicStats:{}};
for(let i=0;i<120;i++){
 const day=new Date(Date.UTC(2026,11,8+i)).toISOString().slice(0,10);
 const tasks=buildYear8DailyV2({...sim,daily:[],today:day},get);
 sim.dailyLog[day]={date:day,tasks:tasks.map(t=>({id:t.id,assignedSubject:t.assignedSubject,assignedTopic:t.assignedTopic,done:true}))};
 for(const t of tasks)if(/^y8-mastery-[ab]$/.test(t.id)&&t.assignedTopic){seen[t.assignedTopic]??=day;sim.topicStats[t.assignedTopic]={masteryV2:{stage:'mastered'}};}
}
for(const [topicId,n] of Object.entries(fx.verifiedConcepts)){
 const live=bank(fx.cases.find(c=>c.topicId===topicId).bank).status!=='preview';
 if(live&&n>=25)assert.ok(seen[topicId],'Daily Mastery never assigns '+topicId);
 if(!live)assert.equal(seen[topicId],undefined,'preview topic assigned '+topicId);
}
// 5. Batch 2 topics deliberately NOT registered at a verified family count.
// Food tests: 24 verified families (one short of 25); the parent chose to keep
// it open, so its original raw-conceptId entry remains and must stay open.
// Earth-rocks: preview only; must stay out of Mastery, the supply manifest and Daily.
for(const [topicId,families] of Object.entries(fx.unregisteredFamilyCounts||{})){
 const cases=fx.cases.filter(c=>c.topicId===topicId),d=bank(cases[0].bank);
 assert.equal(Object.hasOwn(fx.verifiedConcepts,topicId),false,topicId);
 if(d.status==='preview'){
  assert.ok(cases.every(c=>d.questions.find(q=>q.id===c.id).status==='preview'),topicId);
  assert.equal(verifiedYear8MasteryConcepts[topicId],undefined,'preview topic must stay closed: '+topicId);
  assert.equal(year8SupplyGroups[topicId],undefined,topicId);
  assert.equal(seen[topicId],undefined,'preview topic assigned '+topicId);
 }else{
  assert.ok(families<25,topicId);
  assert.ok(canAssignVerifiedYear8Mastery(topicId),'short whitelisted topic stays open: '+topicId);
  assert.equal(verifiedYear8MasteryConcepts[topicId].concepts,new Set(d.questions.filter(q=>q.status==='enabled').map(q=>q.conceptId||q.id)).size,topicId);
  const groups=year8SupplyGroups[topicId]?.[1];
  if(groups)for(const c of cases)assert.ok(groups.some(g=>g.includes(c.id)),'supply group '+c.id);
 }
 routeChecks++;
}
console.log(JSON.stringify({items:fx.cases.length,trials,failures,routeChecks,dailyFirstMastery:Object.fromEntries([...Object.keys(fx.verifiedConcepts),...Object.keys(fx.unregisteredFamilyCounts||{})].map(t=>[t,seen[t]||null]))}));
