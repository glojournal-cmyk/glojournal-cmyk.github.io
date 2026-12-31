import fs from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const [base,target]=process.argv.slice(2)
const resolve=(f,root=target)=>pathToFileURL(path.resolve(root,'assets',f))
const get=(f,r)=>import(resolve(f,r))
const moduleName='math-study/higher-daily-20261125.js'
const mh='math-study/higher-recovery-20261206.js'
const m=await get(moduleName),old=await get(moduleName,base),mr=await get(mh)
const {paper,version:unused,fresh}=await get('selection.js'),{version}=await get('policy.js')
const {resolveMixedDailyTask,mixedDailyEvidence,loadMixedDailyQuestions,issueMixedDailyTask}=await get('daily-subject-scope-20261230.js')
const {preparePinnedV3Recovery,scorePinnedV3Recovery}=await get('daily-v3-pinned-recovery-ledger-20261206.js')
const {submitApprovedDailySlot}=await get('daily-approved-slot-evidence-20261206.js')
const {at,lt}=await get('index-BLVOhKhN.core.js')
const {revisedQuestions}=await get('math-study/higher-practice-revised-20261130.js')
const {dayAt,load}=await import(pathToFileURL(path.resolve(target,'qa-reports/p1-academic-performance/audit-data.mjs')))
const rd=p=>JSON.parse(fs.readFileSync(p)),examples=rd('examples.json')
const scope=rd(new URL('scope.json',import.meta.url))
const first=[...scope.math24,...scope.science7,...Object.keys(scope.biology25)]
const extra=rd(path.resolve(target,'admission.json'))
for(const row of extra)if(!first.includes(row[4]))first.push(row[4])
assert.deepEqual(Object.keys(examples).sort(),first.slice().sort())
const oldBank=load('qa-staging/maths-academic-gate-20261129/formal-approval-20261202.json')
assert.equal(scope.mathHash,oldBank.bankSHA256)
const math=new Map(oldBank.items.filter(x=>x.dailyEligible).map(x=>[x.revisionId,x]))
const marked=new Map(revisedQuestions.map(q=>[q.id,q.key]))
const empty=()=>{let f=new Map();return {getItem:k=>f.get(k)??null,setItem:(k,v)=>f.set(k,v)}}
const input=(day,task)=>{let today=new Date(Date.parse(day)+864e5).toISOString().slice(0,10)
 return {state:{today,daily:[],formalAttemptLog:[],dailyLog:{[day]:{date:day,tasks:[structuredClone(task)]}}},storage:empty(),date:day,today,taskId:task.id,now:today+'T12:00:00Z'}}
