// Exact-payload semantic overlap triage. No formal whitelist or student writes.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const res=p=>read('test-results/'+p+'.json');
const stage=p=>read('qa-staging/current-main-'+p+'-20261205.json');
const sha=q=>createHash('sha256').update(JSON.stringify(q)).digest('hex');
const groups=read('qa-staging/science-semantic-review-groups-20261206.json');
assert.equal(groups.release,'HOLD');
const original=[...res('current-main-y9-balanced-candidates').rows.filter(r=>['biology','physics'].includes(r.subject)),...res('current-main-science-candidate-batch2').rows,...res('science-school-audit-20261205').rows].filter(r=>!r.hold);
const v=res('current-main-science-visual-repair-20261205').rows;
const records=new Map();
const bankCache=new Map();
function bank(t){if(!bankCache.has(t))bankCache.set(t,read('content/topics/'+t+'.json'));return bankCache.get(t)}
function add(q,source,e){
 assert.ok(q&&q.id&&q.conceptId&&q.topicId);
 if(e?.payloadSHA256)assert.equal(sha(q),e.payloadSHA256,q.id+' payload changed');
 records.set(q.id,{q,source,payloadSHA256:sha(q)});
}
for(const e of original)add(bank(e.topicId).questions.find(q=>q.id===e.id),'existing',e);
for(const r of stage('science-school-repairs').rows){const e=v.find(e=>e.id===r.question.id&&e.hold!=='MARKER_PROBE_FAILURE');if(e)add(r.question,'repair',e);}
for(const i of [1,2,3]){const m=stage('science-new-draft-batch'+i),a=res('current-main-science-new-draft-batch'+i);for(const r of m.rows){const e=a.rows.find(x=>x.id===r.question.id);if(e&&e.hold!=='MARKER_PROBE_FAILURE')add(r.question,'draft-'+i,e);}}
for(const r of stage('science-visual-draft').rows){const e=v.find(e=>e.id===r.question.id&&e.hold!=='MARKER_PROBE_FAILURE');if(e)add(r.question,'visual',e);}
const gap=res('science-gap-draft-manifest-20261206'),gapReview=res('science-gap-draft-review-20261206');
for(const r of gap.rows){const e=gapReview.rows.find(x=>x.id===r.question.id&&x.hold!=='MARKER_PROBE_FAILURE');if(e)add(r.question,'gap-draft',e);}
const extension=res('science-semantic-gap-round2-manifest-20261206'),extensionReview=res('science-semantic-gap-round2-review-20261206');
const added=extension.rows.filter(r=>extensionReview.rows.some(e=>e.id===r.question.id&&e.hold!=='MARKER_PROBE_FAILURE'));
for(const r of added){assert.ok(!r.dailyEligible&&!r.taughtVerified&&!r.masteryEligible);add(r.question,'semantic-gap-round2',extensionReview.rows.find(e=>e.id===r.question.id));}
assert.equal(records.size,426+added.length);
const ids=[...records.keys()], parent=new Map(ids.map(id=>[id,id]));
function find(x){let p=parent.get(x);if(p!==x){p=find(p);parent.set(x,p);}return p;}
function union(a,b){const x=find(a),y=find(b);if(x!==y)parent.set(y,x);}
const byConcept=new Map();
for(const {q} of records.values()){if(byConcept.has(q.conceptId))union(byConcept.get(q.conceptId),q.id);else byConcept.set(q.conceptId,q.id);}
assert.equal(byConcept.size,419+added.length);
function key(q){
 if(q.topicId.startsWith('bio-y9-school-20260927-')){
  const i=Number(q.topicId.split('-').at(-1));
  const m=q.id.match(/^bio-school-20260927-(\d+)$/);
  if(m)return 's'+i+':'+m[1];
  return 's'+i+':'+q.id.slice(q.topicId.length+1).replace(/^gap-20261206-/,'');
 }
 const topic=q.topicId.replace(/^bio-y9-/,'').replace(/^phys-y9-/,'');
 const stem=q.id.slice(q.topicId.length+1).replace(/^(qa20261205[bc]?-|visual-20261205-|gap-20261206-)/,'').replace(/-[a-f0-9]{10}-(typed|restore)$/,'');
 return topic+':'+stem;
}
const lookup=new Map();
for(const {q} of records.values()){const k=key(q);if(!lookup.has(k))lookup.set(k,[]);lookup.get(k).push(q.id);}
for(const r of added){
 const selector=key(r.question);
 const g=groups.groups.find(g=>g.key===r.skillTag);
 if(g){g.selectors.push(selector);}else{groups.groups.push({key:r.skillTag,reason:'Source-anchored assessed-operation proposal; author review pending independent approval.',selectors:[selector]});}
}
const review=[],explicit=new Set();
for(const g of groups.groups){
 const matches=[...new Set(g.selectors.flatMap(s=>lookup.get(s)||[]))];
 const unmatched=g.selectors.filter(s=>!lookup.has(s));
 for(const id of matches)explicit.add(id);
 for(const id of matches.slice(1))union(matches[0],id);
 review.push({...g,matchedIds:matches,unmatchedSelectors:unmatched});
}
// Exact duplicates use question text, full stimulus and target answers; not answer-only matching.
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const fingerprint=q=>JSON.stringify([norm(q.prompt),q.format,q.stimulus||{},q.answer?.mode,q.answer?.value,q.answer?.units||[],(q.answer?.accepted||[]).map(norm).sort()]);
const fp=new Map(),exactDuplicates=[];
for(const {q} of records.values()){const f=fingerprint(q);if(fp.has(f)){const first=fp.get(f);union(first,q.id);exactDuplicates.push([first,q.id]);}else fp.set(f,q.id);}
const components=new Map();
for(const id of ids){const root=find(id);if(!components.has(root))components.set(root,[]);components.get(root).push(id);}
const componentFor=new Map([...components].flatMap(([root,list])=>list.map(id=>[id,root])));
const catalog=read('content/catalog.json').topics.filter(t=>Number(t.year)===9&&['biology','physics'].includes(t.subject));
const topicRows=catalog.map(t=>{
 const qs=[...records.values()].filter(r=>r.q.topicId===t.topicId).map(r=>r.q);
 const exact=new Set(qs.map(q=>q.conceptId)).size,clustered=new Set(qs.map(q=>componentFor.get(q.id))).size;
 return {topicId:t.topicId,subject:t.subject,title:t.title,questionIds:qs.length,exactConceptIds:exact,clusteredUpperBound:clustered,identifiedWithinTopicReduction:exact-clustered,gapTo10LowerBound:Math.max(0,10-clustered),unclassifiedQuestionIds:qs.filter(q=>!explicit.has(q.id)).length};
});
const semanticGroups=[...components].filter(([root,list])=>list.length>1).map(([root,list])=>({root,questionIds:list,topics:[...new Set(list.map(id=>records.get(id).q.topicId))],exactConceptIds:new Set(list.map(id=>records.get(id).q.conceptId)).size}));
const summary={questionIds:ids.length,exactConceptIds:byConcept.size,explicitGroupsAuthored:review.length,groupsWithAtLeastTwoMatches:review.filter(g=>g.matchedIds.length>=2).length,explicitlyClusteredQuestionIds:explicit.size,unclassifiedQuestionIds:ids.length-explicit.size,exactDuplicatePairs:exactDuplicates.length,clusteredGlobalUpperBound:components.size,identifiedGlobalReduction:byConcept.size-components.size,crossTopicGroups:semanticGroups.filter(g=>g.topics.length>1).length,topicsAtLeast10UpperBound:topicRows.filter(t=>t.clusteredUpperBound>=10).length,remainingGapTo10LowerBound:topicRows.reduce((n,t)=>n+t.gapTo10LowerBound,0),formalNew:0,scope:'Conservative author overlap triage, not exhaustive or independent academic approval. Unclassified IDs are NOT certified distinct. Cross-topic clusters are shared anti-repetition groups; topics retain their own question variants. Counts are upper bounds, gaps are lower bounds. School scope and iPad remain unverified.'};
fs.writeFileSync('test-results/science-semantic-triage-round2-20261206.json',JSON.stringify({summary,topicRows,review,exactDuplicates,semanticGroups,rows:[...records.values()].map(({q,source,payloadSHA256})=>({id:q.id,topicId:q.topicId,conceptId:q.conceptId,source,payloadSHA256,selector:key(q),cluster:componentFor.get(q.id),explicitlyClassified:explicit.has(q.id),prompt:q.prompt,stimulus:q.stimulus,answer:q.answer}))},null,2));
console.log('SEMANTIC_TRIAGE_ROUND2 '+JSON.stringify(summary));console.log('SEMANTIC_GAPS_ROUND2 '+JSON.stringify(topicRows.filter(t=>t.gapTo10LowerBound>0).map(t=>[t.topicId,t.clusteredUpperBound,t.gapTo10LowerBound])));console.log('SEMANTIC_UNMATCHED_ROUND2 '+JSON.stringify(review.filter(g=>g.unmatchedSelectors.length).map(g=>[g.key,g.unmatchedSelectors])));

for(const {q} of records.values())if(!explicit.has(q.id))console.log('SEMANTIC_REMAINING '+JSON.stringify([key(q),q.prompt,q.stimulus?.text||'',q.answer?.accepted||q.answer?.value]));
