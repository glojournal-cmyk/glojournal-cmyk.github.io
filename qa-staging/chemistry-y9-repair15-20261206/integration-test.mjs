import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {createPracticeQABridge,excludeReviewCandidates,previewReceipt} from './practice-qa-bridge.mjs';
import {V3_APPROVED,V3_TARGET,V3_TASK_SPEC,chooseApprovedTopic,buildDailyV3,v3ScopedQuestionEvidence} from '../../assets/daily-tasks-v3-20261122.js';
import {pinnedV3DailyPractice} from '../../assets/daily-v3-pinned-practice-20261122.js';
import {verifiedQuizSlots,reconcileDailySession} from '../../assets/daily-session-credit-20261021.js';
const here=path.dirname(new URL(import.meta.url).pathname),archive=path.join(here,'review15.zip');
const digest=createHash('sha256').update(fs.readFileSync(archive)).digest('hex');
assert.equal(digest,'1651b969e9d85f29d89cea23ad1e1e6bb7bbfc35c146818b1328840aebbddd13');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'chem-qa15-'));
const rows=[];
function check(name,fn){try{fn();rows.push({name,pass:true})}catch(e){rows.push({name,pass:false,error:String(e.message)})}}
try{
 execFileSync('unzip',['-q',archive,'-d',temp]);
 const read=n=>JSON.parse(fs.readFileSync(path.join(temp,n),'utf8'));
 const bank=read('bank.json'),probes=read('parity-probes.json'),dispositions=read('dispositions.json');
 const {createPreviewMarker}=await import(pathToFileURL(path.join(temp,'marker.mjs')).href);
 const bridge=createPracticeQABridge(bank,createPreviewMarker),byId=new Map(bank.items.map(q=>[q.id,q]));
 const source=fs.readFileSync('assets/quiz-session-y8fix-20260920.js','utf8');
 const start=source.indexOf('function A(e){'),end=source.indexOf('function V(e){',start);
 assert.ok(start>=0&&end>start);
 const block=source.slice(start,end),anchor='function B(e,t,n,r){';
 assert.equal(block.split(anchor).length,2);
 // Same extraction technique as existing repo tests; insertion occurs in memory only.
 const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
 const preserve=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ');
 const make=body=>new Function('a','d','x','qaBridge',body+';return B;')(norm,norm,preserve,bridge);
 const original=make(block),instrumented=make(block.replace(anchor,anchor+'const qaResult=qaBridge(e,t,n,r);if(qaResult!==null)return qaResult;'));
 const noCredit=g=>{assert.equal(g.ok,false);assert.equal(g.score,0);assert.equal(g.credit,0);assert.equal(g.formal,false);assert.equal(g.dailyEligible,false);assert.equal(g.masteryEvidence,false);assert.equal(g.final,false)};
 check('72 exact disabled candidates and unchanged 105 marks',()=>{assert.equal(bank.items.length,72);assert.equal(byId.size,72);assert.equal(bank.items.reduce((a,q)=>a+q.marks,0),105);assert.ok(bank.items.every(q=>q.status==='disabled'&&q.preview===true&&['formal','academicApproval','runtimeApproval','dailyEligible','productionEligible','masteryEvidence'].every(k=>q[k]===false)))});
 for(const probe of probes)check('B adapter parity '+probe.id+' '+probe.label,()=>{const g=instrumented(byId.get(probe.id),probe.response,'chemistry',{});noCredit(g);assert.equal(g.recognisedMarks,probe.expected);assert.equal(g.route,probe.route)});
 for(const q of bank.items){
  check('tampered payload '+q.id,()=>{const g=instrumented({...q,prompt:q.prompt+' altered'},q.answer.modelResponse,'chemistry',{});noCredit(g);assert.equal(g.recognisedMarks,0)});
  check('tampered approval '+q.id,()=>{const g=instrumented({...q,dailyEligible:true,formal:true},q.answer.modelResponse,'chemistry',{});noCredit(g);assert.equal(g.recognisedMarks,0)});
  check('wrong subject '+q.id,()=>{const g=instrumented(q,q.answer.modelResponse,'physics',{});noCredit(g);assert.equal(g.recognisedMarks,0)});
 }
 for(const [id,d] of Object.entries(dispositions))if(d!=='ACADEMIC_PASS')check('excluded '+id,()=>{const g=instrumented({id,marks:1},'anything','chemistry',{});noCredit(g);assert.equal(g.recognisedMarks,0)});
 check('unknown reserved candidate ID blocked',()=>noCredit(instrumented({id:'CHEM-Y9-AUT-UNKNOWN'},'anything','chemistry',{})));
 for(const [q,response] of [
  [{id:'ordinary-prose',format:'typed_exact',answer:{accepted:['a mixture of gases']}},' A MIXTURE OF GASES. '],
  [{id:'ordinary-formula',format:'typed_exact',answer:{accepted:['H₂O']}},'H2O'],
  [{id:'ordinary-formula',format:'typed_exact',answer:{accepted:['H₂O']}},'h2o'],
  [{id:'ordinary-numeric',format:'calculation',answer:{value:5,units:['g']}},'5 g']
 ])check('unchanged actual legacy B '+q.id+' '+response,()=>assert.deepEqual(instrumented(q,response,'chemistry',{}),original(q,response,'chemistry',{})));
 const day='2026-12-06',state={today:day,daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[]};
 const topics=[...new Set(bank.items.map(q=>q.topicId))];
 const held=topics.map(topicId=>({subject:'chemistry',year:9,topicId,academicQA:'pending',taughtVerified:false,concepts:bank.items.filter(q=>q.topicId===topicId).map(q=>({conceptId:q.conceptId,ids:[q.id]}))}));
 check('actual daily target unchanged',()=>{assert.equal(V3_TARGET,175);assert.equal(V3_TASK_SPEC.length,11)});
 check('no candidate present in existing signed whitelist',()=>{assert.ok(!JSON.stringify(V3_APPROVED).includes('CHEM-Y9-AUT-'))});
 for(const t of held)check('actual approved-topic selector rejects '+t.topicId,()=>assert.equal(chooseApprovedTopic([t],state,9,'chemistry',10),null));
 const testItems=bank.items.filter(q=>q.topicId==='chem-y9-c4').slice(0,10);
 assert.equal(testItems.length,10);
 // Artificial assignment ONLY to exercise interface. No approval or independence claim.
 const task={id:'y8-standard-b',dailyV3:true,planDate:day,target:10,progress:0,assignedSubject:'chemistry',assignedYear:9,assignedTopic:'chem-y9-c4',approvedQuestionIds:testItems.map(q=>q.id),approvedConceptByQuestion:Object.fromEntries(testItems.map((q,i)=>[q.id,'SYNTHETIC-TEST-'+i])),href:'/study/chemistry/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic=chem-y9-c4'};
 const args={dailyLocked:true,taskId:task.id,assignment:task,subject:'chemistry',year:9,topicId:task.assignedTopic,day};
 check('staging guard strips candidate bank before pinned selector',()=>{const r=pinnedV3DailyPractice({...args,questions:excludeReviewCandidates(bank.items)});assert.equal(r.items.length,0);assert.ok(r.issue)});
 check('unmodified pin trusts synthetic passed-in list: boundary documented',()=>assert.equal(pinnedV3DailyPractice({...args,questions:bank.items}).items.length,10));
 const answerRows=testItems.map(q=>previewReceipt(q,instrumented(q,q.answer.modelResponse,'chemistry',{})));
 const events=answerRows.map(a=>({...a,day,year:9,subject:'chemistry',topicId:task.assignedTopic,dailyTaskId:task.id}));
 const ss={...state,daily:[task],formalAttemptLog:events};
 check('actual V3 evidence excludes preview events',()=>assert.deepEqual(v3ScopedQuestionEvidence(ss,task,day),{attempts:0,correct:0,completed:false}));
 check('actual V3 evidence excludes repeated preview events',()=>assert.equal(v3ScopedQuestionEvidence({...ss,formalAttemptLog:[...events,...events]},task,day).correct,0));
 check('actual receipt verifier excludes preview slots',()=>assert.equal(verifiedQuizSlots(testItems,answerRows).length,0));
 check('actual legacy reconciliation leaves progress unchanged',()=>{const r=reconcileDailySession(ss,{day,taskId:task.id,subject:'chemistry',year:9,mode:'standard',questions:testItems,answers:answerRows});assert.equal(r.changed,false);assert.equal(r.progress,0)});
 check('actual V3 blocked assignment cannot count forged formal events',()=>assert.equal(v3ScopedQuestionEvidence({...ss,formalAttemptLog:events.map(e=>({...e,formal:true,correct:true}))},{...task,supplyBlocked:true},day).correct,0));
 check('actual recovery selector does not invoke signed V3 pin',()=>assert.equal(pinnedV3DailyPractice({...args,recovery:true,questions:excludeReviewCandidates(bank.items)}).applicable,false));
 check('ordinary synthetic positive control gives ten, duplicate still ten',()=>{const ids=Array.from({length:10},(_,i)=>'SYNTHETIC-Q-'+i),t={...task,approvedQuestionIds:ids,approvedConceptByQuestion:Object.fromEntries(ids.map((id,i)=>[id,'TEST-C-'+i]))};const es=ids.map(id=>({day,year:9,subject:'chemistry',topicId:t.assignedTopic,dailyTaskId:t.id,questionId:id,correct:true,formal:true}));assert.equal(v3ScopedQuestionEvidence({...state,formalAttemptLog:[...es,...es]},t,day).correct,10)});
 check('no state mutation or persistent writes',()=>{assert.equal(task.progress,0);assert.equal(state.formalAttemptLog.length,0)});
} finally {fs.rmSync(temp,{recursive:true,force:true})}
const summary={total:rows.length,passed:rows.filter(x=>x.pass).length,failed:rows.filter(x=>!x.pass).length,release:'HOLD',scope:'in-memory instrumented production B block plus actual Daily pure functions; no live route or device'};
fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/chemistry-repair15-integration.json',JSON.stringify({summary,rows},null,2));
console.log('CHEMISTRY_REPAIR15_INTEGRATION '+JSON.stringify(summary));for(const r of rows.filter(x=>!x.pass))console.log(JSON.stringify(r));if(summary.failed)process.exitCode=1;
