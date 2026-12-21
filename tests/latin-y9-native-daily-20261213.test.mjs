import {reviewedMark,reviewedBiologyPointMark} from '../assets/reviewed-marking.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
const base='content/topics/la-y9-autumn-gcse-revision-20261213.json';
const bank=JSON.parse(fs.readFileSync(base,'utf8'));
const candidates=bank.questions.filter(q=>q.dailyCandidate);
const read=p=>fs.readFileSync(p,'utf8');
const between=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i,'missing marker '+a);return s.slice(i,j)};
const core=read('assets/index-BLVOhKhN.core.js');
const {AS,MS,jS}=new Function(between(core,'function AS(e){','var NS=')+';return {AS,MS,jS}')();
const quiz=read('assets/quiz-session-y8fix-20260920.js');
const mark=new Function('reviewedMark','reviewedBiologyPointMark','a','d','x',between(quiz,'function A(e){','function V(e){')+';return B;')(reviewedMark,reviewedBiologyPointMark,MS,AS,jS);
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

import {V3_APPROVED,buildDailyV3,distinctApprovedConcepts,chooseApprovedTopic} from '../assets/daily-tasks-v3-20261122.js';
import {pinnedV3DailyPractice} from '../assets/daily-v3-pinned-practice-20261122.js';
const topic=bank.topicId, entry=V3_APPROVED.year9Standard.find(e=>e.topicId===topic);
const day='2026-12-14';
const state={today:day,daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[]};
const manifest={...V3_APPROVED,year9Standard:[entry],year9Due:[entry]};
test('native route includes only 24 selected questions, six separate passage contexts and 18 culture facts',()=>{
 assert.equal(candidates.length,24);assert.equal(bank.enabled,24);assert.equal(new Set(candidates.map(q=>q.sessionFamily)).size,24);
 assert.equal(candidates.filter(q=>q.kind!=='culture').length,6);assert.equal(candidates.filter(q=>q.kind==='culture').length,18);
 assert.ok(candidates.every(q=>q.academicQA==='approved'&&q.dailyEligible&&q.status==='enabled'&&q.taughtVerified===true));
 assert.equal(entry.concepts.length,24);
 assert.deepEqual(entry.concepts.flatMap(g=>g.ids).sort(),candidates.map(q=>q.id).sort());
 assert.ok(!candidates.some(q=>['003','071','086','087'].includes(q.id.slice(-3))));
 const cat=JSON.parse(read('content/catalog.json'));
 assert.equal(cat.topics.find(t=>t.topicId===topic).enabled,24);
 assert.ok(cat.units[bank.unitId].includes(topic));
});
test('actual fresh Standard B planner and pinned quiz load ten unique real Latin IDs; state remains unchanged',()=>{
 const before=JSON.stringify(state);
 const plan=buildDailyV3(state,[],manifest);
 const card=plan.find(t=>t.id==='y8-standard-b');
 assert.equal(card.assignedTopic,topic);assert.equal(card.assignedSubject,'latin');assert.equal(card.assignedYear,9);
 assert.equal(card.approvedQuestionIds.length,10);
 assert.equal(new Set(Object.values(card.approvedConceptByQuestion)).size,10);
 const loaded=pinnedV3DailyPractice({dailyLocked:true,taskId:card.id,assignment:card,subject:'latin',year:9,topicId:topic,day,questions:candidates});
 assert.equal(loaded.issue,null);assert.equal(loaded.items.length,10);
 assert.equal(new Set(loaded.items.map(q=>q.sessionFamily)).size,10);
 for(const q of loaded.items)assert.equal(mark(q,q.answer.accepted[0],'latin',{}).ok,true);
 const missing=pinnedV3DailyPractice({dailyLocked:true,taskId:card.id,assignment:card,subject:'latin',year:9,topicId:topic,day,questions:candidates.filter(q=>q.id!==card.approvedQuestionIds[0])});
 assert.equal(missing.items.length,0);assert.equal(missing.issue,'approved-question-id-missing-from-loaded-bank');
 assert.equal(JSON.stringify(state),before);
 const seen=Object.fromEntries(card.approvedQuestionIds.map(id=>[id,1]));
 const next=buildDailyV3({...state,today:'2026-12-15',seenCorrect:seen},[],manifest).find(t=>t.id==='y8-standard-b');
 assert.equal(next.approvedQuestionIds.length,10);assert.ok(next.approvedQuestionIds.every(id=>!seen[id]));
 assert.equal(distinctApprovedConcepts(entry,{seenCorrect:seen}).length,14);
});
test('saved date plan remains immutable and a historical date does not gain new credit',()=>{
 const legacy=[{id:'y8-standard-b',target:10,progress:5,planDate:day,assignedYear:9,assignedSubject:'french',assignedTopic:'fr-y9-existing'}];
 const saved={...state,daily:legacy,dailyLog:{[day]:{tasks:legacy}}};
 const before=JSON.stringify(saved);const result=buildDailyV3(saved,legacy,manifest);
 assert.equal(JSON.stringify(saved),before);assert.equal(result.find(t=>t.id==='y8-standard-b').assignedTopic,'fr-y9-existing');
});
