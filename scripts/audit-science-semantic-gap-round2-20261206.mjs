// Isolated source-bound author drafts, not independently approved.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const specs=read('qa-staging/science-semantic-gap-round2-spec-20261206.json').rows;
assert.equal(specs.length,22);
const core=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const paths=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'];
const markers=paths.map(p=>{const s=fs.readFileSync(p,'utf8');return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),v=>v.normalize('NFC').trim())});
const rows=[],drafts=[],used=new Set(),topics=new Set();
for(const [topic,slug,sourceSelector,prompt,val,units,work,skill] of specs){
 const raw=fs.readFileSync('content/topics/'+topic+'.json'),bank=JSON.parse(raw);
 const anchors=bank.questions.filter(q=>q.id===sourceSelector||q.id.startsWith(topic+'-'+sourceSelector+'-')||q.id===topic+'-'+sourceSelector);assert.ok(anchors.length,topic+':'+sourceSelector);const numeric=typeof val==='number',id=topic+'-semantic-gap-20261206-'+slug;
 assert.ok(!used.has(id)&&!bank.questions.some(q=>q.id===id));used.add(id);topics.add(topic);
 const question={id,conceptId:topic+'-gap-20261206-'+skill,topicId:topic,topic:bank.title,format:numeric?'calculation':'typed_exact',prompt:prompt+(numeric&&units.length?' A number on its own will be read in '+units[0]+'.':''),difficulty:3,status:'enabled',options:null,answer:numeric?{mode:'numeric',value:val,units,tolerance:0,working:work,modelAnswer:String(val)+(units.length?' '+units[0]:''),checkFinalQuantity:true,unitInPrompt:!!units.length}:{mode:'exact_or_equivalent',accepted:val.split('|')},stimulus:{},feedback:{short:work,steps:[work],commonError:'Check the requested quantity, conditions and units.',remember:work},task:{label:numeric?'CALCULATE':'TYPE THE ANSWER',instruction:numeric?'Enter your final numerical answer.':'Type the precise answer.'},preview:true,ordinary:true};
 const blob=createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex');
 const a=question.answer,good=numeric?[String(val),...units.map(u=>val+' '+u)]:a.accepted;
 const bad=['','unrelated 987zx',good[0]+'; unrelated 987zx'];
 if(numeric){bad.push(String(val+Math.max(0.01,Math.abs(val)*.2)),val+' invalidunit');}
 else {bad.push('not '+good[0]);if(good[0]==='no')bad.push('yes');if(good[0]==='too high')bad.push('too low');if(good[0]==='A')bad.push('B');if(slug==='standard-form')bad.push('0','0 m','0.000003 m','0.000002 mm','2 m');}
 const tests=[...new Set(good)].map(v=>[v,true]).concat([...new Set(bad)].map(v=>[v,false])).flatMap(([v,want])=>markers.map((m,marker)=>{try{const z=m(question,v,bank.subject,{}),got=z.ok===true&&!z.reviewOnly&&Number(z.score)>=Number(z.total||1);return {v,want,got,marker,pass:got===want}}catch(e){return {v,want,marker,pass:false,error:String(e)}}}));
 const pass=tests.every(x=>x.pass);
 drafts.push({sourceBankBlob:blob,sourceAnchorIds:anchors.map(q=>q.id),topicId:topic,skillTag:skill,question,academicQA:'AUTHOR_CHECKED_PENDING_INDEPENDENT_SIGNOFF',taughtVerified:false,dailyEligible:false,masteryEligible:false,semanticDedupPending:true});
 rows.push({id,topicId:topic,conceptId:question.conceptId,payloadSHA256:createHash('sha256').update(JSON.stringify(question)).digest('hex'),tests,hold:pass?'SCOPE_AND_INDEPENDENT_REVIEW_PENDING':'MARKER_PROBE_FAILURE'});
}
assert.equal(topics.size,17);
const summary={drafted:rows.length,topics:topics.size,markerPass:rows.filter(r=>r.hold!=='MARKER_PROBE_FAILURE').length,markerHold:rows.filter(r=>r.hold==='MARKER_PROBE_FAILURE').length,probes:rows.reduce((n,r)=>n+r.tests.length,0),failedProbes:rows.reduce((n,r)=>n+r.tests.filter(t=>!t.pass).length,0),formalNew:0};
fs.mkdirSync('test-results',{recursive:true});
fs.writeFileSync('test-results/science-semantic-gap-round2-manifest-20261206.json',JSON.stringify({release:'HOLD',mode:'ISOLATED_GENERATED_FROM_AUTHOR_SPEC',rows:drafts},null,2));
fs.writeFileSync('test-results/science-semantic-gap-round2-review-20261206.json',JSON.stringify({summary,rows},null,2));
console.log('SEMANTIC_GAP_ROUND2 '+JSON.stringify(summary));
for(const row of rows.filter(r=>r.hold==='MARKER_PROBE_FAILURE'))console.log('SEMANTIC_GAP_ROUND2_HOLD '+JSON.stringify({id:row.id,failed:row.tests.filter(t=>!t.pass)}));
