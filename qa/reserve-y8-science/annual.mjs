import {registerHooks} from 'node:module'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const items=read('questions.json'), index=new Map(items.map(q=>[q.id,q]))
const learning=read('qa/expansion/taught.json')
const variant=process.argv[2]||'trial'
const allow=['y8-standard-a','y8-mastery-a','y8-mastery-b']
if(variant!=='base')registerHooks({load(url,ctx,next){
 let r=next(url,ctx)
 if(!url.includes('/assets/selection.js'))return r
 let s=Buffer.from(r.source).toString()
 const rows=items.map(({id,subject,topicId,conceptId})=>({id,subject,topicId,conceptId}))
 s=s.replace(' catalog.set(key,rows)'," for(const q of "+JSON.stringify(rows)+" )if(subject===q.subject&&year===8)rows.set(q.id,{topicId:q.topicId,conceptId:q.conceptId,sessionFamily:q.conceptId,ids:[q.id],registered:true,recognition:true,qaTrial:true}); catalog.set(key,rows)")
 s=s.replace('  if(g.registered){',"  if(g.qaTrial&&(!['y8-standard-a','y8-mastery-a','y8-mastery-b'].includes(task)||learning[g.topicId]!==true||ids.has(g.ids[0])||concepts.has(g.conceptId)))continue; if(g.registered){")
 return {...r,source:s}
}})
const {curriculum,dayAt}=await import('../../qa-reports/p1-academic-performance/audit-data.mjs')
const {getCatalog}=curriculum()
const {buildYear8DailyV2}=await import('../../assets/year8-daily-v2-20261018.js')
const {buildDailyV3}=await import('../../assets/daily-tasks-v3-20261122.js')
const {mixedDailyParts,subjectDailyEntry}=await import('../../assets/daily-subject-scope-20261230.js')
const {expandedScope}=await import('../../assets/selection.js')
const {version}=await import('../../assets/policy.js')
const report={variant,scope:{},selections:{},started:dayAt(0),blocked:[],cold:[],overlap:[],examples:{}}
for(const s of ['physics','chemistry']){
 const mode='daily-mastery',g=expandedScope(subjectDailyEntry(s,8,mode),mode,version).concepts
 const families=new Set(g.map(x=>x.sessionFamily||x.conceptId))
 report.scope[s]=[families.size,items.filter(q=>q.subject===s&&families.has(q.conceptId)).length]
}
const state={year:9,dailyLog:{},daily:[],topicStats:{},formalAttemptLog:[],seenCorrect:{},seenTotal:{},reviews:{}}
const r={ready:true,topics:new Set(),ids:new Set(),concepts:new Set(),vocab:new Set()}
const opts={registerLearning:variant==='closed'?{}:learning,ordinarySlotPilot:true,ordinaryPracticeSlotPilot:true,reviewSlotPilot:true,languageSlotPilot:true,singleStudentDaily:true,recoveryReservations:r}
for(let j=0;j<365;j++){
 const day=state.today=dayAt(j),v2=buildYear8DailyV2(state,getCatalog,{},r),plan=buildDailyV3(state,v2,undefined,opts)
 assert.equal(plan.length,11)
 const today=[],ids=new Set(),families=new Set()
 for(const t of plan){
  if(t.supplyBlocked)report.blocked.push([day,t.id])
  if(!t.mixedDailySections)continue
  assert.equal(mixedDailyParts(t,day).length,t.mixedDailySections.length)
  for(const p of t.mixedDailySections){
   assert.equal(p.slots.length,p.target)
   if(t.id.startsWith('y8-mastery'))assert.equal(new Set(p.slots.map(x=>x.family)).size,p.target)
   for(const z of p.slots){
    const id=z.questionId
    if(ids.has(id)||families.has(z.family))report.overlap.push([day,t.id,id,z.family])
    ids.add(id);families.add(z.family)
    if(index.has(id)){
     assert.ok(allow.includes(t.id)&&opts.registerLearning[z.topicId]===true)
     report.selections[t.id]=(report.selections[t.id]||0)+1
     report.examples[id]??={day,task:t}
    }
    today.push({day,questionId:id,subject:p.subject,year:p.year,topicId:z.topicId,conceptId:z.conceptId,dailyTaskId:t.id,formal:true,at:day+'T10:00:00Z',attemptId:day+':'+today.length})
   }
  }
 }
 for(const x of today){
  const id=x.questionId
  x.correct=(ids.size+j+id.length)%7!==0
  if(x.correct)state.seenCorrect[id]=(state.seenCorrect[id]||0)+1
  state.seenTotal[id]=(state.seenTotal[id]||0)+1
  state.reviews[id]={wrong:!x.correct,due:dayAt(j+(x.correct?7:2))}
 }
 state.formalAttemptLog=state.formalAttemptLog.slice(-630).concat(today)
 state.dailyLog[day]={date:day,tasks:plan};delete state.dailyLog[dayAt(j-28)]
}
console.log(variant,report.scope,report.selections,report.blocked.length,report.overlap.length,Object.keys(report.examples).length)
fs.writeFileSync('annual-'+variant+'.json',JSON.stringify(report))

