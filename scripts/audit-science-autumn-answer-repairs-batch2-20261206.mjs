// Candidate-only repair and visual QA; no student runtime mutation.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const core=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const paths=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'];
const markers=paths.map(p=>{const s=fs.readFileSync(p,'utf8');return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),v=>v.normalize('NFC').trim())});
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const repairs=read('qa-staging/science-autumn-answer-repairs-batch2-20261206.json'),visuals={release:'HOLD',rows:[]};
assert.equal(repairs.release,'HOLD');assert.equal(visuals.release,'HOLD');
assert.equal(repairs.rows.length,3);assert.equal(visuals.rows.length,0);
const sha=b=>createHash('sha256').update(b).digest('hex');
const rows=[],ids=new Set();
for(const [kind,data] of [['repair',repairs],['visual',visuals]])for(const row of data.rows){
 const q=row.question;
 assert.ok(!row.dailyEligible&&!row.taughtVerified&&!row.masteryEligible&&!ids.has(q.id));ids.add(q.id);
 const b=fs.readFileSync('content/topics/'+q.topicId+'.json'),bank=JSON.parse(b);
 assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),row.sourceBankBlob);
 if(kind==='repair'){
   assert.deepEqual(bank.questions.find(x=>x.id===q.id),row.sourceQuestion);
   assert.equal(q.conceptId,row.sourceQuestion.conceptId);
   assert.ok(!q.answer.requiredGroups&&!q.answer.required);
 }else{
   assert.ok(row.visualRequired&&row.semanticDedupPending);
   assert.ok(!bank.questions.some(x=>x.id===q.id));
   assert.equal(q.stimulus.image,'/'+row.asset);
   assert.ok(fs.existsSync(row.asset)&&q.stimulus.imageAlt.length>10);
   assert.ok(!q.stimulus.text,'no text stimulus duplicating image');
 }
 const a=q.answer,good=q.format==='calculation'?[String(a.value),...a.units.map(u=>a.value+' '+u)]:a.accepted;
 const bad=['','unrelated 987zx',good[0]+'; unrelated 987zx',...(row.negative||[])];
 if(q.format==='calculation'){
   bad.push(String(a.value+Math.max(1,Math.abs(a.value)*.2)),a.value+' invalidunit');
   if(a.value<0)bad.push(String(-a.value));
 }else if(kind==='visual'){
   if(q.id.endsWith('-missing-base'))bad.push('G','A','T','guanine','not C');
   else if(q.id.endsWith('-compare-samples'))bad.push('A','sample A','both');
   else if(q.id.endsWith('-identify'))bad.push('neurone','egg cell','red blood cell');
   else if(q.id.endsWith('-tail'))bad.push('nucleus','mitochondria','acrosome');
 }
 const tests=[...new Set(good)].map(v=>[v,true]).concat([...new Set(bad)].map(v=>[v,false])).flatMap(([v,want])=>markers.map((m,marker)=>{try{const z=m(q,v,bank.subject,{}),got=z.ok===true&&!z.reviewOnly&&Number(z.score)>=Number(z.total||1);return {v,want,got,marker,pass:got===want}}catch(e){return {v,want,marker,pass:false,error:String(e)}}}));
 rows.push({kind,id:q.id,topicId:q.topicId,conceptId:q.conceptId,payloadSHA256:sha(JSON.stringify(q)),figureSHA256:row.asset?sha(fs.readFileSync(row.asset)):null,tests,hold:tests.some(t=>!t.pass)?'MARKER_PROBE_FAILURE':'SEPARATE_REVIEW_AND_SCOPE_PENDING'});
}
const summary={formalNew:0,byKind:Object.fromEntries(['repair','visual'].map(k=>{const a=rows.filter(r=>r.kind===k);return [k,{reviewed:a.length,markerPass:a.filter(r=>r.hold!=='MARKER_PROBE_FAILURE').length,markerHold:a.filter(r=>r.hold==='MARKER_PROBE_FAILURE').length,probes:a.reduce((n,r)=>n+r.tests.length,0),failedProbes:a.reduce((n,r)=>n+r.tests.filter(t=>!t.pass).length,0)}]})),visualGroups:new Set(visuals.rows.map(r=>r.question.conceptId)).size,assets:new Set(visuals.rows.map(r=>r.asset)).size};
fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/science-autumn-answer-repairs-batch2-20261206.json',JSON.stringify({summary,rows},null,2));console.log('AUTUMN_ANSWER_REPAIRS_BATCH2 '+JSON.stringify(summary));for(const r of rows.filter(x=>x.hold==='MARKER_PROBE_FAILURE'))console.log('AUTUMN_ANSWER_REPAIRS_BATCH2_HOLD '+JSON.stringify({id:r.id,failed:r.tests.filter(t=>!t.pass)}));

assert.equal(summary.byKind.repair.markerHold,0);
