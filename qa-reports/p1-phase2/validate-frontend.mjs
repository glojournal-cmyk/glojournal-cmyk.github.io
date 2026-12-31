import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {loadMixedDailyQuestions} from '../../assets/daily-subject-scope-20261230.js';
import {assignment} from '../../assets/math-study/higher-daily-20261125.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const file='study/maths/higher-practice/index.html';
const before=execFileSync('git',['show','953357a6f:'+file],{cwd:root,maxBuffer:8*1024*1024}).toString('utf8');
const after=fs.readFileSync(new URL('../../'+file,import.meta.url),'utf8');
const articles=html=>[...html.matchAll(/<article\b[^>]*\bdata-question="([^"]+)"[^>]*>[\s\S]*?<\/article>/g)]
  .map(([markup,id])=>[id,markup.trim().replace(/\r\n/g,'\n')]);
const initial=after.match(/<div class="panel" id="questions">([\s\S]*?)<\/div>/);
const archived=after.match(/<script type="text\/plain" id="legacy-question-bank">([\s\S]*?)<\/script>/);
assert(initial&&archived);
assert.equal(initial[1],'');
assert.equal(articles(archived[1]).length,200);
const baseline=articles(before),candidate=articles(archived[1]);
assert(candidate.every(([id,markup],i)=>id===baseline[i][0]&&markup===baseline[i][1]),
  'The inert bank must preserve the original markup and order');
const keys=new Map(articles(archived[1]).map(([id,html])=>[id,html.match(/data-correct="([^"]+)"/)[1]]));
for(let d=25;d<=30;d++)for(const [id,key] of assignment('2026-11-'+d))assert.equal(keys.get(id),key);

const slots=Array.from({length:7},(_,i)=>({topicId:'biology-batch-fixture-'+i,
  questionId:'same-id-prefix-'+i,conceptId:'family-'+i}));
const subject='biology',year=8;
const question=slot=>({id:slot.questionId,conceptId:slot.conceptId,topicId:slot.topicId,status:'enabled',
  format:'typed_exact',answer:{accepted:['synthetic row']}});
const banks=new Map(slots.map(slot=>[slot.topicId,{subject,year,topicId:slot.topicId,questions:[question(slot)]}]));
const active={count:0,peak:0,read:0};
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const readTopic=async id=>{
  active.peak=Math.max(++active.count,active.peak);active.read++;
  await delay(10+(7-Number(id.at(-1)))*2);
  active.count--;
  return banks.get(id);
};
const result=await loadMixedDailyQuestions([...slots,slots[0]],subject,year,readTopic,bank=>bank.questions);
assert.deepEqual(result.map(row=>row.id),slots.map(slot=>slot.questionId));
assert.equal(active.peak,4);
assert.equal(active.read,7);
banks.get(slots[5].topicId).questions[0].conceptId='changed';
await assert.rejects(loadMixedDailyQuestions(slots,subject,year,readTopic,bank=>bank.questions),/reviewed Daily question changed/);
console.log('All 200 embedded legacy card bytes/keys match a145; mixed loading preserves pins, order and atomic validation at concurrency four.');
