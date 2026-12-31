import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=name=>JSON.parse(fs.readFileSync(new URL(name,import.meta.url),'utf8'));
const write=(name,data)=>fs.writeFileSync(new URL(name,import.meta.url),JSON.stringify(data,null,2)+'\n');
const approved=read('../p1-academic-performance/maths-rotation-150.json');
const challenge=read('../p1-academic-performance/challenge-bank-50.json');
const topics=Object.keys(approved.summary);
const newRows=challenge.questions.map(q=>({
  id:q.id,topic:q.topic,key:q.correctOptionId,grade:q.proposedGrade,family:q.conceptFamily,source:'parent-review'
}));
const oldRows=approved.questions.map(q=>({
  id:q.id,topic:q.topic,key:q.answerKey,grade:q.independentAssessment.grade,
  family:q.independentAssessment.conceptFamily,source:'approved-150'
}));
const byTopic=(rows,topic)=>rows.filter(q=>q.topic===topic);
assert.equal(new Set([...oldRows,...newRows].map(q=>q.id)).size,200);
for(const topic of topics){
  assert.equal(byTopic(newRows,topic).length,10);
  assert.equal(byTopic(oldRows,topic).length,30);
}
const availableOldGrade9=topics.map(topic=>byTopic(oldRows,topic).filter(q=>q.grade===9).length);
const targetHigh=Array.from({length:20},(_,i)=>[2,7,12,17].includes(i)?4:3);
// Two adjacent days are complementary. Every topic gets one new challenge
// per pair, yielding 2 or 3 new questions per day and 10 per topic in total.
const newSlots=Array.from({length:20},(_,d)=>{
  const shift=Math.floor(d/2)%5;
  return topics.map((_,i)=>d%2===0?[shift,(shift+2)%5].includes(i):![shift,(shift+2)%5].includes(i));
});
const oldGrade9Slots=[];
const previousUses=Array(topics.length).fill(-4);
function placeOldGrade9(day,remaining){
  if(day===20)return remaining.every(n=>n===0);
  const desired=targetHigh[day]-newSlots[day].filter(Boolean).length;
  const possible=[];
  for(let mask=0;mask<32;mask++){
    const indices=topics.flatMap((_,i)=>mask&(1<<i)?[i]:[]);
    if(indices.length===desired&&indices.every(i=>!newSlots[day][i]&&remaining[i]>0))possible.push(indices);
  }
  possible.sort((a,b)=>{
    const value=indices=>indices.reduce((x,i)=>x+10*remaining[i]+Math.min(day-previousUses[i],10),0);
    return value(b)-value(a)||String(a).localeCompare(String(b));
  });
  for(const indices of possible){
    const next=remaining.map((n,i)=>n-Number(indices.includes(i)));
    if(next.some((n,i)=>n>newSlots.slice(day+1).filter(row=>!row[i]).length))continue;
    oldGrade9Slots[day]=indices;
    const saved=indices.map(i=>previousUses[i]);
    for(const i of indices)previousUses[i]=day;
    if(placeOldGrade9(day+1,next))return true;
    indices.forEach((i,j)=>{previousUses[i]=saved[j];});
  }
  return false;
}
assert(placeOldGrade9(0,availableOldGrade9));
const schedule=Array.from({length:20},()=>Array.from({length:5},()=>[]));
for(const [t,topic] of topics.entries()){
  const original=byTopic(oldRows,topic);
  const pools={
    fresh:byTopic(newRows,topic).sort((a,b)=>a.id.localeCompare(b.id)),
    high:original.filter(q=>q.grade===9),
    remaining:original.filter(q=>q.grade!==9)
  };
  const lastFamilyDay=new Map();
  function take(pool,d){
    pool.sort((a,b)=>(lastFamilyDay.get(a.family)??-100)-(lastFamilyDay.get(b.family)??-100)||
      a.id.localeCompare(b.id));
    const q=pool.shift();
    assert(q,topic+' day '+d);
    lastFamilyDay.set(q.family,d);
    schedule[d][t].push(q);
  }
  for(let d=0;d<20;d++){
    if(newSlots[d][t])take(pools.fresh,d);
    if(oldGrade9Slots[d].includes(t))take(pools.high,d);
    while(schedule[d][t].length<2)take(pools.remaining,d);
    assert.equal(new Set(schedule[d][t].map(q=>q.family)).size,2);
  }
  assert(Object.values(pools).every(p=>p.length===0));
}
const days=schedule.map((items,i)=>{
  const shift=i%5;
  const rotated=[...items.slice(shift),...items.slice(0,shift)];
  const cards=[...rotated.map((pair,j)=>pair[(i+j)%2]),...rotated.map((pair,j)=>pair[1-(i+j)%2])];
  assert.equal(cards.length,10);
  for(const topic of topics)assert.equal(byTopic(cards,topic).length,2);
  assert.equal(cards.filter(q=>q.grade===9).length,targetHigh[i]);
  const proposed=cards.filter(q=>q.source==='parent-review').length;
  assert(proposed===2||proposed===3);
  return {day:i+1,grade9:targetHigh[i],newQuestions:proposed,questions:cards};
});
assert.equal(new Set(days.flatMap(d=>d.questions.map(q=>q.id))).size,200);
assert.equal(days.reduce((n,d)=>n+d.grade9,0),64);
assert.equal(days.reduce((n,d)=>n+d.newQuestions,0),50);
write('maths-proposed-20-day-rotation.json',{
  status:'proposed-parent-review-only',assignments:days,
  originalRelease:'higher-150-20261129',existing:150,additional:50,
  keysAreOriginal:true,grade9Interpretation:'Independent audit band, including 14 existing and 50 proposed'
});
const csv=['cycle day,position,topic,id,key,grade,source',...days.flatMap(d=>
  d.questions.map((q,i)=>[d.day,i+1,q.topic,q.id,q.key,q.grade,q.source].join(',')))];
fs.writeFileSync(new URL('maths-proposed-20-day-rotation.csv',import.meta.url),csv.join('\n')+'\n');
write('challenge-bank-final-review.json',{
  ...challenge,
  status:'mathematically-verified-parent-approval-pending',
  originalAudit:'953357a6f',
  verification:'Replayed all 300 option checks and carried out the independent academic review in maths-review.md.'
});
console.log('200 unique keys across 20 days, 2 per topic per day, 50 pending questions, 64 independently rated Grade 9.');
