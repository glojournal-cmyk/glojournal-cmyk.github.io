import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {activationDay,assignment,dailyAnswer,dailyScore,includeEarnedMaths,releaseForDay,usesRevisedBank,usesWordPaperBank,releasedMathsTask} from '../assets/math-study/higher-daily-20261125.js';
import {candidateAssignment} from '../assets/math-study/higher-daily-150-candidate-20261129.js';
import {wordPaperQuestions} from '../assets/math-study/y9-word-papers-bank-20261205.js';
import {wordPaperAssignment,release,startDay,sourceBankSHA256,setCount} from '../assets/math-study/y9-word-papers-daily-20261216.js';
import {mathsRichTextHTML} from '../assets/math-study/math-v31-native-mathml.js';
// Bank pin and shape
const src=fs.readFileSync('assets/math-study/y9-word-papers-bank-20261205.js','utf8');
const json=src.slice(src.indexOf('= [')+2,src.lastIndexOf(';'));
assert.equal(crypto.createHash('sha256').update(json).digest('hex'),sourceBankSHA256);
assert.equal(wordPaperQuestions.length,200);
const bank=new Map(wordPaperQuestions.map(q=>[q.id,q]));
assert.equal(bank.size,200);
let strings=0,images=0,six=0;
for(const q of wordPaperQuestions){
 assert.deepEqual(q.options.map(o=>o.id),['A','B','C','D','E','F'],q.id);
 assert.ok(['A','B','C','D','E','F'].includes(q.key),q.id);
 assert.equal(new Set(q.options.map(o=>o.text)).size,6,q.id+' duplicate option text');
 for(const s of [q.stem,...q.options.map(o=>o.text),...q.steps]){mathsRichTextHTML(s);strings++;}
 assert.ok(q.steps.some(s=>s.includes('option '+q.key)),q.id+' solution names the key');
 for(const L of 'ABCDEF') if(L!==q.key) assert.ok(q.steps.some(s=>s.startsWith('Why not '+L+':')),q.id+' note '+L);
 if(q.image){
  const file=q.image.src.replace(/^\//,'');const buf=fs.readFileSync(file);
  assert.equal(buf.toString('ascii',1,4),'PNG');
  assert.equal(buf.readUInt32BE(16),q.image.width);assert.equal(buf.readUInt32BE(20),q.image.height);
  assert.ok(q.image.alt.length>10);images++;
 }
 if(q.topic==='math-y9-non-linear-graphs'&&q.number>=35&&q.number<=54){
  six++;assert.ok(q.image);assert.deepEqual(q.options.map(o=>o.text),['A','B','C','D','E','F'].map(L=>'Graph '+L));
 }
 if(q.topic==='math-y9-non-linear-graphs')assert.ok(q.image,q.id+' graph required');
}
assert.equal(six,20);assert.equal(images,121);
// Records and approval
const records=JSON.parse(fs.readFileSync('qa-staging/maths-y9-word-papers-20261205/records.json','utf8'));
const approval=JSON.parse(fs.readFileSync('qa-staging/maths-y9-word-papers-20261205/approval-20261206.json','utf8'));
assert.equal(records.bankSHA256,sourceBankSHA256);assert.equal(approval.bankSHA256,sourceBankSHA256);
assert.equal(records.items.length,200);assert.ok(records.items.every(r=>r.dailyEligible===true&&r.taughtStatus==='OWNER_ACCEPTED_FOR_YEAR9'&&bank.get(r.id)?.key===r.key));
assert.equal(records.items.filter(r=>r.belowPreviousG7Rule).length,approval.counts.belowPreviousG7Rule);
// Rotation
assert.equal(startDay,'2026-12-16');assert.equal(setCount,20);
const seen=new Set();
for(let d=0;d<20;d++){
 const day=new Date(Date.UTC(2026,11,16+d)).toISOString().slice(0,10);
 const keys=assignment(day);
 assert.equal(keys.length,10);assert.deepEqual(keys,wordPaperAssignment(day));
 assert.equal(usesWordPaperBank(day),true);assert.equal(usesRevisedBank(day),false);assert.equal(releaseForDay(day),release);
 const letters={};for(const [id,key] of keys){assert.equal(bank.get(id).key,key);assert.ok(!seen.has(id));seen.add(id);letters[key]=(letters[key]||0)+1;}
 assert.ok(Math.max(...Object.values(letters))<=2,day+' letter clustering');
 const record=records.items.filter(r=>r.dailyDate===day);assert.equal(record.length,10);
 const existingTask={id:'study-session',done:true};
 for(const target of [8,9,10]){
  const rows=keys.map(([id,key],i)=>{const choice=i<target?key:key==='A'?'B':'A';return {...dailyAnswer(day,id,choice,new Date(day+'T12:00:00Z')),attemptId:'maths-daily:'+day+':'+id};});
  assert.ok(rows.every(r=>r.bankVersion===release));
  const score=dailyScore(rows,day);assert.equal(score.correct,target);assert.equal(score.passed,target>=9);
  assert.equal(dailyScore(rows.slice(0,9),day).passed,false);
  assert.equal(dailyScore(rows.map(r=>({...r,bankVersion:'higher-35-20261125'})),day).submitted,0);
  assert.equal(includeEarnedMaths([existingTask],rows,day).length,target>=9?2:1);
  const task=releasedMathsTask(day,rows);assert.equal(task.done,target>=9);assert.equal(task.target,10);
 }
}
assert.equal(seen.size,200);
// Already-scheduled days are unchanged: 1-15 Dec revised rotation, earlier legacy, and return to five-topic papers after 4 Jan.
for(let d=0;d<15;d++){const day=new Date(Date.UTC(2026,11,1+d)).toISOString().slice(0,10);
 assert.deepEqual(assignment(day),candidateAssignment(day,activationDay));assert.equal(releaseForDay(day),'higher-150-20261129');assert.equal(usesWordPaperBank(day),false);}
assert.equal(releaseForDay('2026-11-30'),'higher-35-20261125');
assert.equal(releaseForDay('2027-01-05'),'higher-150-20261129');assert.equal(assignment('2027-01-05').length,10);
assert.ok(assignment('2027-01-05').every(([id])=>!bank.has(id)));
assert.deepEqual(wordPaperAssignment('2026-12-15'),[]);assert.deepEqual(wordPaperAssignment('2027-01-05'),[]);assert.deepEqual(wordPaperAssignment('2026-12-32'),[]);
console.log('Y9 word papers: 200 items, '+strings+' strings render, '+images+' diagrams, 20 days x 3 scores checked; 1-15 Dec unchanged.');
