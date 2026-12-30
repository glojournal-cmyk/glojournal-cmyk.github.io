import {mixedDailyTask} from '../assets/daily-subject-scope-20261230.js';
import {usesLanguageVocabulary} from '../assets/daily-eligibility-20261230.js';
import {publishProgress} from '../assets/recovery-core.js';
const compileWithProgress=(...args)=>new Function('publishProgress','usesLanguageVocabulary','mixedDailyTask',...args).bind(null,publishProgress,usesLanguageVocabulary,mixedDailyTask);
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {datedAssignmentEvidence} from '../assets/daily-dated-assignment-evidence-20261103.js';
import {canAssignVerifiedYear8Mastery,canAssignVerifiedYear8Standard,verifiedYear8MasteryConcepts,verifiedYear8ScienceStandardConcepts,verifiedYear8OtherShortConcepts} from '../assets/year8-mastery-source-capacity-20261103.js';
import {buildYear8DailyV2} from '../assets/year8-daily-v2-20261018.js';
import {selectDailyVocabulary} from '../assets/daily-vocab-20261003.js';
import {selectProgressionQuestions} from '../assets/daily-curriculum-20261004.js';
import {fillDailyLockedQuestions} from '../assets/daily-locked-question-fallback-20261021.js';

const today='2026-11-03';
const catalog=JSON.parse(fs.readFileSync('content/catalog.json','utf8')).topics;
const getCatalog=(subject,year)=>catalog.filter(t=>t.subject===subject&&Number(t.year)===year);
const source=id=>JSON.parse(fs.readFileSync('content/topics/'+id+'.json','utf8')).questions
  .filter(q=>q?.id&&q.status!=='disabled'&&q.status!=='preview'&&q.formal!==false&&!q._repair);
const route=(subject,topic,mode,task)=>'/study/'+subject+'/practise?daily=1&locked=1&year=8&mode='+mode+'&task='+task+'&topic='+topic;
const attempt=(task,subject,topic,mode,n)=>({day:today,dailyTaskId:task,subject,
  topicId:topic,mode,year:8,questionId:topic+'-test-'+n,correct:n!==2,
  formal:true,repair:false,recoveryFor:null});
const task=(id,subject,topic,mode,target,progress)=>({id,planDate:today,assignedSubject:subject,
  assignedTopic:topic,assignedYear:8,assignedLabel:topic,
  target,progress,done:progress>=target,href:route(subject,topic,mode,id)});

test('dated topic pin needs at least three consistently marked IDs, never free or Recovery',()=>{
 const entries=[1,2,3].map(n=>attempt('latin-standard','latin','la-y8-stage-3-vocabulary','standard',n));
 const state={formalAttemptLog:entries};
 const v=datedAssignmentEvidence(state,today,'latin-standard',getCatalog);
 assert.equal(v.topicId,'la-y8-stage-3-vocabulary');
 assert.equal(v.questionCount,3);
 assert.equal(datedAssignmentEvidence({formalAttemptLog:entries.slice(0,2)},today,'latin-standard',getCatalog),null);
 assert.equal(datedAssignmentEvidence({formalAttemptLog:[...entries,{...entries[0],questionId:'other',topicId:'la-y8-stage-1-vocabulary'}]},today,'latin-standard',getCatalog),null);
 assert.equal(datedAssignmentEvidence({formalAttemptLog:entries.map(e=>({...e,recoveryFor:'2026-11-01'}))},today,'latin-standard',getCatalog),null);
 assert.equal(datedAssignmentEvidence(state,'2026-11-04','latin-standard',getCatalog),null);
});

test('november in-flight plan reconstructs only evidenced topic and preserves valid scores',()=>{
 const old=[
  task('latin-standard','latin','la-y8-prepositions','standard',10,10),
  task('due-review','latin','la-y8-stage-1-vocabulary','due',10,10),
  task('y8-mastery-b','latin','la-y8-nouns-and-dictionary-entries','mastery',20,20),
  task('y8-mastery-a','chemistry','chem-y8-working-scientifically','mastery',20,0),
  task('y8-standard-a','physics','phys-y8-energy-stores-transfers','standard',10,5)
 ];
 const formalAttemptLog=[
  ...[1,2,3].map(n=>attempt('latin-standard','latin','la-y8-stage-3-vocabulary','standard',n)),
  ...[1,2,3].map(n=>attempt('due-review','chemistry','chem-y8-conservation-equations','weak',n)),
  ...[1,2,3].map(n=>attempt('y8-mastery-b','latin','la-y8-stage-1-vocabulary','mastery',n))
 ];
 const state={today,daily:old,dailyLog:{},formalAttemptLog,topicStats:{},skillStats:{},reviews:{},year:8};
 const result=buildYear8DailyV2(state,getCatalog,{});
 const by=id=>result.find(x=>x.id===id);
 assert.equal(by('latin-standard').assignedTopic,'la-y8-stage-3-vocabulary');
 assert.equal(by('due-review').assignedSubject,'chemistry');
 assert.equal(by('due-review').assignedTopic,'chem-y8-conservation-equations');
 assert.equal(new URL(by('due-review').href,'https://example.test').searchParams.get('mode'),'weak');
 assert.equal(by('y8-mastery-b').assignedTopic,'la-y8-stage-1-vocabulary');
 assert.equal(by('y8-mastery-b').progress,20);
 assert.equal(by('y8-standard-a').progress,5);
 assert.equal(by('y8-standard-a').target,10);
 assert.equal(by('y8-mastery-a').target,20);
 assert.ok(canAssignVerifiedYear8Mastery(by('y8-mastery-a').assignedTopic));
 assert.equal(by('y8-mastery-a').assignedTopic,'chem-y8-working-scientifically',
  'new 27-concept Chemistry Mastery must stay on the student original unopened topic');
 assert.equal(result.filter(x=>x.id==='y8-mastery-a').length,1);
 assert.equal(result.length,10);
 assert.equal(state.daily[3].assignedTopic,'chem-y8-working-scientifically','planner must not mutate original state');
});

