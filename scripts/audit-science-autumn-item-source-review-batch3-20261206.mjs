// Bind author source/answer decisions to reconstructed candidate payloads. No release.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const manifest=read('qa-staging/science-autumn-item-source-review-batch3-20261206.json');
const all=read('test-results/science-semantic-triage-round2-20261206.json').rows;
const scope=read('test-results/science-tgs-scope-20261206.json').rows;
const byId=new Map(scope.map(r=>[r.id,r]));
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const rows=[],unresolved=[],seen=new Set();
for(const [selector,expected,source,pages,decision,rationale] of manifest.rows){
 assert.ok(!seen.has(selector),selector);seen.add(selector);
 assert.ok(manifest.sourceIds.includes(source)&&pages&&rationale);
 const matched=all.filter(q=>q.selector===selector);
 if(matched.length!==1){unresolved.push({selector,count:matched.length});continue;}
 const q=matched[0],t=byId.get(q.id);assert.ok(t&&t.term==='AUTUMN');
 const actual=q.answer.accepted??q.answer.value;
 const equal=typeof expected==='number'?typeof actual==='number'&&Math.abs(actual-expected)<1e-9:Array.isArray(actual)&&JSON.stringify(actual.map(norm).sort())===JSON.stringify(expected.split('|').map(norm).sort());
 const status=equal?decision:'ANSWER_SET_MISMATCH_HOLD';
 rows.push({id:q.id,selector,topicId:q.topicId,cluster:q.cluster,payloadSHA256:q.payloadSHA256,source,pages,expected,actual,decision:status,originalDecision:decision,rationale,taughtVerified:false,independentApproved:false,dailyEligible:false,masteryEligible:false});
}
const counts={};for(const r of rows)counts[r.decision]=(counts[r.decision]||0)+1;
const summary={manifestRows:manifest.rows.length,matched:rows.length,unresolved,byDecision:counts,answerSetMismatches:rows.filter(r=>r.decision==='ANSWER_SET_MISMATCH_HOLD').map(r=>({selector:r.selector,expected:r.expected,actual:r.actual})),formalNew:0,taughtVerified:0};
fs.writeFileSync('test-results/science-autumn-item-source-review-batch3-20261206.json',JSON.stringify({summary,rows},null,2));
console.log('AUTUMN_ITEM_SOURCE_REVIEW_BATCH3 '+JSON.stringify(summary));
assert.equal(unresolved.length,0);
assert.equal(summary.answerSetMismatches.length,0);
