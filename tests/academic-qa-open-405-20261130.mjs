// Academic QA follow-up for the 405 items still open at verify_20261130.
// Every case runs against each live scorer that serves the item:
//  - practice/Daily markers (quiz-session-rWAnuDVj.js and quiz-session-y8fix-20260920.js),
//  - the assessment pipeline (app-v2 -> marking-hotfix-v3 -> biology-marking-20261003),
//  - the Latin Oct17 practice matcher (modelMatch).
// pos answers must score full marks; neg answers (junk, negations, wrong ideas) must not.
import fs from 'node:fs';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const {cases,selfMarked,scopeOpen}=JSON.parse(read('tests/academic-qa-open-405-20261130.cases.json'));

const core=read('assets/index-BLVOhKhN.core.js'),norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
let markers=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'].map(p=>{const s=read(p);return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),t=>t.normalize('NFC').trim())});
if(process.env.LUX_AUDIT_GUARDED_MARKERS==='1'){
 const {guardScienceMarker}=await import('../qa-staging/daily-coverage/science-denial-guard-20261205.mjs');
 markers=markers.map(guardScienceMarker);
}
const app=read('assessment/app-v2.js'),hot=read('assessment/marking-hotfix-v3.js'),bio=read('assessment/biology-marking-20261003.js');
const grade=new Function('window','state',app.slice(app.indexOf('function normal('),app.indexOf('function completeDescriptionQuestion('))+'\n'+hot+'\n'+bio+'\nreturn mark;')({}, {results:[]});
const {modelMatch}=await import(new URL('assets/latin-oct17-bank.js',root));

// Collect every occurrence of each id (ids are mirrored across banks).
const items=new Map();
const want=new Set([...Object.keys(cases),...selfMarked]);
function walk(n,file){
 if(Array.isArray(n)){for(const x of n)walk(x,file);return}
 if(!n||typeof n!=='object')return;
 if(typeof n.id==='string'&&n.answer&&want.has(n.id)){if(!items.has(n.id))items.set(n.id,[]);items.get(n.id).push({...n,_file:file})}
 for(const [k,v] of Object.entries(n))if(!['answer','stimulus','feedback','options'].includes(k)&&v&&typeof v==='object')walk(v,file);
}
for(const dir of ['content/topics','content/school-update-20260926','content/question-banks','assessment','assessment/banks'])
 for(const f of fs.readdirSync(new URL(dir,root)))if(f.endsWith('.json')){let d;try{d=JSON.parse(read(dir+'/'+f))}catch{continue}walk(d,dir+'/'+f)}
const b64=Array.from({length:12},(_,i)=>read(`content/school-update-20260919/runtime-${String(i).padStart(2,'0')}.txt`).trim()).join('');
for(const t of JSON.parse(zlib.gunzipSync(Buffer.from(b64,'base64')).toString('utf8')).t||[])for(const q of t.q||[])
 if(want.has(q.i)){if(!items.has(q.i))items.set(q.i,[]);items.get(q.i).push({id:q.i,format:q.f,prompt:q.p,answer:q.a,stimulus:q.s||{},subject:t.s,_file:'school-runtime'})}

const subjectOf=q=>q.subject||({bio:'biology',chem:'chemistry',phys:'physics',fr:'french',la:'latin',lv:'latin',eng:'english'})[String(q.id).split('-')[0]]||(/french/.test(q._file)?'french':/latin/.test(q._file)?'latin':'');
const isAssessment=q=>q._file.startsWith('assessment/')&&q._file!=='assessment/latin-oct17-20261017.json'||/^(phys-nov26-|bio-cell-|chem-school-|chem-schoolstyle-|chem-aqa-)/.test(q.id);
function credits(q,v){
 if(q._file==='assessment/latin-oct17-20261017.json')return [modelMatch(q,v)?1:0];
 if(isAssessment(q)){const qq={...q};if(q.id.startsWith('phys-nov26-'))qq.assessmentId='physics-nov26';return [grade(qq,v).credit||0]}
 return markers.map(B=>{const r=B(q,v,subjectOf(q),{});if(r.reviewOnly)return 0;const t=r.total||1;return r.ok&&(r.score||0)/t>=0.999?1:Math.min((r.score||0)/t,0.999)});
}
let checks=0,pos=0,neg=0;const fails=[];
for(const [id,c] of Object.entries(cases)){
 const qs=items.get(id);assert.ok(qs&&qs.length,'missing item '+id);
 for(const q of qs){
  for(const v of c.pos){checks++;pos++;const cr=credits(q,v);if(!cr.every(x=>x>=0.999))fails.push(['pos',id,q._file,v,cr])}
  for(const v of c.neg){checks++;neg++;const cr=credits(q,v);if(cr.some(x=>x>=0.999))fails.push(['neg',id,q._file,v,cr])}
 }
}
// Extended writing/speaking items are deliberately self-/teacher-marked (reviewOnly): no auto-score.
for(const id of selfMarked){const qs=items.get(id);assert.ok(qs&&qs.length,'missing item '+id);
 for(const q of qs){assert.equal(q.answer.reviewOnly,true,id);for(const B of markers){checks++;assert.equal(B(q,q.answer.modelAnswer||'x',subjectOf(q),{}).reviewOnly,true,id)}}}
assert.deepEqual(fails,[],JSON.stringify(fails.slice(0,20)));
assert.equal(Object.keys(cases).length+selfMarked.length+scopeOpen.length,405);
console.log(JSON.stringify({cases:Object.keys(cases).length,selfMarked:selfMarked.length,scopeOpen:scopeOpen.length,posChecks:pos,negChecks:neg,checks}));