test('strict Mastery allowlist is checked against actual source concepts',()=>{
 // 2026-12-07 (Academic QA by Grok Bot): topics filled to 25 are registered with
 // manually verified concept-FAMILY counts (variants/reverse duplicates/composites
 // collapsed), which can be lower than the raw conceptId count but never higher.
 const familyVerified=JSON.parse(fs.readFileSync(new URL('./fixtures/y8-mastery-fill-cases-20261207.json',import.meta.url),'utf8')).verifiedConcepts;
 for(const [id,expected] of Object.entries(verifiedYear8MasteryConcepts)){
  const items=source(id),concepts=new Set(items.map(q=>q.conceptId||q.id));
  if(Object.hasOwn(familyVerified,id)){
   assert.deepEqual(expected,{concepts:familyVerified[id],independent:familyVerified[id]},id);
   assert.ok(expected.concepts<=concepts.size,'verified families cannot exceed source conceptIds: '+id);
   assert.equal(canAssignVerifiedYear8Mastery(id),expected.concepts>=25,id);
   continue;
  }
  const production=new Set(items.filter(q=>['typed_exact','typed_short','typed_equivalent','spelling_restore',
   'controlled_translation','mark_points','extended_response','practical_design','calculation','unordered_set'].includes(q.format))
   .map(q=>q.conceptId||q.id));
  assert.equal(concepts.size,expected.concepts,id);
  assert.equal(production.size,expected.independent,id);
  assert.ok(canAssignVerifiedYear8Mastery(id),id);
 }
 // Energy stores left this list on 2026-12-07 after the verified fill to 25 families.
 for(const id of ['chem-y8-acids-indicators-ph']){
  const concepts=new Set(source(id).map(q=>q.conceptId||q.id));
  assert.equal(concepts.size,9,id);
  assert.equal(canAssignVerifiedYear8Mastery(id),false,id);
 }
});

test('three Year 9 words is a daily cap, not three more on every resume',()=>{
 const y8=Array.from({length:33},(_,i)=>({id:'la-y8-src-s1-'+i+'-l2e',
  conceptId:'la-y8-concept-vocab-test-'+i,topicId:'la-y8-stage-1-vocabulary',
  status:'enabled',formal:true,format:'typed_exact',
  stimulus:{text:'latinword'+i,direction:'Latin → English'},answer:{accepted:['meaning'+i]}}));
 const y9=Array.from({length:12},(_,i)=>({id:'daily-latin-y9-test-'+i+'-to-english',
  conceptId:'la-y9-concept-vocab-test-'+i,topicId:'la-y9-booklet-chapter-3',year:9,
  status:'enabled',formal:true,format:'typed_exact',
  stimulus:{text:'newlatinword'+i,direction:'Latin → English'},answer:{accepted:['newmeaning'+i]}}));
 const first=selectDailyVocabulary({subject:'latin',items:y8,year9Items:y9,
  legacyVocabulary:[],day:today,size:30});
 const firstY9=first.filter(q=>q._dailyYear9);
 assert.equal(firstY9.length,3);
 const ledger={[today]:{latin:{items:Object.fromEntries(firstY9.map(q=>[q.id,false]))}}};
 const resumed=selectDailyVocabulary({subject:'latin',items:y8,year9Items:y9,
  ledger,legacyVocabulary:[],day:today,size:5});
 assert.equal(resumed.filter(q=>q._dailyYear9).length,0);
 assert.ok(resumed.length>0);
 assert.ok(resumed.every(q=>!firstY9.some(a=>a.id===q.id)));
});

test('practice window only enlarges unfinished non-Mastery, non-Recovery sessions',()=>{
 for(const path of ['assets/study._subject.practise-D_PWgUd7.js',
                    'assets/study._subject.practise-y8fix-20260920.js']){
  const source=fs.readFileSync(path,'utf8');
  assert.match(source,/!dailyParams\.has\('recover'\)/);
  assert.match(source,/\['standard','quick','weak','due','y8vocab'\]\.includes\(E\)/);
  assert.ok(source.includes('W=Math.max(W,5)'),path);
  assert.ok(source.includes(path.includes('y8fix')?'vocabSessionSeed,W,languageVocab?assignment:null)':'vocabSessionSeed,W)'),path+' vocabulary selector must receive window');
  assert.ok(source.includes('Number(requestedSize)'),path+' vocabulary source window');
  assert.ok(source.includes('sessionItems.length<actualRequired'),path+' correct-credit shortage gate');
 }
 const quiz=fs.readFileSync('assets/quiz-session-y8fix-20260920.js','utf8');
 assert.ok(quiz.includes('dailyLastButtonLabel(journeyTaskId||c)'));
 assert.ok(quiz.includes("'Save & continue Daily'"));
 const root=fs.readFileSync('assets/index-BLVOhKhN.js','utf8');
 assert.ok(root.includes('legacyExtraTasks:archive.slice(-12)'));
 assert.ok(root.includes('legacy.every(t=>Number(t.progress||0)===0&&t.done!==true)'));
});

