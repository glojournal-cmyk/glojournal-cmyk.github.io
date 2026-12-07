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
for(let i=0;i<90;i++){
 const day=new Date(Date.UTC(2026,11,8+i)).toISOString().slice(0,10);
 for(const t of buildYear8DailyV2({daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[],topicStats:{},today:day},get))
  if(/^y8-mastery-[ab]$/.test(t.id)&&t.assignedTopic)seen[t.assignedTopic]??=day;
}
for(const [topicId,n] of Object.entries(fx.verifiedConcepts)){
 const live=bank(fx.cases.find(c=>c.topicId===topicId).bank).status!=='preview';
 if(live&&n>=25)assert.ok(seen[topicId],'Daily Mastery never assigns '+topicId);
 if(!live)assert.equal(seen[topicId],undefined,'preview topic assigned '+topicId);
}
console.log(JSON.stringify({items:fx.cases.length,trials,failures,routeChecks,dailyFirstMastery:Object.fromEntries(Object.keys(fx.verifiedConcepts).map(t=>[t,seen[t]||null]))}));
