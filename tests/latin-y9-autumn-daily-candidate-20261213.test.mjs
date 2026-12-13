import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
const base='qa-staging/latin-y9-autumn-daily-20261213/candidates.json';
const bank=JSON.parse(fs.readFileSync(base,'utf8'));
const candidates=bank.questions.filter(q=>q.dailyCandidate);
const read=p=>fs.readFileSync(p,'utf8');
const between=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i,'missing marker '+a);return s.slice(i,j)};
const core=read('assets/index-BLVOhKhN.core.js');
const {AS,MS,jS}=new Function(between(core,'function AS(e){','var NS=')+';return {AS,MS,jS}')();
const quiz=read('assets/quiz-session-y8fix-20260920.js');
const mark=new Function('a','d','x',between(quiz,'function A(e){','function V(e){')+';return B;')(MS,AS,jS);
const wrong={
1:['food','the mistress','food for the master'],
2:['money','not a letter'],3:['happy','not angry'],4:['genitive singular','dative plural'],5:['nominative singular','vocative plural'],
11:['they could sail to land','they could not walk to land','they could not sail'],12:['a temple','a small temple'],13:['leave','not stay'],
15:['perfect third person plural','imperfect third person singular','imperfect'],21:['in the garden','in Rome'],22:['walls','old walls'],23:['a slave','a woman'],
24:['perfect nuntius','imperfect viri','imperfect'],31:['letters','a book'],32:['read the book of words','write the words of the book'],33:['sad','not happy'],35:['imperative plural','infinitive'],
41:['master','slave-girl'],42:['money','a gift'],43:['master','the sailor'],44:['nominative plural','accusative singular'],45:['imperative singular','present plural'],
51:['opening the gate','guarding the temple'],52:['happy','not angry'],53:['from the villa','to the temple'],54:['accusative masculine plural','nominative feminine plural','nominative masculine singular'],
61:['Hector','Ulixes'],62:['a horse','Hector'],63:['Achilles','Aeneas'],65:['a gift from the gods','a gift for the Greeks'],66:['outside Troy','from Troy'],
71:['outside the horse','in the temple'],72:['midday','at dawn'],73:['awake','fighting'],74:['closed the gates','destroyed the horse'],76:['Trojans','Romans'],77:['Achilles','Hector'],
81:['the Greeks','the Trojans'],82:['Aeneas','Romulus','Anchises'],90:['Venus','Diana','Apollo'],
83:['destroying new walls','building old walls'],84:['water fell from the trees','blood fell from the walls'],85:['Apollo','Diana'],86:['stay in Thrace','go to Thrace'],87:['Crete','Troy'],88:['money','a temple'],89:['Delos','Troy']
};
test('all 90 remain inactive and every short candidate has review evidence and adversarial examples',()=>{
 assert.equal(bank.questions.length,90);assert.equal(new Set(bank.questions.map(q=>q.id)).size,90);
 assert.equal(bank.releaseAuthorized,false);
 assert.equal(candidates.length,47);
 assert.ok(bank.questions.every(q=>q.status==='disabled'&&q.formal===false&&q.dailyEligible===false));
 assert.ok(candidates.every(q=>q.format==='typed_equivalent'&&q.academicQA==='second_pass_content_checked'&&q.answer.optionalParentheticalAnnotations===false&&wrong[Number(q.id.slice(-3))]?.length));
 const extension=bank.questions.filter(q=>Number(q.id.slice(-3))>=71&&Number(q.id.slice(-3))<=80);
 assert.equal(extension.length,10);assert.ok(extension.every(q=>q.academicReview.extensionStatus.includes('included in Daily scope by parent instruction')));
 assert.deepEqual(extension.filter(q=>q.dailyCandidate).map(q=>Number(q.id.slice(-3))),[71,72,73,74,76,77]);
 assert.equal(bank.academicReview.extensionHold,0);
});
test('actual Daily marker and actual core normalization accept all declared short answers, but reject denials, wrong case/tense/meaning and blanks',()=>{
 let checks=0,errors=[];
 for(const q of candidates){
   const n=Number(q.id.slice(-3)),a=q.answer.accepted[0];
   const positive=[...q.answer.accepted,a.toUpperCase(),'  '+a.replace(/ /g,'   ')+'  ',a+'.'];
   const negative=['','not '+a,'(not) '+a,a+' (not)',...wrong[n]];
   for(const [expected,values] of [[true,positive],[false,negative]])for(const value of values){
      checks++;try{const r=mark(q,value,'latin',{});if(r.ok!==expected||r.score!==(expected?1:0))errors.push({id:q.id,value,expected,actual:r});}catch(e){errors.push({id:q.id,value,error:String(e)})}
   }
 }
 console.log('LATIN_ACTUAL_MARKER_CHECKS',JSON.stringify({checks,failures:errors}));
 assert.deepEqual(errors,[]);
});
test('no same passage family can be counted as independent same-session supply; source holds remain excluded',()=>{
 assert.equal(new Set(candidates.map(q=>q.sessionFamily)).size,27);
 assert.ok(candidates.every(q=>q.sessionFamily&&q.academicReview.sourceStatus==='checked'));
 const picked=[];const used=new Set();
 for(const q of candidates){if(used.has(q.sessionFamily))continue;used.add(q.sessionFamily);picked.push(q);if(picked.length===15)break}
 assert.equal(picked.length,15);
 assert.equal(new Set(picked.map(q=>q.sessionFamily)).size,15);
 // This is supply arithmetic only. It does NOT exercise the production planner.
});
test('read-only exact-stem and ID audit across direct Latin banks, packed school updates and November study assets',()=>{
 const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const hits=[],ids=[],sourceCounts={}; const stems=new Map(candidates.map(q=>[norm(q.prompt.split('\n\n').at(-1)),q.id]));
 assert.ok(stems.size>0);
 const newIds=new Set(bank.questions.map(q=>q.id));
 function walk(x,p){if(!x||typeof x!=='object')return;if(Array.isArray(x)){x.forEach(v=>walk(v,p));return}
  if(typeof x.prompt==='string'&&(x.id||x.conceptId)){sourceCounts[p]=(sourceCounts[p]||0)+1;let id=stems.get(norm(x.prompt));if(id)hits.push({source:p,existing:x.id,candidate:id});if(newIds.has(x.id))ids.push({source:p,id:x.id})}
  Object.values(x).forEach(v=>walk(v,p))
 }
 for(const name of fs.readdirSync('content/topics').filter(n=>/^la-.*\.json$/.test(n))){const p='content/topics/'+name;walk(JSON.parse(read(p)),p)}
 walk(JSON.parse(read('assessment/banks/latin.json')),'assessment/banks/latin.json');
 const packed=fs.readdirSync('content/school-update-20260919').filter(n=>/^runtime-.*\.txt$/.test(n));
 assert.ok(packed.length>0);
 // runtime-00..11 are consecutive base64 chunks of ONE gzip stream.
 const sorted=packed.slice().sort();
 assert.deepEqual(sorted,Array.from({length:12},(_,i)=>'runtime-'+String(i).padStart(2,'0')+'.txt'),'complete runtime shard sequence required');
 const encoded=sorted.map(name=>read('content/school-update-20260919/'+name).trim()).join('');
 const obj=JSON.parse(zlib.gunzipSync(Buffer.from(encoded,'base64')).toString('utf8'));
 const packedSource='content/school-update-20260919/runtime-00..11';
 // Decode the same compact t[].q[] / i,p schema verified by year9-school-update-qa.mjs.
 assert.ok(Array.isArray(obj.t),'packed topic array required');
 const latinTopics=obj.t.filter(t=>t.s==='latin');
 assert.equal(latinTopics.length,11,'expected Latin topic count');
 for(const t of latinTopics){assert.ok(Array.isArray(t.q));for(const q of t.q){assert.ok(q.i&&q.p,'packed Latin question ID and stem required');walk({id:q.i,prompt:q.p},packedSource)}}
 assert.equal(sourceCounts[packedSource],414,'all packed Latin records audited');
 for(const p of ['study/latin/november-2026/unseen-passages.js','study/latin/november-2026/nov23-papers.js','study/latin/november-2026/exam-data.js']){
  const s=norm(read(p));for(const [stem,id] of stems)if(s.includes(stem))hits.push({source:p,candidate:id});
 }
 console.log('LATIN_EXACT_DEDUP',JSON.stringify({checkedRecords:Object.values(sourceCounts).reduce((a,b)=>a+b,0),checkedFiles:Object.keys(sourceCounts).length,packedFiles:packed.length,hits,ids}));
 assert.deepEqual(ids,[]);assert.deepEqual(hits,[]);
 // Exact stems only; thematic/semantic duplication still needs human review.
});


