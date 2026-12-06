// Practise-screen heading for Daily Standard B: QA by Grok Bot, parent approval by glojournal-cmyk.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {dailyLockedTopicTitle} from '../assets/daily-locked-topic-title-20261206.js';
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
import {buildDailyV3} from '../assets/daily-tasks-v3-20261122.js';
import fs from 'node:fs';

const CHEM=['chem-y9-c3','chem-y9-c4','chem-y9-c5','chem-y9-c6','chem-y9-c7'];
const titles=Object.fromEntries(JSON.parse(fs.readFileSync('content/catalog.json','utf8')).topics
  .filter(t=>CHEM.includes(t.topicId)).map(t=>[t.topicId,t.title]));

test('catalog titles exist for every chemistry Daily Standard B topic',()=>{
  for(const id of CHEM){
    assert.ok(titles[id]&&!/assigned topic/i.test(titles[id]),id);
    const entry=V3_ACADEMIC_WHITELIST.y9.find(t=>t.topicId===id);
    assert.equal(entry?.title,titles[id],id+' whitelist title');
  }
});

test('catalog list still wins, so other subjects keep their existing heading',()=>{
  const bioTitle='Cell specialisation and differentiation';
  const assignment={assignedTopic:'bio-y9-b2',assignedLabel:'STALE OR DIFFERENT LABEL',title:'Standard B · Year 9 · '+bioTitle};
  assert.equal(dailyLockedTopicTitle({
    topics:[{topicId:'bio-y9-b2',title:bioTitle}],
    pinnedTopic:'bio-y9-b2',
    assignment
  }),bioTitle);
});

test('when the catalog list is empty, chemistry Daily topics use assignedLabel rather than “the assigned topic”',()=>{
  for(const id of CHEM){
    const assignment={assignedTopic:id,assignedLabel:titles[id],assignedYear:9,assignedSubject:'chemistry',title:'Standard B · Year 9 · '+titles[id]};
    assert.equal(dailyLockedTopicTitle({topics:[],pinnedTopic:id,assignment}),titles[id],id);
    assert.equal(dailyLockedTopicTitle({topics:[{topicId:id,title:titles[id]}],pinnedTopic:id,assignment}),titles[id],id+' with list');
  }
});

test('Daily V3 Standard B carries assignedLabel for c3–c7, enough to name the heading before the catalog loads',()=>{
  const legacyFor=day=>[['french-vocab',30,8],['latin-vocab',30,8],['latin-standard',10,8],['y8-standard-a',10,8],['y8-standard-b',10,8],['y8-mastery-a',20,8],['y8-mastery-b',20,8],['weakness-review',10,8],['due-review',10,8],['year9-light',15,9]].map(([id,target,assignedYear])=>({id,target,assignedYear,progress:0,planDate:day}));
  const prior={daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[]};
  const seen={};
  for(let i=0;i<40&&CHEM.some(id=>!seen[id]);i++){
    const day=new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10);
    const plan=buildDailyV3({...prior,today:day},legacyFor(day));
    const b=plan.find(t=>t.id==='y8-standard-b');
    if(CHEM.includes(b?.assignedTopic)&&!seen[b.assignedTopic]){
      seen[b.assignedTopic]=true;
      assert.equal(b.assignedLabel,titles[b.assignedTopic],b.assignedTopic);
      assert.equal(dailyLockedTopicTitle({topics:[],pinnedTopic:b.assignedTopic,assignment:b}),titles[b.assignedTopic]);
      assert.equal(dailyLockedTopicTitle({topics:[],pinnedTopic:b.assignedTopic,assignment:b})!=='the assigned topic',true);
    }
    for(const id of b?.approvedQuestionIds||[])prior.seenCorrect[id]=1;
    prior.dailyLog[day]={tasks:plan};
  }
  assert.deepEqual(new Set(Object.keys(seen)),new Set(CHEM),'each chemistry Daily topic must appear in the Standard B rotation');
});
