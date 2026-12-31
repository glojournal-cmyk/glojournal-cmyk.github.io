import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {normalizeStudyNote,groupStudyTopics,releasedStudyNote} from '../assets/study-content-20260930.js';
const core=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
// Keep the loader closure together, including the real overlay lookup,
// conversion and in-flight read map. Only transport and date are injected.
function section(a,b){
 const start=core.indexOf(a),end=core.indexOf(b,start);
 assert.ok(start>=0&&end>start,a);
 return core.slice(start,end);
}
const block=section('async function readSchoolJSON(','function CC()')+
 section('function examReleaseQuestion(','function EC(e,t)');
const catalog={topics:[],bySubjectYear:[],totals:{topics:0,questions:0,enabled:0}};
const packs=new Map();
const fetchReleased=async()=>({ok:true,json:async()=>({questions:[{id:'q',prompt:'Question',answer:{accepted:['yes']}}],groups:[{questions:[{id:'q',prompt:'Question',answer:{accepted:['yes']}}]}]})});
const ctx=vm.createContext({bC:catalog,examReleaseToday:()=> '2026-09-30',fetch:fetchReleased,schoolContentFetch:(input,init)=>fetchReleased(input,init),examReleaseQuestion:(q,p)=>({...q,topicId:p.topicId,format:'typed_exact'}),releasedStudyNote:async p=>({title:p.title,overview:'Valid lesson'}),xC:packs,console});
Object.assign(ctx,{AbortController,DOMException,setTimeout,clearTimeout,schoolContentLeaving:false,schoolContentAbortController:null});
vm.runInContext(block,ctx);
await Promise.all([ctx.attachReleasedExamPapers(catalog),ctx.attachReleasedExamPapers(catalog),ctx.attachReleasedExamPapers(catalog)]);
assert.equal(catalog.topics.length,3,'Concurrent loading must register each released paper only once');
assert.equal(new Set(catalog.topics.map(t=>t.topicId)).size,3);
assert.equal(catalog.totals.topics,3);
assert.equal(packs.size,3);
const indexed=JSON.parse(fs.readFileSync('content/catalog.json')).schoolOverlays;
assert.ok(indexed?.releasedExams);
for(const useIndex of [true,false]){
 const db={topics:[],bySubjectYear:[],totals:{topics:0,questions:0,enabled:0},schoolOverlays:useIndex?indexed:null};
 const api=vm.createContext({...ctx,bC:db,xC:new Map(),releasedStudyNote,examReleaseToday:()=> '2026-12-31',
  schoolContentFetch:async url=>({ok:true,json:async()=>JSON.parse(fs.readFileSync('.'+url.split('?')[0]))})});
 vm.runInContext(block,api);
 await Promise.all(Array.from({length:3},()=>api.attachReleasedExamPapers(db)));
 assert.equal(db.topics.length,4);
 assert.equal(api.xC.size,useIndex?0:4);
 for(const paper of vm.runInContext('releasedExamPapers',api)){
  const id=paper.topicId,rows=db.topics.filter(t=>t.topicId===id);
  assert.equal(rows.length,1);
  const [a,b,c]=await Promise.all([api.TC(id),api.TC(id),api.TC(id)]);
  assert.ok(a===b&&a===c&&a.note.overview);
  const raw=await (await api.schoolContentFetch(paper.bank)).json();
  const qs=paper.grouped?raw.groups.flatMap(g=>g.questions):raw.questions;
  assert.equal(a.questions.length,rows[0].questions);
  assert.equal(qs.length,rows[0].questions);
  qs.forEach((q,i)=>{
   const actual=a.questions[i];assert.equal(actual.id,q.id);
   assert.ok(Object.keys(q.answer).length);
   for(const k of Object.keys(q.answer))assert.deepEqual(actual.answer[k],q.answer[k]);
  });
 }
}
for(const p of packs.values())assert.ok(p.note.overview,'Released topics need readable lesson notes');
const groups=groupStudyTopics([{topicId:'a',unitId:'u1',unitName:'Unit 1'},{topicId:'a',unitId:'u1'},{topicId:'b',unitId:'u2',unitName:'Unit 2'}]);
assert.equal(groups.length,2);assert.equal(groups.flatMap(g=>g.topics).length,2);
const learn=fs.readFileSync('assets/study._subject.learn-BvTzW3pu.js','utf8');
const noteRenderer=learn.slice(learn.indexOf('function O(e)'),learn.indexOf('export{'));
const jsx=(type,props,key)=>({type,props,key}),flatten=(node,out=[])=>{if(node==null)return out;if(Array.isArray(node)){node.forEach(x=>flatten(x,out));return out;}out.push(node);if(typeof node==='object')flatten(node.props?.children,out);return out;};
const renderCtx=vm.createContext({normalizeStudyNote,S:{useState:()=>[{},()=>{}]},C:{jsx,jsxs:jsx},v:'Card',b:'CheckIcon',s:'Input',_:'Button',r:'Link',w:'Footer',l:value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()});
vm.runInContext(noteRenderer,renderCtx);
for(const id of ['fr-y9-u1-paris-travel','chem-y9-c4']){
 const pack=JSON.parse(fs.readFileSync(`content/topics/${id}.json`));
 const note=normalizeStudyNote(pack.note);assert.equal(note.quickCheck.length,3);assert.ok(note.workedExamples.every(x=>x.prompt&&x.answer&&x.why));
 const tree=renderCtx.k({note,title:pack.title,completed:false,onComplete:()=>{},practiseHref:'/practice',subject:pack.subject});
 const nodes=flatten(tree);const inputs=nodes.filter(n=>n?.type==='Input');assert.equal(inputs.length,3);assert.ok(inputs.every(n=>n.props['aria-label']));
 assert.ok(nodes.some(n=>typeof n==='string'&&n.includes(note.workedExamples[0].answer)));
}
const malformed=normalizeStudyNote({quickCheck:['Describe a place.'],workedExamples:['Le musée ouvre.'],additionalSourceSections:[{url:'source.pdf'}]});
assert.equal(malformed.quickCheck.length,0,'Learning goals cannot become blank marked questions');
assert.equal(malformed.workedExamples[0].answer,'Le musée ouvre.');
const latin=await releasedStudyNote({topicId:'exam-latin-verbs',title:'Regular verbs: present, imperfect, perfect'});
assert.equal(latin.quickCheck.length,3);assert.ok(latin.workedExamples.every(x=>!x.prompt.includes('future')));
console.log('Study QA passed: concurrent releases, unique unit groups, rendered examples, accessible Quick Checks and released Latin tense notes.');