test('Home hydration does not recreate fourteen Daily tasks or remove verified extra work',()=>{
 const code=fs.readFileSync('assets/index-BLVOhKhN.js','utf8');
 const first=code.indexOf('function compactDailyTasks('),last=code.indexOf('function sealDailyLog(',first);
 assert.ok(first>=0&&last>first);
 // Simulate the historical monotonic merge so older zero-credit shells are
 // visible to the writer; current date must still preserve just ten slots.
 const merge=(old,row)=>({...old,...row,tasks:[
   ...(old?.tasks||[]),...row.tasks.filter(t=>!(old?.tasks||[]).some(x=>x.id===t.id))]});
 const write=compileWithProgress('mergeDailyRecordRow','todayKey','store',
   code.slice(first,last)+';return writeDailyLog;')(merge,()=>today,{subscribe:()=>{}});
 const canonical=['latin-vocab','french-vocab','latin-standard','y8-standard-a',
   'y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light']
   .map(id=>({id,target:10,progress:id==='latin-standard'?10:0,planDate:today}));
 const obsolete=['study-session','year8-long-review','tend-garden','play-game']
   .map(id=>({id,target:1,progress:0,planDate:today}));
 const clean=write({},today,[...canonical,...obsolete]);
 assert.equal(clean[today].total,10);
 assert.deepEqual(write(clean,today,[...canonical,...obsolete]),clean,'idle Home navigation must not mutate history');
 const archived=write({[today]:{date:today,tasks:[...canonical,...obsolete]}},
   today,canonical);
 assert.equal(archived[today].total,10);
 assert.equal(archived[today].legacyExtraTasks?.length,4);
 const realExtra=obsolete.map((t,i)=>i===0?{...t,progress:1,done:true}:t);
 const preserved=write({},today,[...canonical,...realExtra]);
 assert.equal(preserved[today].total,14,'a genuinely earned old task cannot be silently removed');
});

test('historical Nov 3 cleanup works safely after midnight without altering XP or other days',()=>{
 const code=fs.readFileSync('assets/index-BLVOhKhN.js','utf8');
 const start=code.indexOf('function compactDailyTasks('),end=code.indexOf('function sealDailyLog(',start);
 const fn=compileWithProgress('mergeDailyRecordRow','todayKey','store',
   code.slice(start,end)+';return archiveNov3ZeroCreditLegacyHistory;')((a,b)=>b,()=> '2026-11-04',{subscribe:()=>{}});
 const canonical=['latin-vocab','french-vocab','latin-standard','y8-standard-a','y8-standard-b',
   'y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light']
   .map(id=>({id,target:10,progress:id==='latin-standard'?10:0,done:id==='latin-standard'}));
 const unearned=['study-session','year8-long-review','tend-garden','play-game']
   .map(id=>({id,target:1,progress:0,done:false}));
 const before={'2026-11-03':{date:'2026-11-03',tasks:[...canonical,...unearned],total:14,done:1},
   '2026-11-02':{date:'2026-11-02',total:10,done:8},
   '2026-11-04':{date:'2026-11-04',total:10,done:0}};
 const after=fn(before);
 assert.equal(after['2026-11-03'].total,10);
 assert.equal(after['2026-11-03'].done,1);
 assert.equal(after['2026-11-03'].legacyExtraTasks.length,4);
 assert.deepEqual(after['2026-11-02'],before['2026-11-02']);
 assert.deepEqual(after['2026-11-04'],before['2026-11-04']);
 assert.deepEqual(fn(after),after,'archiving historical placeholders must be idempotent');
 const earned={'2026-11-03':{...before['2026-11-03'],
   tasks:[...canonical,...unearned.map((t,i)=>i===0?{...t,progress:1,done:true}:t)]}};
 assert.equal(fn(earned),earned,'do not remove a genuinely completed legacy task');
});

test('legacy exhausted-bank 6/6 is restored to the true 6/20 unfinished Mastery',()=>{
 const capped={...task('y8-mastery-a','latin','la-y8-nouns-and-dictionary-entries',
  'mastery',6,6),cappedBecauseQuestionBankExhausted:true,done:true};
 const state={today,daily:[capped],dailyLog:{},formalAttemptLog:[],
  topicStats:{},skillStats:{},reviews:{},xp:341,pet:{masteryPoints:144}};
 const input=JSON.stringify(state);
 const plan=buildYear8DailyV2(state,getCatalog,{});
 const found=plan.find(t=>t.id==='y8-mastery-a');
 assert.equal(found.assignedTopic,capped.assignedTopic);
 assert.equal(found.target,20,'never promote bank exhaustion into a lower pass gate');
 assert.equal(found.progress,6,'do not erase legitimate correct credits');
 assert.equal(found.done,false,'6/20 is never 6/6 completion');
 assert.equal(found.cappedBecauseQuestionBankExhausted,true,'retain audit marker');
 assert.equal(JSON.stringify(state),input,'no XP, MP, Pet or raw learner data mutation');
});