test('candidate semantic triage compares old answer targets and context tokens, without authorising credit',()=>{
 const normal=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const skip=new Set('the a an of in on to and for with which what was were is are who did does give name state according teacher classroom passage latin english translate into answer how from it they their his her at by as be or'.split(' '));
 const words=s=>new Set(normal(s).split(' ').filter(x=>x.length>2&&!skip.has(x)));
 const relevant=(q,a)=>{const x=words(q),y=words(a);const shared=[...x].filter(w=>y.has(w));return {shared,similarity:shared.length/Math.max(1,Math.min(x.size,y.size))}};
 const existing=[];
 function walk(x,p){if(!x||typeof x!=='object')return;if(Array.isArray(x)){x.forEach(v=>walk(v,p));return}
 if(typeof x.prompt==='string'&&(x.id||x.conceptId))existing.push({source:p,id:x.id||x.conceptId,stem:x.prompt,answers:x.answer?.accepted||x.acceptedAnswers||x.answer?.model||x.modelAnswer||[]});
 Object.values(x).forEach(v=>walk(v,p))}
 for(const f of fs.readdirSync('content/topics').filter(n=>/^la-.*\.json$/.test(n))){const p='content/topics/'+f;walk(JSON.parse(read(p)),p)}
 walk(JSON.parse(read('assessment/banks/latin.json')),'assessment/banks/latin.json');
 const chunks=Array.from({length:12},(_,i)=>'content/school-update-20260919/runtime-'+String(i).padStart(2,'0')+'.txt');
 const packed=JSON.parse(zlib.gunzipSync(Buffer.from(chunks.map(p=>read(p).trim()).join(''),'base64')).toString('utf8'));
 for(const t of packed.t.filter(t=>t.s==='latin'))for(const q of t.q)existing.push({source:t.id,id:q.i,stem:q.p,answers:q.a});
 assert.ok(existing.length>414);
 const list=x=>Array.isArray(x)?x.flatMap(list):typeof x==='string'?[x]:x&&typeof x==='object'?Object.values(x).flatMap(list):[];
 const report=candidates.map(q=>{
  const stem=q.prompt.split('\n\n').at(-1);
  const keys=new Set(q.answer.accepted.map(normal));
  const matches=existing.map(e=>{const a=list(e.answers);const exactAnswer=a.some(x=>keys.has(normal(x)));const score=relevant(stem,e.stem);return {...e,exactAnswer,...score}}).filter(e=>(e.exactAnswer&&e.shared.length>=1)||(e.shared.length>=2&&e.similarity>=0.6)).sort((a,b)=>Number(b.exactAnswer)-Number(a.exactAnswer)||b.similarity-a.similarity).slice(0,6).map(e=>({source:e.source,id:e.id,stem:e.stem,answerSample:list(e.answers).slice(0,3),exactAnswer:e.exactAnswer,shared:e.shared}));
  return {id:q.id,sessionFamily:q.sessionFamily,prompt:stem,model:q.modelAnswer,matches};
 });
 console.log('LATIN_SEMANTIC_TRIAGE '+JSON.stringify({existing:existing.length,candidates:report.length,report}));
 assert.equal(report.length,47);
 // Retrieval of plausible matches is not a semantic sign-off. Each match must be adjudicated; no release flags change.
 assert.equal(bank.releaseAuthorized,false);
});