globalThis.fetch=async p=>{let f=String(p).startsWith('file:')?new URL(p):path.resolve(target,'.'+new URL(p,'https://x').pathname);return fs.existsSync(f)?new Response(fs.readFileSync(f)):new Response('',{status:404})}
const read=t=>at(t,{questionsOnly:true,manualRetryOnly:true})
const seen=new Map()
const captured=[]
for(let j=0;j<1400;j++){
 const day=dayAt(j),pairs=paper(day),g=new Set(),topics=new Map()
 for(const [id,k] of pairs){
  assert.equal(marked.get(id),k)
  let r=math.get(id);assert.ok(r?.dailyEligible);g.add(r.conceptFamilyId)
  topics.set(r.topicId,(topics.get(r.topicId)||0)+1)
  if(seen.has(id))assert.ok(j-seen.get(id)>=15)
  seen.set(id,j)
 }
 assert.equal(g.size,10);assert.deepEqual([...topics.values()],[2,2,2,2,2])
 const original=old.releasedMathsTask(day,[])
 assert.deepEqual(m.assignment(day,m.rotationStart(day,original)),old.assignment(day))
}
assert.equal(seen.size,174)
for(const i of first){
 const {day,task}=examples[i],x=input(day,task),subject=task.id==='maths-daily'?'maths':task.mixedDailySections.find(p=>p.slots.some(z=>z.questionId===i)).subject
 if(subject==='maths'){
  const rotation=m.rotationStart(day,task);assert.equal(rotation,version)
  let answers=m.assignment(day,rotation).map(([id,key])=>({...m.dailyAnswer(day,id,key,new Date(day+'T12:00:00Z'),rotation),attemptId:'maths-daily:'+day+':'+id}))
  assert.equal(m.dailyScore(answers.concat(answers),day,rotation).correct,10)
  assert.equal(m.dailyScore(answers.slice(1),day,rotation).passed,false)
  for(let n of [1,2]){
   const wrong=answers.map((q,j)=>j>=n?q:{...q,correct:false,selectedOptionId:q.selectedOptionId==='A'?'B':'A'})
   assert.equal(m.dailyScore([...wrong,...answers],day,rotation).passed,n===1)
  }
  const p=mr.prepareMathsRecovery(x);assert.ok(p.eligible,p.reason)
  for(const [id,key] of p.record.assignment){
   let a=mr.mathsRecoveryAnswer(x,id,key,x.now)
   x.state.formalAttemptLog.push(a,{...a})
  }
  assert.ok(mr.scoreMathsRecovery(x).complete)
  const orig=input(day,old.releasedMathsTask(day,[])),prior=(await get(mh,base)).prepareMathsRecovery(orig)
  assert.ok(prior.eligible,prior.reason)
  assert.deepEqual(mr.prepareMathsRecovery(orig).record,prior.record)
  continue
 }
 const r=resolveMixedDailyTask(task,day,subject);assert.ok(r)
 const questions=await loadMixedDailyQuestions(r.slots,subject,r.entry.year,read,lt)
 assert.ok(questions.some(q=>q.id===i))
 const p=preparePinnedV3Recovery(x);assert.ok(p.eligible,p.reason)
 assert.deepEqual(preparePinnedV3Recovery(x).record,p.record)
 assert.equal(p.record.allocation.extraItems,0)
 if(p.record.allocation.items.some(q=>q.questionId===i))captured.push(i)
 assert.equal(scorePinnedV3Recovery(x).progress,0)
 const later=dayAt(Math.round((Date.parse(day)-Date.parse(dayAt(0)))/864e5)+4)
 assert.equal(preparePinnedV3Recovery({...x,today:later,now:later+'T00:00:00Z'}).eligible,false)
 // Synthetic result oracle isolates slot ledger, not an academic marker test.
 let journal=[]
 for(let z of r.slots){
  const q=questions.find(q=>q.id===z.questionId)
  const y=await submitApprovedDailySlot({...r,slotId:z.slotId,questions,journal,now:day+'T12:00:00Z',answer:q.physicsFields?JSON.stringify(q.physicsFields.map(f=>'test')):q.options?.[0]||'test',markQuestion:()=>({ok:true,score:q.stimulus?.marks,total:q.stimulus?.marks}),saveFirstAnswer:async a=>a})
  assert.ok(y.saved,JSON.stringify([i,z.questionId,q.format,q.physicsFields,y.reason]));journal=y.journal
 }
 assert.equal(mixedDailyEvidence({formalAttemptLog:journal.concat(journal)},task,day).correct,r.target)
 assert.equal(mixedDailyEvidence({formalAttemptLog:journal.map(x=>({...x,dailyTaskId:'foreign'}))},task,day).correct,0)
 const prev=(await get('daily-subject-scope-20261230.js',base)).issueMixedDailyTask({formalAttemptLog:[]},{id:task.id,planDate:day,dailyV3:true,assignedSubject:subject,assignedYear:r.entry.year,target:task.target,progress:0,done:false},day)
 const oldInput=input(day,prev)
 const oldResult=(await get('daily-v3-pinned-recovery-ledger-20261206.js',base)).preparePinnedV3Recovery(oldInput)
 assert.ok(oldResult.eligible,oldResult.reason);assert.deepEqual(preparePinnedV3Recovery(oldInput).record,oldResult.record)
}
for(const state of [{},{dailyLog:null},{dailyLog:{},formalAttemptLog:undefined},{dailyLog:{'2027-01-05':{tasks:[{}]}}}]){
 assert.equal(Boolean(fresh({daily:[],today:dayAt(0),formalAttemptLog:[],...state},dayAt(0),{ready:true},[])),false)
}
console.log('PASS',first.length,'issued candidate IDs, 1400 Maths days, synthetic first answer / foreign task and historic Recovery fixtures')
fs.writeFileSync("captured.json",JSON.stringify(captured)); console.log("actually allocated",captured.length)
