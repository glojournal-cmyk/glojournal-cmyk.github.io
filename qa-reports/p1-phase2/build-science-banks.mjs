import assert from 'node:assert/strict';
import fs from 'node:fs';
import {year8SupplyGroups} from '../../assets/year8-question-supply-manifest-20261111.js';
import {subjectDailyEntry} from '../../assets/daily-subject-scope-20261230.js';
import {buildApprovedDailySlots,validateApprovedDailySlots} from '../../assets/daily-approved-slot-evidence-20261206.js';
import {reviewedDailyQuestion} from '../../assets/daily-eligibility-20261230.js';

const write=(name,data)=>fs.writeFileSync(new URL(name,import.meta.url),JSON.stringify(data,null,2)+'\n');
const canonical=value=>value.normalize('NFKC').replace(/\s+/g,' ').trim().toLowerCase();
const slug=value=>canonical(value).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const content=(topic)=>JSON.parse(fs.readFileSync(new URL('../../content/topics/'+topic+'.json',import.meta.url),'utf8'));
const md=['# Year 8 Biology and Physics candidate question banks','',
  'Course-taught scope verified against the released Year 8 supply manifest. Parent approval is pending for every new item.',''];
const previews={};
for(const [subject,prefix] of [['biology','bio'],['physics','phys']]){
  const old=subjectDailyEntry(subject,8,null);
  const original=new Set(old.concepts.map(g=>g.sessionFamily||g.conceptId));
  const file=fs.readFileSync(new URL(subject+'-expansion-source.txt',import.meta.url),'utf8');
  const topics=new Map();
  const questions=file.trim().split(/\r?\n/).map((line,i)=>{
    const [topic,family,prompt,correct,other,explanation]=line.split('|');
    assert(explanation&&other&&correct&&prompt&&family&&topic,line);
    const topicId=prefix+'-y8-'+topic;
    if(!topics.has(topicId)){
      assert.equal(year8SupplyGroups[topicId]?.[0],subject,topicId);
      const bank=content(topicId);
      assert(bank.status==='enabled'&&bank.subject===subject&&bank.year===8&&bank.note,topicId);
      topics.set(topicId,bank);
    }
    const bank=topics.get(topicId);
    const alternatives=other.replace(/^=/,'').split('~');
    const multiple=alternatives.length===3&&!other.startsWith('=');
    const values=[correct,...alternatives];
    assert.equal(new Set(values.map(canonical)).size,values.length,prompt);
    assert(!bank.questions.some(q=>canonical(q.prompt)===canonical(prompt)),prompt);
    const format=multiple?'mc_single':'typed_exact';
    const conceptId=prefix+'-y8-p1-family-'+slug(family);
    assert(!original.has(conceptId));
    const id='SG-P1-'+prefix.toUpperCase()+'-Y8-'+String(i+1).padStart(2,'0');
    const offset=(i*3+Math.floor(i/4))%4;
    const options=multiple?values.map((_,j)=>values[(j-offset+4)%4]):null;
    const key=options?String.fromCharCode(65+options.indexOf(correct)):null;
    const answer={mode:multiple?'choice':'exact_or_equivalent',accepted:multiple?[correct]:values};
    return {id,subject,year:8,topicId,topic:bank.title,conceptId,conceptFamily:family,prompt,format,
      status:'preview',preview:true,formal:false,dailyEligible:false,approvalStatus:'pending-parent-review',
      curriculumEvidence:'content/topics/'+topicId+'.json',
      difficulty:multiple?2:1,options,correctOptionId:key,answer,
      feedback:{short:explanation,steps:[explanation]},
      task:{label:multiple?'CHOOSE THE ANSWER':'WRITE YOUR ANSWER',
        instruction:multiple?'Choose the one correct option.':'Give the short answer requested.'}};
  });
  assert.equal(questions.length,34);
  assert.equal(new Set(questions.map(q=>q.conceptId)).size,34);
  assert(questions.every(q=>!reviewedDailyQuestion(q)));
  for(const q of questions.filter(q=>q.options)){
    assert.equal(q.options.length,4);
    assert.equal(q.options[q.correctOptionId.charCodeAt(0)-65],q.answer.accepted[0]);
  }
  write(subject+'-year8-mixed-candidates.json',{status:'pending-parent-review',subject,year:8,
    format:'Scholar Garden practice review export',questions});
  const existing=old.concepts.slice();
  const pending=questions.map(q=>({conceptId:q.conceptId,topicId:q.topicId,ids:[q.id]}));
  const sets=[];
  for(let d=0;d<5;d++){
    const remainingDays=5-d;
    const existingCount=Math.ceil(existing.length/remainingDays);
    const concepts=[...existing.splice(0,existingCount),...pending.splice(0,10-existingCount)];
    const topicsInSet=new Set(concepts.map(c=>c.topicId));
    assert(topicsInSet.size>=3);
    const hypothetical={...old,concepts};
    const slots=buildApprovedDailySlots({entry:hypothetical,state:{},target:10,mode:'standard',distinct:true});
    assert(validateApprovedDailySlots({entry:hypothetical,slots,target:10}));
    sets.push({sitting:d+1,existing:existingCount,pending:10-existingCount,
      slots:slots.map(s=>({id:s.questionId,conceptId:s.conceptId,family:s.family,topicId:s.topicId}))});
  }
  const slots=sets.flatMap(row=>row.slots);
  assert.equal(new Set(slots.map(s=>s.family)).size,50);
  assert.equal(new Set(slots.map(s=>s.id)).size,50);
  previews[subject]={existing:original.size,candidates:questions.length,total:original.size+questions.length,
    reservedCandidates:pending.map(q=>q.ids[0]),sets};
  md.push('## '+(subject==='biology'?'Biology':'Physics'),'');
  for(const q of questions){
    md.push('### '+q.id+' · '+q.conceptFamily,'',q.prompt,'');
    if(q.options)md.push(...q.options.map((o,i)=>'- **'+String.fromCharCode(65+i)+'** '+o),'');
    md.push('**Answer'+(q.correctOptionId?' '+q.correctOptionId:'')+'** · '+q.answer.accepted[0],'',
      q.feedback.short,'','[Taught topic](../../content/topics/'+q.topicId+'.json)','');
  }
}
write('science-five-sittings.json',{status:'hypothetical-after-parent-approval',baseline:'d4cd40cf9',subjects:previews});
fs.writeFileSync(new URL('science-candidates.md',import.meta.url),md.join('\n'));
console.log('68 separate review questions; 50 distinct combined families and five valid 10-slot previews per subject.');
