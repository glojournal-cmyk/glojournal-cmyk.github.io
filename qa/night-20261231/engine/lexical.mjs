import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const load=f=>import(pathToFileURL(path.resolve(process.argv[2],f)))
const {vocabularyPool,dayAt}=await load('qa-reports/p1-academic-performance/audit-data.mjs')
const {selectDailyVocabulary:pick}=await load('assets/daily-vocab-20261003.js')
const {vocabularyIdentity:id}=await load('assets/daily-eligibility-20261230.js')
const {dailyVocabTotal}=await load('assets/daily-vocab-total-20261020.js')
const {languageVocabularyTask}=await load('assets/daily-vocab-total-20261020.js')
const aliases=JSON.parse(fs.readFileSync(new URL('aliases.json',import.meta.url)))
const held=Object.keys(JSON.parse(fs.readFileSync(new URL('legacy-holds.json',import.meta.url))))
const eq=q=>JSON.stringify([q.format,q.stimulus?.text,q.stimulus?.direction,[...q.answer.accepted].sort()])
for(const subject of ['latin','french']){
 const {args}=vocabularyPool(subject),get=c=>id(subject,c)
 const rows=pick({...args,recoveryQuestionPoolOnly:true})
 const all=new Map(rows.map(r=>[r.questionId,r]))
 if(subject==='latin'){
  const day='2027-01-05',taskId='latin-vocab',init={daily:[],today:day,formalAttemptLog:[]}
  const task=languageVocabularyTask(init,{id:taskId,planDate:day,target:30,progress:0,done:false},day)
  assert.ok(task.vocabularyBaseline)
  const records=[...all.values()].filter(r=>r.question._bookletCanonical)
  for(const i of [...aliases,...held]){
   const r=all.get(i), twin=records.find(x=>get(r.concept)===get(x.concept)&&eq(x.question)===eq(r.question))
   assert.ok(twin,i)
   const log=[r,twin,r].map((item,k)=>({attemptId:'synthetic'+k,questionId:item.questionId,vocabConcept:item.concept,day,at:day+'T12:00:00Z',dailyTaskId:taskId,dailyVocab:subject,subject,correct:true,formal:true}))
   assert.equal(dailyVocabTotal({...init,daily:[task],formalAttemptLog:log},subject,day).progress,1,i)
  }
  console.log(aliases.length+held.length,'same-key Latin pairs + replay counted once')
  const canon=new Set(rows.filter(r=>r.question._bookletCanonical).map(r=>get(r.concept)+eq(r.question)))
  for(const i of [...aliases,...held]){
   const r=all.get(i);assert.ok(r&&canon.has(get(r.concept)+eq(r.question)),i)
  }
 }
 const ids=new Set(subject==='latin'?[...aliases]:['fr-y8-src-fr-03-0454-mes-parents','fr-y8-src-fr-11-0890-quatre-vingt-dix'])
 const wanted=new Map([...ids].map(i=>[get(all.get(i).concept),false]))
 for(let j=0;j<365&&ids.size;j++){
  const day=dayAt(j)
  const selected=pick({...args,day,seed:day+':daily:'+subject,approvedVariantRotation:subject==='latin',vocabularyMarks:wanted})
  assert.equal(selected.length,30);assert.equal(new Set(selected.map(q=>get(q._vocabConcept))).size,30)
  for(const q of selected){assert.ok(!held.includes(q.id));if(ids.delete(q.id)){wanted.delete(get(all.get(q.id).concept));console.log('reachable (synthetic prior error)',q.id,day)}}
 }
 assert.equal(ids.size,0)
}
