// Author-draft scoring probes, never a formal approval or runtime import.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const input=JSON.parse(fs.readFileSync('qa-staging/current-main-science-new-draft-batch3-20261205.json','utf8'));
assert.equal(input.release,'HOLD');
const core=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const paths=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'];
const markers=paths.map(p=>{const s=fs.readFileSync(p,'utf8');return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),v=>v.normalize('NFC').trim())});
const used=new Set(),rows=[];
for(const row of input.rows){
 const q=row.question;
 assert.ok(!row.dailyEligible&&!row.taughtVerified&&!row.masteryEligible);
 assert.ok(!used.has(q.id));used.add(q.id);
 const b=fs.readFileSync('content/topics/'+q.topicId+'.json'),bank=JSON.parse(b);
 assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),row.sourceBankBlob);
 assert.ok(!bank.questions.some(x=>x.id===q.id||x.conceptId===q.conceptId));
 const a=q.answer;
 const good=q.format==='calculation'?[String(a.value),...a.units.map(u=>a.value+' '+u)]:a.accepted;
 const bad=['','unrelated 987zx',good[0]+'; unrelated 987zx'];
 if(q.format==='calculation'){bad.push(String(a.value+Math.max(1,Math.abs(a.value)*.2)));bad.push(a.value+' invalidunit');}
 else if(good[0]==='no')bad.push('yes');
 else if(good[0]==='increase')bad.push('decrease');
 else if(good[0]==='float')bad.push('sink');
 else if(good[0]==='TCAGG')bad.push('AGTCC','TCAGA','TCAGGG');
 else bad.push('not '+good[0]);
 const tests=[...good.map(v=>[v,true]),...bad.map(v=>[v,false])].flatMap(([v,want])=>markers.map((m,marker)=>{try{const z=m(q,v,bank.subject,{}),got=z.ok===true&&!z.reviewOnly&&Number(z.score)>=Number(z.total||1);return {v,want,got,marker,pass:got===want}}catch(e){return {v,want,marker,pass:false,error:String(e)}}}));
 rows.push({id:q.id,topicId:q.topicId,tests,hold:tests.some(t=>!t.pass)?'MARKER_PROBE_FAILURE':'SCOPE_AND_INDEPENDENT_REVIEW_PENDING'});
}
const summary={drafted:rows.length,markerPass:rows.filter(r=>r.hold!=='MARKER_PROBE_FAILURE').length,markerHold:rows.filter(r=>r.hold==='MARKER_PROBE_FAILURE').length,probes:rows.reduce((n,r)=>n+r.tests.length,0),failedProbes:rows.reduce((n,r)=>n+r.tests.filter(t=>!t.pass).length,0),byTopic:Object.fromEntries([...new Set(rows.map(r=>r.topicId))].map(t=>[t,{drafted:rows.filter(r=>r.topicId===t).length,markerPass:rows.filter(r=>r.topicId===t&&r.hold!=='MARKER_PROBE_FAILURE').length}])),formalNew:0};
fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/current-main-science-new-draft-batch3.json',JSON.stringify({summary,rows},null,2));console.log('SCIENCE_NEW_DRAFT3 '+JSON.stringify(summary));for(const row of rows.filter(r=>r.hold==='MARKER_PROBE_FAILURE'))console.log('SCIENCE_NEW_DRAFT3_HOLD '+JSON.stringify({id:row.id,failed:row.tests.filter(t=>!t.pass)}));