test('dated Daily Record merge cannot resurrect a capped 6/6 from a legitimate 6/20',async()=>{
 const {mergeDailyRecordRow}=await import('../assets/daily-record-integrity-20261018.js');
 const original={id:'y8-mastery-a',assignedSubject:'latin',assignedTopic:'la-y8-nouns-and-dictionary-entries',
  assignedYear:8,href:'/study/latin/practise?daily=1&locked=1&year=8&mode=mastery&task=y8-mastery-a&topic=la-y8-nouns-and-dictionary-entries',
  target:6,progress:6,done:true,cappedBecauseQuestionBankExhausted:true};
 const verified={...original,target:20,progress:6,done:false,
  cappedBecauseQuestionBankExhausted:false};
 const current=mergeDailyRecordRow({date:today,tasks:[original]},
  {date:today,tasks:[verified]},today);
 assert.equal(current.tasks.length,1);
 assert.equal(current.tasks[0].target,20);
 assert.equal(current.tasks[0].progress,6);
 assert.equal(current.tasks[0].done,false);
 assert.equal(current.complete,false);
 assert.equal(current.tasks[0].cappedBecauseQuestionBankExhausted,true);
 const reversed=mergeDailyRecordRow({date:today,tasks:[verified]},
  {date:today,tasks:[original]},today);
 assert.equal(reversed.tasks[0].target,20,'merge order must not shorten original target');
 assert.equal(reversed.tasks[0].progress,6);
 assert.equal(reversed.tasks[0].done,false);
 const wrongYear=mergeDailyRecordRow({date:today,tasks:[original]},
  {date:today,tasks:[{...verified,assignedYear:9}]},today);
 assert.equal(wrongYear.tasks[0].target,6,'cannot transfer old cap to a different year');
 const unrelated={...verified,assignedTopic:'la-y8-core-verbs'};
 const alien=mergeDailyRecordRow({date:today,tasks:[original]},
  {date:today,tasks:[unrelated]},today);
 assert.equal(alien.tasks[0].assignedTopic,original.assignedTopic,
  'topic drift cannot inherit or overwrite another assignment');
 assert.equal(alien.tasks[0].target,6,
  'never reassign old capped credit to another topic');
 const historical=mergeDailyRecordRow({date:'2026-10-23',tasks:[original]},
  {date:'2026-10-23',tasks:[verified]},'2026-10-23');
 assert.equal(historical.tasks[0].target,6,'prior-day completed historic cap unchanged');
});

test('real Year 8 Physics energy Standard now has enough genuinely fresh concepts to refill 5/10',()=>{
 const items=source('phys-y8-energy-stores-transfers');
 const groups=new Map();
 for(const q of items){
   assert.equal(q.status,'enabled');
   assert.equal(q.topicId,'phys-y8-energy-stores-transfers');
   const id=q.conceptId||q.id;
   groups.set(id,[...(groups.get(id)||[]),q]);
 }
 // 2026-12-07: plus one new conceptId per verified fill item (Academic QA by Grok Bot).
 const fill20261207=JSON.parse(fs.readFileSync(new URL('./fixtures/y8-mastery-fill-cases-20261207.json',import.meta.url),'utf8')).cases.filter(c=>c.topicId==='phys-y8-energy-stores-transfers').length;
 assert.equal(groups.size,19+fill20261207,'35 question variants were only 9 concepts; ten new independent concepts added (+2026-12-07 fill)');
 const additions=items.filter(q=>/-20261103$/.test(q.id));
 // Fixed IDs are stable and source-marked; do not rely on suffixes.
 const newItems=items.filter(q=>['kinetic-faster','raising-backpack','hot-water-cold-spoon',
  'sunlight-vacuum','lamp-electrical-pathway','thermal-insulation','brake-friction',
  'efficiency-40-percent','sankey-width','joule-unit']
  .some(slug=>q.id==='phys-y8-energy-stores-transfers-'+slug));
 assert.equal(newItems.length,10);
 assert.equal(new Set(newItems.map(q=>q.conceptId)).size,10);
 for(const q of newItems){
  assert.ok(q.feedback?.short&&q.feedback?.steps?.length,'usable explanatory marking');
  if(q.format==='mc_single'){
   assert.equal(q.options?.length,4);
   assert.equal(new Set(q.options).size,4);
   assert.equal(q.answer?.mode,'choice');
   assert.equal(q.options.filter(t=>q.answer.accepted.includes(t)).length,1,'one correct choice');
  }else{
   assert.equal(q.format,'typed_short');
   assert.equal(q.answer.mode,'equivalent');
   assert.ok(q.answer.accepted.includes('J'));
  }
 }
 assert.ok(groups.size-5>=10,'even five already-credited concepts leave >=10 distinct concepts');
 // 2026-12-07: filled to 25 verified concept families, so Mastery is now allowed.
 assert.equal(canAssignVerifiedYear8Mastery('phys-y8-energy-stores-transfers'),true,
  'energy stores reached 25 verified families on 2026-12-07');
 const record=catalog.find(t=>t.topicId==='phys-y8-energy-stores-transfers');
 assert.equal(record.enabled,items.length);
});

