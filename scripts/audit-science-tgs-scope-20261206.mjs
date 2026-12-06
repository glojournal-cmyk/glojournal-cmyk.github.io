// Curriculum term gate and source-evidence register. No production or learner writes.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const reg=read('qa-staging/science-tgs-scope-register-20261206.json');
const evidence=read('test-results/science-semantic-triage-round2-20261206.json');
const catalog=read('content/catalog.json').topics.filter(t=>Number(t.year)===9&&['biology','physics'].includes(t.subject));
assert.equal(reg.release,'HOLD');assert.equal(evidence.rows.length,448);assert.equal(reg.topics.length,40);
const topics=new Map(reg.topics.map(t=>[t.topicId,t]));assert.equal(topics.size,40);
assert.deepEqual([...topics.keys()].sort(),catalog.map(t=>t.topicId).sort());
const materialIds=new Set(reg.sources.classMaterials.map(m=>m.id));
for(const t of topics.values())for(const m of t.materialRefs)assert.ok(materialIds.has(m),m);
const extensions=new Map(reg.extensionSelectors);assert.equal(extensions.size,reg.extensionSelectors.length);
const rows=evidence.rows.map(q=>{
 const t=topics.get(q.topicId);assert.ok(t,q.topicId);
 const extensionReason=extensions.get(q.selector)||null;
 const future=t.term!=='AUTUMN';
 const scopeStatus=future?'FUTURE_TERM_HOLD':extensionReason?'EXTENSION_REVIEW_HOLD':t.materialRefs.length?'AUTUMN_TOPIC_WITH_SUPPLIED_MATERIAL':'AUTUMN_PLAN_ONLY';
 return {id:q.id,topicId:q.topicId,selector:q.selector,cluster:q.cluster,payloadSHA256:q.payloadSHA256,term:t.term,phase:t.phase,officialPage:t.officialPage,scope:t.scope,materialRefs:t.materialRefs,scopeStatus,extensionReason,taughtVerified:false,academicQA:'PENDING_INDEPENDENT_REVIEW',dailyEligible:false,masteryEligible:false};
});
const unmatched=[...extensions.keys()].filter(k=>!rows.some(r=>r.selector===k));assert.deepEqual(unmatched,[],'Review selectors must resolve');
const topicRows=catalog.map(t=>{
 const all=rows.filter(r=>r.topicId===t.topicId),shortlist=all.filter(r=>r.scopeStatus==='AUTUMN_TOPIC_WITH_SUPPLIED_MATERIAL');
 return {topicId:t.topicId,title:t.title,term:topics.get(t.topicId).term,questionIds:all.length,clusters:new Set(all.map(r=>r.cluster)).size,materialSupportedTopicShortlist:shortlist.length,extensionHold:all.filter(r=>r.extensionReason).length,taughtVerified:0,formalApproved:0};
});
const count=(a,k)=>Object.fromEntries([...a.reduce((m,r)=>m.set(k(r),(m.get(k(r))||0)+1),new Map())]);
const summary={questions:rows.length,topics:topics.size,byTermQuestions:count(rows,r=>r.term),byTermTopics:count([...topics.values()],t=>t.term),byScopeStatus:count(rows,r=>r.scopeStatus),extensionFlags:rows.filter(r=>r.extensionReason).length,autumnExtensionFlags:rows.filter(r=>r.term==='AUTUMN'&&r.extensionReason).length,autumnClusters:new Set(rows.filter(r=>r.term==='AUTUMN').map(r=>r.cluster)).size,autumnMaterialShortlistClusters:new Set(rows.filter(r=>r.scopeStatus==='AUTUMN_TOPIC_WITH_SUPPLIED_MATERIAL').map(r=>r.cluster)).size,unmatchedSelectors:unmatched,taughtVerified:0,formalNew:0,scope:'Term schedule and topic-level source evidence only. A question in the autumn shortlist is not proven taught, not individually source-certified, and not independently academically approved. Future topics held even if related material exists. No runtime changes.'};
assert.ok(rows.every(r=>!r.taughtVerified&&!r.dailyEligible&&!r.masteryEligible));
fs.writeFileSync('test-results/science-tgs-scope-20261206.json',JSON.stringify({summary,topicRows,rows},null,2));
console.log('TGS_SCIENCE_SCOPE '+JSON.stringify(summary));console.log('TGS_SCIENCE_SCOPE_TOPICS '+JSON.stringify(topicRows.map(t=>[t.topicId,t.term,t.questionIds,t.materialSupportedTopicShortlist,t.extensionHold])));
