import test from 'node:test';
import assert from 'node:assert/strict';
import {V3_TASK_SPEC} from '../assets/daily-tasks-v3-20261122.js';
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
import {RELEASED_SCIENCE_STANDARD_B} from '../assets/science-standard-b-release-20261206.js';
import {planV3PracticeRecovery} from '../assets/daily-v3-practice-recovery-plan-20261206.js';
import {planPinnedV3Recovery} from '../assets/daily-v3-pinned-recovery-plan-20261206.js';

const EXTRA=5;
const rows=[
  ['french-vocab',30,'20 older + 10 Year 9 correct','vocab ledger','approved taught words','original 30 plus 5 extra practice; credit target stays 30'],
  ['latin-vocab',30,'20 older + 10 Year 9 correct','vocab ledger','approved taught words','original 30 plus 5 extra practice; credit target stays 30'],
  ['languages-standard',10,'5 Latin + 5 French correct','pinned plan','approved grammar topics','original 10 plus 5 extra from the same assigned topics'],
  ['y8-standard-a',10,'10 correct','practice plan','approved Year 8 topic on the whitelist','original 10 plus 5 extra; blocked if the topic has fewer than 15 concepts'],
  ['y8-standard-b',10,'10 correct','pinned Year 9 plan','approved Year 9 or released science topic','original 10 plus 5 extra; no Year 8 substitution'],
  ['y8-mastery-a',20,'20 correct, not a Mastery pass','practice plan','approved Year 8 topic','needs 25 concepts; current whitelist maximum is 20, so +5 stays blocked'],
  ['y8-mastery-b',20,'20 correct, not a Mastery pass','practice plan','approved Year 8 topic','needs 25 concepts; current whitelist maximum is 20, so +5 stays blocked'],
  ['weakness-review',10,'10 correct','Year 9 pinned or Year 8 practice','the saved assigned topic if approved','original 10 plus 5 extra'],
  ['due-review',10,'10 correct','Year 9 pinned or Year 8 practice','the saved assigned topic if approved','original 10 plus 5 extra; Day 2/7 recall is a separate policy'],
  ['year9-light',15,'15 correct','practice plan','approved Year 9 topic','original 15 plus 5 extra; needs 20 concepts'],
  ['maths-daily',10,'10 first submissions and 9 correct','released Higher Maths plan','earlier questions in the same published release','original assessment plus 5 extra; no XP/MP']
];

test('all 11 Daily V3 tasks have an explicit Recovery row and the same credit target',()=>{
  assert.deepEqual(rows.map(r=>r[0]), V3_TASK_SPEC.map(r=>r[0]));
  assert.deepEqual(rows.map(r=>r[1]), V3_TASK_SPEC.map(r=>r[1]));
});

function concepts(entry){return Array.isArray(entry?.concepts)?entry.concepts.length:0}
const approved=[...V3_ACADEMIC_WHITELIST.latin,...V3_ACADEMIC_WHITELIST.french,...V3_ACADEMIC_WHITELIST.y9,...RELEASED_SCIENCE_STANDARD_B]
  .filter(e=>e?.academicQA==='approved'&&e.taughtVerified===true);

test('published pools that cannot supply five extra approved questions are named, not filled',()=>{
  const year8=approved.filter(e=>Number(e.year)===8);
  assert.equal(Math.max(...year8.map(concepts)),20);
  assert.ok(year8.every(e=>concepts(e)<20+EXTRA));
  const short=approved.filter(e=>concepts(e)<10+EXTRA&&['biology','chemistry','physics'].includes(e.subject));
  const names=short.map(e=>e.topicId+'='+concepts(e)).sort();
  assert.deepEqual(names,[
    'bio-y9-b1=13','bio-y9-b2=10','bio-y9-b3=13','bio-y9-school-20260927-01=11',
    'bio-y9-school-20260927-02=10','bio-y9-school-20260927-03=10','bio-y9-school-20260927-04=11',
    'chem-y9-c4=12','phys-y9-p5=10'
  ]);
});

test('a 10-concept science topic does not receive invented extra questions',()=>{
  const topic=RELEASED_SCIENCE_STANDARD_B.find(e=>e.topicId==='phys-y9-p5');
  assert.equal(concepts(topic),10);
  const ids=topic.concepts.slice(0,10).map(g=>g.ids[0]);
  const task={id:'y8-standard-b',dailyV3:true,planDate:'2026-12-06',target:10,progress:0,done:false,
    assignedSubject:topic.subject,assignedYear:9,assignedTopic:topic.topicId,
    approvedQuestionIds:ids,
    approvedConceptByQuestion:Object.fromEntries(topic.concepts.slice(0,10).map(g=>[g.ids[0],g.conceptId])),
    href:'/study/'+topic.subject+'/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+encodeURIComponent(topic.topicId)};
  const plan=planPinnedV3Recovery({state:{dailyLog:{'2026-12-06':{date:'2026-12-06',tasks:[task]}},formalAttemptLog:[],daily:[]},date:'2026-12-06',today:'2026-12-07',taskId:'y8-standard-b'});
  assert.equal(plan.eligible,false);
  assert.equal(plan.reason,'insufficient-five-extra-items');
  assert.equal(plan.items.length,0);
});

test('Mastery still fails closed when the largest approved Year 8 topic has only 20 concepts',()=>{
  const topic=V3_ACADEMIC_WHITELIST.latin.find(e=>e.topicId==='la-y8-perfect-cues');
  const task={id:'y8-mastery-a',dailyV3:true,planDate:'2026-12-06',target:20,progress:0,done:false,
    assignedSubject:'latin',assignedYear:8,assignedTopic:topic.topicId,
    href:'/study/latin/practise?daily=1&locked=1&year=8&mode=mastery&task=y8-mastery-a&topic='+topic.topicId};
  const plan=planV3PracticeRecovery({state:{dailyLog:{'2026-12-06':{date:'2026-12-06',tasks:[task]}},formalAttemptLog:[],daily:[]},date:'2026-12-06',today:'2026-12-07',taskId:'y8-mastery-a'});
  assert.equal(plan.reason,'insufficient-five-extra-items');
});