test('all 21 Year 8 Chemistry and Physics catalog capacities are source checked',()=>{
 const science=catalog.filter(t=>t.year===8&&['chemistry','physics'].includes(t.subject)&&t.status==='enabled');
 assert.equal(science.length,21);
 assert.equal(Object.keys(verifiedYear8ScienceStandardConcepts).length,21);
 for(const t of science){
  const qs=source(t.topicId);
  const conceptCount=new Set(qs.map(q=>q.conceptId||q.id)).size;
  // 2026-12-07 fill: verified concept-family counts (<= raw conceptIds), Academic QA by Grok Bot.
  const familyVerified=JSON.parse(fs.readFileSync(new URL('./fixtures/y8-mastery-fill-cases-20261207.json',import.meta.url),'utf8')).verifiedConcepts;
  if(Object.hasOwn(familyVerified,t.topicId)){
   assert.equal(verifiedYear8ScienceStandardConcepts[t.topicId],familyVerified[t.topicId],t.topicId);
   assert.ok(familyVerified[t.topicId]<=conceptCount,t.topicId);
   assert.equal(canAssignVerifiedYear8Standard(t.topicId),familyVerified[t.topicId]>=10);
   continue;
  }
  assert.equal(conceptCount,verifiedYear8ScienceStandardConcepts[t.topicId],t.topicId);
  assert.equal(canAssignVerifiedYear8Standard(t.topicId),conceptCount>=10);
  if(t.topicId==='phys-y8-energy-stores-transfers')assert.equal(conceptCount,19,t.topicId);
  else if(t.topicId==='chem-y8-working-scientifically')assert.equal(conceptCount,27,t.topicId);
  else assert.equal(conceptCount,9,t.topicId);
 }
});

test('fresh Daily never overbooks 19-concept Physics or assigns nine-concept Science Standard',()=>{
 for(const date of ['2026-11-04','2026-11-05','2026-11-06','2026-11-07','2026-11-08']){
  const state={today:date,daily:[],dailyLog:{},year:8,formalAttemptLog:[],
    reviews:{},topicStats:{},skillStats:{}};
  const before=JSON.stringify(state);
  const rows=buildYear8DailyV2(state,getCatalog,{});
  assert.equal(rows.length,10,date);
  const standards=rows.filter(t=>t.id==='y8-standard-a'||t.id==='y8-standard-b');
  assert.equal(standards.length,2,date);
  assert.equal(new Set(standards.map(t=>t.assignedTopic)).size,2,
   'two 10-question Standard slots must reserve different topic pools on '+date);
  assert.ok(standards.every(t=>t.assignedTopic&&
   canAssignVerifiedYear8Standard(t.assignedTopic)),date);
  assert.ok(rows.filter(t=>['due-review','weakness-review'].includes(t.id))
   .every(t=>canAssignVerifiedYear8Standard(t.assignedTopic)),date);
  assert.equal(JSON.stringify(state),before,'planner cannot edit XP, MP or any state');
 }
});

test('unopened impossible Science Standard is safely reassigned; started one stays pinned',()=>{
 const old=task('y8-standard-a','chemistry','chem-y8-acids-indicators-ph','standard',10,0);
 const base={today,daily:[old],dailyLog:{},year:8,formalAttemptLog:[],reviews:{},topicStats:{}};
 const fresh=buildYear8DailyV2(base,getCatalog,{});
 assert.notEqual(fresh.find(x=>x.id===old.id).assignedTopic,old.assignedTopic);
 assert.ok(canAssignVerifiedYear8Standard(fresh.find(x=>x.id===old.id).assignedTopic));
 const started=buildYear8DailyV2({...base,daily:[{...old,progress:3}]},getCatalog,{});
 const matched=started.find(t=>t.id===old.id);
 assert.equal(matched.assignedTopic,old.assignedTopic,'preserve historic partial credits');
 assert.equal(matched.progress,3);
 assert.equal(matched.target,10,'never reduce threshold to saved answers');
});

