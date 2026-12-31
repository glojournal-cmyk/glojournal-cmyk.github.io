import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {assignment} from '../../assets/math-study/higher-daily-20261125.js';
import {revisedQuestions} from '../../assets/math-study/higher-practice-revised-20261130.js';
import {sourceBankSHA256} from '../../assets/math-study/higher-daily-150-candidate-20261129.js';

const out = name => new URL(name, import.meta.url);
const byId = new Map(revisedQuestions.map(q => [q.id,q]));
const ratings = new Map();
let topic = '';
for (const row of fs.readFileSync(out('maths-ratings.txt'),'utf8').trim().split(/\r?\n/)) {
  if (row.startsWith('# ')) {topic = row.slice(2); continue;}
  const [numbers,grade,conceptFamily,judgment] = row.split('|');
  for (const number of numbers.split(',')) {
    const key = topic + '|' + number;
    assert(!ratings.has(key));
    ratings.set(key,{grade:Number(grade),conceptFamily,judgment});
  }
}
const names = {INDICES:'Indices', STANDARD_FORM:'Standard Form', REARRANGING:'Changing the Subject',
  GRAPHS:'Graphs', SIMULTANEOUS:'Simultaneous Equations'};
const rows = [];
for (let offset = 0; offset < 15; offset++) {
  const rotationDate = new Date(Date.UTC(2027,0,5+offset)).toISOString().slice(0,10);
  const pins = assignment(rotationDate);
  assert.equal(pins.length,10);
  for (const [index,[id,key]] of pins.entries()) {
    const q = byId.get(id);
    assert(q && q.key === key && q.steps.length && q.options.length === 6,id);
    const match = id.match(/^LUX-MATH-Y9-([A-Z_]+)-(\d+)-/);
    const topic = names[match[1]];
    const rating = ratings.get(topic+'|'+match[2]);
    assert(rating,id);
    rows.push({rotationDay:offset+1,rotationDate,position:index+1,id,
      sourceId:q.sourceId,topic,stem:q.stem,options:q.options,answerKey:key,
      answer:q.options.find(o=>o.id===key).latex,workedSolution:q.steps,
      productionLabel:q.category,independentAssessment:rating});
  }
}
assert.equal(new Set(rows.map(q=>q.id)).size,150);
assert.equal(ratings.size,150);
assert.deepEqual(assignment('2027-01-20'),assignment('2027-01-05'));
const file = fs.readFileSync(new URL('../../assets/math-study/higher-practice-revised-20261130.js',import.meta.url));
const summary = Object.fromEntries(Object.values(names).map(t => [t,{grades:{},families:{}}]));
for (const {topic,independentAssessment:{grade,conceptFamily}} of rows) {
  const {grades,families} = summary[topic];
  grades[grade] = 1 + (grades[grade] || 0);
  families[conceptFamily] = 1 + (families[conceptFamily] || 0);
}
fs.writeFileSync(out('maths-rotation-150.json'), JSON.stringify({
  baseline:'d4cd40cf907a4a93945c175657c9d98ae90049eb',
  rotationFrom:'2027-01-05', cycleDays:15,
  sourceModuleSha256:createHash('sha256').update(file).digest('hex'),
  originalCandidateSourceBankSha256:sourceBankSHA256,
  assessment:'Independent item-demand estimates. Original approval and answer keys preserved.',
  summary,questions:rows
},null,2)+'\n');
const csv = row => row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',');
const reviewTable = [
  ['Rotation day','Position','Question ID','Topic','Independent grade','Concept family','Judgment','Stem',
   'A','B','C','D','E','F','Correct option','Worked solution'],
  ...rows.map(q=>[q.rotationDay,q.position,q.id,q.topic,q.independentAssessment.grade,q.independentAssessment.conceptFamily,
    q.independentAssessment.judgment,q.stem,...q.options.map(o=>o.latex),q.answerKey,q.workedSolution.join('\n')])
];
fs.writeFileSync(out('maths-rotation-150.csv'),'\ufeff'+reviewTable.map(csv).join('\r\n')+'\r\n');
console.log(JSON.stringify(summary,null,2));