// An unfinished Learn fetch must not hold Practice, and the result of
// Practice must never replace an enriched lesson with the bare topic.
{
 let release,started,reads=0;
 const wait=new Promise(r=>release=r),seen=new Promise(r=>started=r);
 const id='bio-y8-balanced-diet';
 const api=vm.createContext({...ctx,bC:{schoolOverlays:indexed},xC:new Map(),
  schoolContentFetch:async url=>{reads++;return {ok:true,json:async()=>JSON.parse(fs.readFileSync('.'+url.split('?')[0]))}},
  applyStudyNoteUpdates:async pack=>{started();await wait;return {...pack,note:{...pack.note,check:'enriched'}}}
 });
 vm.runInContext(block,api);
 const lesson=api.TC(id);
 await seen;
 const practice=api.TC(id,{questionsOnly:true});
 assert.equal(practice,api.TC(id,{questionsOnly:true}));
 const bank=await practice;
 assert.ok(bank.questions.length>0);
 assert.equal(api.xC.has(id),false);
 assert.equal(reads,2);
 release();
 const full=await lesson;
 assert.equal(full.note.check,'enriched');
 assert.deepEqual(bank.questions,full.questions);
 assert.equal(await api.TC(id),full);
 assert.equal(await api.TC(id,{questionsOnly:true}),full);
}