test('all current eligible Year 8 topic packs have accurate Standard concept-capacity routing',()=>{
 const subjects=['latin','french','biology','chemistry','physics'];
 const qualified=catalog.filter(t=>t.year===8&&subjects.includes(t.subject)&&
  t.status==='enabled'&&Number(t.enabled)>=15&&
  (!t.formats||Object.entries(t.formats).some(([k,v])=>[
   'typed_exact','typed_short','typed_equivalent','spelling_restore','controlled_translation',
   'mark_points','extended_response','practical_design','calculation','unordered_set']
   .includes(k)&&Number(v)>0)));
 // 29 Nov source audit: 116 enabled candidate packs, five MC-only Latin packs excluded.
 const candidates=catalog.filter(t=>t.year===8&&subjects.includes(t.subject)&&t.status==='enabled'&&Number(t.enabled)>=15);
 assert.deepEqual(Object.fromEntries(subjects.map(subject=>[subject,candidates.filter(t=>t.subject===subject).length])),{latin:32,french:30,biology:33,chemistry:8,physics:13});
 const excluded=candidates.filter(t=>!qualified.includes(t)).map(t=>t.topicId).sort();
 assert.deepEqual(excluded,['la-y8-choose-the-set-text-translation','la-y8-present-person-and-number','la-y8-restore-the-set-text','la-y8-set-text-grammar','la-y8-tense-recognition-from-models']);
 assert.ok(qualified.length>=110,'audited curriculum must not silently shrink below its November baseline');
 assert.equal(qualified.length,111);
 const expectedLatinConcepts={"la-y8-adjective-agreement":6,"la-y8-core-verbs":33,"la-y8-find-the-finite-verb":16,"la-y8-ille-plural":15,"la-y8-ille-singular":15,"la-y8-miscellaneous-words":7,"la-y8-nouns-and-dictionary-entries":35,"la-y8-nouns-with-genitives":35,"la-y8-perfect-cues":29,"la-y8-personal-pronouns":20,"la-y8-photo-prepositions":13,"la-y8-preposition-dictionary-entries":13,"la-y8-prepositions":26,"la-y8-set-text-translation":35,"la-y8-set-text-verb-meaning":11,"la-y8-stage-1-vocabulary":12,"la-y8-stage-2-vocabulary":12,"la-y8-stage-3-vocabulary":22,"la-y8-stage-4-vocabulary":15,"la-y8-stage-5-vocabulary":20,"la-y8-stage-6-vocabulary":19,"la-y8-stage-7-vocabulary":18,"la-y8-stage-8-vocabulary":17,"la-y8-stage-9-vocabulary":19,"la-y8-stage-10-vocabulary":19,"la-y8-stage-11-vocabulary":19,"la-y8-stage-12-vocabulary":20};
 assert.deepEqual(qualified.filter(t=>t.subject==='latin').map(t=>t.topicId).sort(),Object.keys(expectedLatinConcepts).sort());
 for(const [id,expected] of Object.entries(expectedLatinConcepts)){
  const qs=source(id).filter(q=>q.status==='enabled'&&q.preview!==true);
  assert.equal(new Set(qs.map(q=>q.conceptId||q.id)).size,expected,'source-backed Latin capacity: '+id);
 }
 assert.equal(Object.keys(verifiedYear8OtherShortConcepts).length,9);
 let ineligible=0;
 for(const t of qualified){
  const qs=source(t.topicId).filter(q=>q.status==='enabled'&&q.preview!==true);
  const n=new Set(qs.map(q=>q.conceptId||q.id)).size;
  const canAssign=canAssignVerifiedYear8Standard(t.topicId);
  const fam=JSON.parse(fs.readFileSync(new URL('./fixtures/y8-mastery-fill-cases-20261207.json',import.meta.url),'utf8')).verifiedConcepts[t.topicId];
  assert.equal(canAssign,(fam??n)>=10,'source audit concept-count error: '+t.topicId);
  if(!canAssign)ineligible++;
 }
 // 2026-12-07 fill: topics that were below ten concepts before the fill and are now >=10 leave this list.
 const fx1207=JSON.parse(fs.readFileSync(new URL('./fixtures/y8-mastery-fill-cases-20261207.json',import.meta.url),'utf8'));
 const lifted=Object.entries(fx1207.verifiedConcepts).filter(([id,v])=>{
  if(v<10||!qualified.some(t=>t.topicId===id))return false;
  const added=new Set(fx1207.cases.filter(c=>c.topicId===id).map(c=>c.id));
  return new Set(source(id).filter(q=>q.status==='enabled'&&q.preview!==true&&!added.has(q.id)).map(q=>q.conceptId||q.id)).size<10;
 }).length;
 assert.equal(ineligible,28-lifted,'nineteen science and nine Latin/Biology topics require bank repair (minus 2026-12-07 fills)');
});

test('real dated planner preserves started Biology/Latin credit but rotates unopened 8-concept Standard',()=>{
 for(const [subject,topic] of [
  ['biology','bio-y8-dna-structure'],['latin','la-y8-adjective-agreement']
 ]){
  const id=subject==='latin'?'latin-standard':'y8-standard-b', mode='standard';
  const original=task(id,subject,topic,mode,10,0);
  const base={today,daily:[original],dailyLog:{},year:8,formalAttemptLog:[],
    reviews:{},topicStats:{},skillStats:{}};
  const fresh=buildYear8DailyV2(base,getCatalog,{}).find(t=>t.id===id);
  assert.notEqual(fresh.assignedTopic,topic,'unstarted short topic must be replaced');
  assert.ok(canAssignVerifiedYear8Standard(fresh.assignedTopic));
  const ongoing=buildYear8DailyV2({...base,daily:[{...original,progress:4}]},getCatalog,{})
   .find(t=>t.id===id);
  assert.equal(ongoing.assignedTopic,topic,'existing marked work cannot be silently moved');
  assert.equal(ongoing.progress,4);
  assert.equal(ongoing.target,10);
 }
});

test('new Chemistry working scientifically Mastery has 27 real concepts and production marking',()=>{
 const all=source('chem-y8-working-scientifically');
 const bank=all.filter(q=>q.status==='enabled'&&q.preview!==true);
 const concepts=new Set(bank.map(q=>q.conceptId||q.id));
 const production=new Set(bank.filter(q=>['typed_short','typed_exact','mark_points','calculation','extended_response']
  .includes(q.format)).map(q=>q.conceptId||q.id));
 // +2026-12-07 fill items (one new conceptId each), Academic QA by Grok Bot.
 const fillIds=new Set(JSON.parse(fs.readFileSync(new URL('./fixtures/y8-mastery-fill-cases-20261207.json',import.meta.url),'utf8')).cases.filter(c=>c.topicId==='chem-y8-working-scientifically').map(c=>c.id));
 const fillRows=bank.filter(q=>fillIds.has(q.id));
 assert.equal(fillRows.length,fillIds.size);
 assert.equal(concepts.size,27+fillRows.length);
 assert.equal(production.size,11+fillRows.filter(q=>['typed_short','typed_exact','mark_points','calculation','extended_response'].includes(q.format)).length);
 assert.ok(canAssignVerifiedYear8Mastery('chem-y8-working-scientifically'));
 const fresh=bank.filter(q=>['testable-hypothesis','measuring-cylinder','read-meniscus',
  'tare-balance','table-units','calculate-mean','anomalous-reading','continuous-line-graph',
  'increase-trials','prevent-contamination','balance-resolution','representative-sampling',
  'regular-timings','calibrate-thermometer','correlation-causation',
  'observation-inference','range-of-data','qualitative-data'].some(slug=>
   q.id==='chem-y8-working-scientifically-'+slug));
 assert.equal(fresh.length,18);
 assert.equal(new Set(fresh.map(q=>q.conceptId)).size,18);
 for(const q of fresh){
  assert.ok(q.feedback?.short&&q.feedback?.steps?.length);
  if(q.format==='mc_single')assert.equal(
   q.options.filter(v=>q.answer.accepted.includes(v)).length,1,'one correct option: '+q.id);
  else assert.ok(q.answer.accepted.length>=2,'typed marking synonyms: '+q.id);
 }
 const metadata=catalog.find(t=>t.topicId==='chem-y8-working-scientifically');
 assert.equal(metadata.enabled,all.length);
});

