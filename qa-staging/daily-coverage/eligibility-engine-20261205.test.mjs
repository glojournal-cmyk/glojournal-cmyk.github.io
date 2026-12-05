import assert from 'node:assert/strict';
import {test} from 'node:test';
import {classifyEligibility,selectDaily} from './eligibility-engine-20261205.mjs';
const q=(id,extra={})=>({id,source:'fixture.json',payloadSHA256:'a'.repeat(64),sourceSHA256:'b'.repeat(64),subject:'french',year:9,topicId:'grammar',conceptId:id,active:true,formal:true,status:'enabled',...extra});
const proof=(r,extra={})=>({id:r.id,source:r.source,payloadSHA256:r.payloadSHA256,sourceSHA256:r.sourceSHA256,subject:r.subject,year:r.year,topicId:r.topicId,conceptId:r.conceptId,academic:'INDEPENDENT_PASS',academicRef:'fixture academic',reviewer:'fixture reviewer',independent:true,curriculum:'CONFIRMED_TAUGHT',curriculumRef:'fixture curriculum',marking:'AUTOMATED_VERIFIED',markingRef:'fixture tests',routes:['standard','mastery','weakness','due'],runtime:'VERIFIED',routeRef:'fixture runtime',...extra});
const check=(r,e,options={})=>classifyEligibility([r],e,{resolvedSources:[r],...options})[0];
const slot={subject:'french',year:9,route:'standard',target:2,topicIds:['grammar','pronunciation']};
test('missing evidence fails closed',()=>assert.equal(check(q('a'),[]).eligibilityReason,'MISSING_EXACT_APPROVAL'));
test('all exact gates required',()=>{let r=q('a');assert.equal(check(r,[proof(r)]).eligibility,'ELIGIBLE');for(const [k,v,reason] of [['academic','PASS','ACADEMIC_HOLD'],['independent',false,'ACADEMIC_HOLD'],['curriculum','UNKNOWN','CURRICULUM_HOLD'],['marking','PASS','MARKING_HOLD'],['manualReview',true,'MARKING_HOLD'],['runtime','UNKNOWN','ROUTE_HOLD'],['sourceSHA256','c'.repeat(64),'STALE_OR_MISMATCHED_EVIDENCE'],['topicId','other','STALE_OR_MISMATCHED_EVIDENCE']])assert.equal(check(r,[proof(r,{[k]:v})]).eligibilityReason,reason);});
test('changed payload and duplicate approval rejected',()=>{let r=q('a');assert.equal(check(r,[proof(r,{payloadSHA256:'d'.repeat(64)})]).eligibilityReason,'MISSING_EXACT_APPROVAL');assert.equal(check(r,[proof(r),proof(r)]).eligibilityReason,'AMBIGUOUS_EVIDENCE');});
test('disabled guided conflicted and unverified runtime rejected',()=>{let r=q('a');for(const patch of [{status:'preview'},{formal:false},{active:false}])assert.equal(check({...r,...patch},[proof(r)]).eligibility,'HOLD');assert.equal(check(r,[proof(r)],{conflictingIds:['a']}).eligibilityReason,'UNRESOLVED_VERSION_CONFLICT');assert.equal(check(r,[proof(r)],{resolvedSources:[]}).eligibilityReason,'RUNTIME_SOURCE_UNVERIFIED');});
test('same id in two runtime sources cannot be merged',()=>{let a=q('a'),b=q('a',{source:'other.json'});assert.ok(classifyEligibility([a,b],[proof(a),proof(b)],{resolvedSources:[a,b]}).every(r=>r.eligibilityReason==='AMBIGUOUS_RUNTIME_ID'));});
test('wrong year and subject never accepted in slot; compatible short topics can combine',()=>{let rows=[q('a'),q('b',{topicId:'pronunciation'}),q('c',{year:8}),q('d',{subject:'latin'}),q('e',{topicId:'other'})];let p=classifyEligibility(rows,rows.map(r=>proof(r)),{resolvedSources:rows});let s=selectDaily(p,slot,{day:'2026-12-05'});assert.deepEqual(s.selected.map(r=>r.id),['a','b']);assert.equal(s.shortfall,0);});
test('due wrong prioritized and non-due wrong excluded',()=>{let rows=['a','b','c','d'].map(id=>q(id));let p=classifyEligibility(rows,rows.map(r=>proof(r)),{resolvedSources:rows});let history={a:{wrong:true,dueDay:'2026-12-06'},b:{wrong:true,dueDay:'2026-12-05',attempts:3},c:{attempts:5}};assert.deepEqual(selectDaily(p,slot,{day:'2026-12-05',history}).selected.map(r=>r.id),['b','d']);assert.deepEqual(selectDaily(p,{...slot,route:'due'},{day:'2026-12-05',history}).selected.map(r=>r.id),['b']);});
test('cross-slot reservations prevent repeated concepts; no filler',()=>{let rows=[q('a',{conceptId:'shared'}),q('b',{conceptId:'shared'}),q('c')];let p=classifyEligibility(rows,rows.map(r=>proof(r)),{resolvedSources:rows});let a=selectDaily(p,{...slot,target:1},{day:'2026-12-05'});let b=selectDaily(p,slot,{day:'2026-12-05',usedIds:a.usedIds,usedConcepts:a.usedConcepts});assert.deepEqual(b.selected.map(r=>r.id),['c']);assert.equal(b.shortfall,1);});
test('synthetic 365 day rotation covers all 100 IDs; 10 per day; no duplicates',()=>{let rows=Array.from({length:100},(_,i)=>q('q'+String(i).padStart(3,'0')));let p=classifyEligibility(rows,rows.map(r=>proof(r)),{resolvedSources:rows}),history={},seen=new Set();for(let i=0;i<365;i++){let day=new Date(Date.UTC(2026,11,5+i)).toISOString().slice(0,10);let s=selectDaily(p,{...slot,target:10},{day,history});assert.equal(s.selected.length,10);assert.equal(new Set(s.selected.map(r=>r.id)).size,10);for(let r of s.selected){seen.add(r.id);history[r.id]={attempts:(history[r.id]?.attempts||0)+1,lastDay:day};}if(i===9)assert.equal(seen.size,100);}assert.equal(seen.size,100);});

