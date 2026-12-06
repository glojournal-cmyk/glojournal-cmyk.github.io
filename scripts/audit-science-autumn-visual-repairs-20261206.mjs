import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const hash=q=>createHash('sha256').update(JSON.stringify(q)).digest('hex');
const core=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const markers=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'].map(p=>{const s=fs.readFileSync(p,'utf8');return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),v=>v.normalize('NFC').trim());});
const audit=read('qa-staging/science-autumn-visual-inspection-20261206.json');
const drafts=read('qa-staging/science-autumn-visual-repairs-20261206.json');
const originalManifest='qa-staging/current-main-science-visual-draft-20261205.json';
const originalBytes=fs.readFileSync(originalManifest);
const old=read(originalManifest);
const originalAssets=Object.entries(audit.assetGitBlobs);
assert.equal(originalAssets.length,5);assert.equal(audit.rows.length,9);assert.equal(drafts.rows.length,3);
for(const [name,sha] of originalAssets){const p=name==='biology-field-20260927'?'assessment/diagrams/'+name+'.svg':'qa-staging/science-visuals-20261205/'+name+'.svg';assert.equal(blob(fs.readFileSync(p)),sha);}
const expectedAssets={'qa-staging/science-visuals-20261206/specialised-cell-repair.svg':'dd33e30e69f95145f3c44c45aa3d952244f0a2cc','qa-staging/science-visuals-20261206/biology-field-repair.svg':'4dc954c9f2fae24217fa6b9c6da7caea4fdc0b39'};
const rows=[];
for(const r of drafts.rows){
 const q=r.question;
 assert.equal(q.id,r.sourceQuestion.id);assert.equal(q.conceptId,r.sourceQuestion.conceptId);
 assert.ok(!r.dailyEligible&&!r.taughtVerified&&!r.masteryEligible&&r.visualRequired);
 assert.ok(audit.rows.some(x=>x[0]===q.id));
 const b=fs.readFileSync('content/topics/'+q.topicId+'.json'),bank=JSON.parse(b);
 assert.equal(blob(b),r.sourceBankBlob);
 if(r.sourceManifestBlob){assert.equal(blob(originalBytes),r.sourceManifestBlob);assert.deepEqual(old.rows.find(x=>x.question.id===q.id).question,r.sourceQuestion);}
 else assert.deepEqual(bank.questions.find(x=>x.id===q.id),r.sourceQuestion);
 assert.equal(q.stimulus.image,'/'+r.asset);assert.equal(blob(fs.readFileSync(r.asset)),expectedAssets[r.asset]);
 const positives=q.answer.accepted;
 const negatives=q.id.endsWith('-identify')?['neurone','egg cell','red blood cell','flagellum']:q.id.endsWith('-tail')?['nucleus','acrosome','mitochondria','head']:['100 mm','500 μm','20 μm','1000 μm'];
 if(q.id==='bio-school-20260927-028'){assert.ok(!/0\.50|five|5 cells|500/.test(q.prompt));assert.ok(q.stimulus.imageAlt.includes('0.50 mm'));}
 const probes=[...positives.map(v=>[v,true]),...negatives.map(v=>[v,false]),['',false],['unrelated 987zx',false]].flatMap(([v,want])=>markers.map((m,marker)=>{try{const z=m({...q,feedback:q.feedback||{short:''},stimulus:q.stimulus||{}},v,bank.subject,{});const got=z.ok===true&&!z.reviewOnly&&Number(z.score)>=Number(z.total||1);return {v,want,got,marker,pass:got===want};}catch(e){return {v,want,marker,pass:false,error:String(e)}}}));
 rows.push({id:q.id,payloadSHA256:hash(q),asset:r.asset,assetBlob:expectedAssets[r.asset],probes,failed:probes.filter(x=>!x.pass)});
}
const summary={originalAssetsVerified:5,originalQuestionsInspected:9,repairedQuestions:rows.length,repairedAssetsVerified:2,markerPass:rows.filter(r=>!r.failed.length).length,probes:rows.reduce((n,r)=>n+r.probes.length,0),failedProbes:rows.reduce((n,r)=>n+r.failed.length,0),formalNew:0,independentApproved:0,taughtVerified:0,deviceRender:'NOT_TESTED'};
fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/science-autumn-visual-repair-20261206.json',JSON.stringify({summary,rows},null,2));
console.log('AUTUMN_VISUAL_REPAIR '+JSON.stringify(summary));for(const r of rows.filter(r=>r.failed.length))console.log('AUTUMN_VISUAL_REPAIR_HOLD '+JSON.stringify({id:r.id,failed:r.failed}));assert.equal(summary.failedProbes,0);