test('real locked Chemistry Mastery can build 20 different concepts including 3+ production prompts',()=>{
 const bank=source('chem-y8-working-scientifically').filter(q=>q.status==='enabled'&&q.preview!==true);
 const initial=selectProgressionQuestions(bank,'mastery',20);
 const selected=fillDailyLockedQuestions(initial,bank,{
  locked:true,mode:'mastery',size:20,topicId:'chem-y8-working-scientifically',
  subject:'chemistry',requireDistinctConcepts:true
 },(xs,subject,n)=>xs.slice(0,n),selectProgressionQuestions);
 const production=new Set(['typed_exact','typed_short','typed_equivalent','mark_points',
  'extended_response','practical_design','calculation','unordered_set']);
 assert.equal(selected.length,20,'a short 9-concept session must never masquerade as 20 Mastery');
 assert.equal(new Set(selected.map(q=>q.conceptId||q.id)).size,20);
 assert.ok(selected.filter(q=>production.has(q.format)).length>=3,
  'Mastery needs independent written/application responses, not MC only');
 assert.ok(selected.every(q=>q.topicId==='chem-y8-working-scientifically'));
});

test('real locked Physics 5/10 continuation can load five new distinct concepts without recycling credit',()=>{
 const bank=source('phys-y8-energy-stores-transfers').filter(q=>q.status==='enabled'&&q.preview!==true);
 const correct=['dissipation-mc','synthesis-match','pathways-mc','store-list-mc',
  'conservation-mc'].map(id=>'phys-y8-energy-stores-transfers-'+id);
 const first=selectProgressionQuestions(bank,'standard',5);
 const picked=fillDailyLockedQuestions(first,bank,{
  locked:true,mode:'standard',size:5,topicId:'phys-y8-energy-stores-transfers',
  subject:'physics',requireDistinctConcepts:true,correctIds:correct
 },(xs,subject,n)=>xs.slice(0,n),selectProgressionQuestions);
 assert.equal(picked.length,5);
 assert.equal(new Set(picked.map(q=>q.conceptId||q.id)).size,5);
 assert.ok(picked.every(q=>!correct.includes(q.id)));
});

test('11 Nov 4 and later 10-task History resists asynchronous legacy shell reinsertion',()=>{
 const code=fs.readFileSync('assets/index-BLVOhKhN.js','utf8');
 const first=code.indexOf('function compactDailyTasks('),last=code.indexOf('function sealDailyLog(',first);
 const callbacks=[],writes=[];
 const store={subscribe:fn=>{callbacks.push(fn)},setState:patch=>{writes.push(patch)}};
 const api=compileWithProgress('mergeDailyRecordRow','todayKey','store',
  code.slice(first,last)+';return {archiveZeroCreditLegacyDailyV2History,preventLateLegacyDailyV2Rows,writeDailyLog};')(
    (old,row)=>({...old,...row,tasks:[...(old?.tasks||[]),...row.tasks.filter(t=>
     !(old?.tasks||[]).some(x=>x.id===t.id))]}),()=> '2026-11-04',store);
 // The observer is intentionally installed AFTER sealDailyLog, outside
 // the pure writer snippet compiled by older Daily/Recovery regression QA.
 const subscriberStart=code.indexOf('let repairingLateLegacyDaily=false;');
 const subscriberEnd=code.indexOf('// Repair historical Vocab omissions',subscriberStart);
 assert.ok(subscriberStart>last&&subscriberEnd>subscriberStart);
 compileWithProgress('store','preventLateLegacyDailyV2Rows',
  code.slice(subscriberStart,subscriberEnd))(store,api.preventLateLegacyDailyV2Rows);
 assert.equal(callbacks.length,1);
 const date='2026-11-04';
 const real=['latin-vocab','french-vocab','latin-standard','y8-standard-a',
  'y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review',
  'year9-light'].map(id=>({id,title:id,target:10,progress:0,done:false}));
 const legacy=['study-session','year8-long-review','tend-garden','play-game']
  .map(id=>({id,title:id,target:1,progress:0,done:false}));
 const baseline={[date]:{date,tasks:real,done:0,total:10,complete:false}};
 const delayed={[date]:{date,tasks:[...legacy,...real],done:0,total:14,complete:false}};
 const restored=api.preventLateLegacyDailyV2Rows(delayed,baseline);
 assert.deepEqual(restored,baseline,
  'a greeting-triggered zero-credit V1 write must not alter any valid dated history');
 const latest={dailyLog:delayed};
 store.getState=()=>latest;
 callbacks[0](latest,{dailyLog:baseline});
 assert.equal(writes.length,1,'late iPad subscriber must immediately restore canonical row');
 assert.deepEqual(writes[0].dailyLog,baseline);

 const firstSave=api.writeDailyLog(baseline,date,[...legacy,...real]);
 assert.equal(firstSave[date].total,10);
 assert.deepEqual(firstSave[date].tasks,real);
 const historical=api.archiveZeroCreditLegacyDailyV2History(delayed);
 assert.equal(historical[date].total,10);
 assert.equal(historical[date].legacyExtraTasks.length,4);
 const legitimatelyEarned={...delayed,[date]:{...delayed[date],
  tasks:[{...legacy[0],progress:1,done:true},...legacy.slice(1),...real]}};
 assert.equal(api.archiveZeroCreditLegacyDailyV2History(legitimatelyEarned),legitimatelyEarned,
  'even old shell credit must not disappear without evidence-based reconciliation');
});