test('coverage rotation cannot starve unseen IDs with perpetual correct-answer due dates',()=>{
 const rows=Array.from({length:70},(_,i)=>q('q'+String(i).padStart(3,'0')));
 const p=classifyEligibility(rows,rows.map(r=>proof(r)),{resolvedSources:rows});
 for(const rotation of ['legacy','coverage']){
  const history={},seen=new Set();
  for(let i=0;i<7;i++){
   const day=new Date(Date.UTC(2026,11,5+i)).toISOString().slice(0,10);
   const tomorrow=new Date(Date.UTC(2026,11,6+i)).toISOString().slice(0,10);
   const selection=selectDaily(p,{...slot,target:10},{day,history,rotation});
   assert.equal(selection.selected.length,10);
   for(const r of selection.selected){seen.add(r.id);history[r.id]={attempts:(history[r.id]?.attempts||0)+1,lastDay:day,dueDay:tomorrow,wrong:false};}
  }
  assert.equal(seen.size,rotation==='coverage'?70:10);
 }
});
test('coverage protects fresh learning while reserving due errors and respecting due dates',()=>{
 const rows=Array.from({length:24},(_,i)=>q('q'+String(i).padStart(2,'0')));
 const p=classifyEligibility(rows,rows.map(r=>proof(r)),{resolvedSources:rows});
 const day='2026-12-05',history={};
 for(const r of rows.slice(0,8))history[r.id]={attempts:2,wrong:true,dueDay:day};
 history.q08={attempts:2,wrong:true,dueDay:'2026-12-06'};
 history.q09={attempts:2,wrong:false,dueDay:day};
 const s=selectDaily(p,{...slot,target:10},{day,history,rotation:'coverage'});
 assert.equal(s.selected.filter(r=>history[r.id]?.wrong).length,2);
 assert.equal(s.selected.filter(r=>!history[r.id]).length,8);
 assert.ok(!s.selected.some(r=>r.id==='q08'));
 const due=selectDaily(p,{...slot,route:'due',target:10},{day,history,rotation:'coverage'});
 assert.equal(due.selected.length,9);assert.ok(!due.selected.some(r=>r.id==='q08'));
 const weak=selectDaily(p,{...slot,route:'weakness',target:10},{day,history,rotation:'coverage'});
 assert.equal(weak.selected.length,8);assert.ok(weak.selected.every(r=>history[r.id]?.wrong));
});