// Exercise the actual persisted-state/core hydration function, not a mock
// planner or a UI count that only settles after an asynchronous rebuild.
test('core hydrate preserves dated V2 and V3 task identities without resurrecting retired defaults',()=>{
 const code=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
 const start=code.indexOf('function KT('),end=code.indexOf('function qT(',start);
 assert.ok(start>=0&&end>start);
 const hydrate=compileWithProgress('AT','TT',code.slice(start,end)+';return KT;')(
  ()=>{throw Error('canonical plans must not invoke old defaults')},{});
 const ids=['latin-vocab','french-vocab','latin-standard','y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light'];
 const v2=ids.map((id,i)=>({id,planDate:'2026-12-05',target:10,progress:i===0?10:i===1?3:0,done:i===0,assignedTopic:'topic-'+i}));
 const v3=[...ids.map(id=>id==='latin-standard'?'languages-standard':id),'maths-daily'].map((id,i)=>({
  ...v2[i%10],id,planDate:'2026-12-06',dailyV3:true,
  ...(id==='maths-daily'?{progress:10,done:false,approvedQuestionIds:['pinned-1']}:{}),
  ...(id==='languages-standard'?{languageSplit:{latin:{target:5},french:{target:5}}}:{})
 }));
 const retired=['study-session','year8-long-review','tend-garden','play-game'].map(id=>({id,target:1,progress:0,done:false}));
 for(const plan of [v2,v3]){
  const before=JSON.stringify(plan);
  assert.deepEqual(hydrate(plan),plan);
  assert.deepEqual(hydrate([...retired,...plan]),plan);
  assert.equal(JSON.stringify(plan),before,'hydrate does not mutate saved evidence');
  const earned=[{...retired[0],progress:1,done:true},...plan];
  assert.deepEqual(hydrate(earned),earned,'credited legacy records stay intact');
  const topped=[...plan,{id:'y8-mastery-topup-a',progress:3,target:5}];
  assert.deepEqual(hydrate(topped),topped,'legitimate top-up stays intact');
 }
});

test('same-day hydrate drops V3 cards that were appended onto a started V2 plan',()=>{
 const code=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
 const start=code.indexOf('function KT('),end=code.indexOf('function qT(',start);
 const ids=['latin-vocab','french-vocab','latin-standard','y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light'];
 const v2=ids.map((id,i)=>({id,planDate:'2026-12-06',target:i<2?30:10,progress:i===0?15:0,done:false}));
 const corrupted=[
  ...v2,
  {id:'languages-standard',planDate:'2026-12-06',target:10,progress:0,dailyV3:true},
  {id:'maths-daily',planDate:'2026-12-06',target:10,progress:0,dailyV3:true}
 ];
 const fresh=v2.map(task=>({...task}));
 const hydrate=compileWithProgress('AT','TT',code.slice(start,end)+';return KT;')(()=>fresh.map(task=>({...task})),{});
 const result=hydrate(corrupted.map(task=>({...task})));
 assert.deepEqual(result.map(task=>task.id),ids);
 assert.equal(result.find(task=>task.id==='latin-vocab').progress,15);
});

test('same-day hydrate drops appended V3 cards when the fresh plan is the retired shell',()=>{
 const code=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
 const start=code.indexOf('function KT('),end=code.indexOf('function qT(',start);
 const ids=['latin-vocab','french-vocab','latin-standard','y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light'];
 const v2=ids.map((id,i)=>({id,planDate:'2026-12-06',target:i<2?30:10,progress:i===0?15:0,done:false}));
 const corrupted=[
  ...v2,
  {id:'languages-standard',planDate:'2026-12-06',target:10,progress:0,dailyV3:true},
  {id:'maths-daily',planDate:'2026-12-06',target:10,progress:0,dailyV3:true}
 ];
 const shell=()=>[
  {id:'study-session',target:10,progress:0},
  {id:'french-vocab',target:30,progress:0},
  {id:'latin-vocab',target:30,progress:0},
  {id:'year8-long-review',target:15,progress:0},
  {id:'tend-garden',target:1,progress:0},
  {id:'play-game',target:1,progress:0}
 ];
 const hydrate=compileWithProgress('AT','TT',code.slice(start,end)+';return KT;')(shell,{});
 const result=hydrate(corrupted.map(task=>({...task})));
 assert.deepEqual(result.map(task=>task.id),ids);
 assert.equal(result.find(task=>task.id==='latin-vocab').progress,15);
});
