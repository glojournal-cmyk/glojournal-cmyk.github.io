// Run from staged directory via node .../simulate.mjs ../app .
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const [old,trial]=process.argv.slice(2)
const get=(root,f)=>import(pathToFileURL(path.resolve(root,f)))
const {curriculum,dayAt,vocabularyPool}=await get(old,'qa-reports/p1-academic-performance/audit-data.mjs')
const {getCatalog,banks}=curriculum(),{selectDailyVocabulary}=await get(old,'assets/daily-vocab-20261003.js')
const vocab=['french','latin'].map(s=>vocabularyPool(s).args)
const difficulty={}
for(let [t,qs] of banks)for(let q of qs)difficulty[q.id]=q.difficulty??null
for(let [s,y,t,i,id] of JSON.parse(fs.readFileSync(path.resolve(trial,'admission.json'))))if(t.startsWith('bankopen'))for(let q of JSON.parse(fs.readFileSync(path.resolve(trial,'content/topics/'+t+'.json'))).questions)difficulty[q.id]=q.difficulty
fs.writeFileSync('difficulty.json',JSON.stringify(difficulty))
const driver=process.argv[4]||'a157',audit=[], snapshots=[],vocabHistory=[]
async function vocabTrial(root,enabled){
const {selectDailyVocabulary}=await get(root,"assets/daily-vocab-20261003.js")
const vh={latin:[],french:[]},vv=[]
for(let d=0;d<365;d++){
 const day=dayAt(d),draw=[]
 for(const args of vocab){
  let s=args.subject
  const key=d+':'+s
  const data=enabled===(driver==='candidate')?vh[s]:(vocabHistory[s]||[]).slice(0,d*30)
  for(const q of selectDailyVocabulary({...args,approvedVariantRotation:enabled&&s==="latin",day,seed:day+':daily:'+s,formalAttemptLog:data})){
   draw.push([s,q.id,q._vocabConcept.replace(/-y[89]-/,'-')])
   vh[s].push({subject:s,day,at:day+'T10:00:00.000Z',formal:true,dailyVocab:s,dailyTaskId:s+'-vocab',questionId:q.id,vocabConcept:q._vocabConcept,correct:(d+q.id.length)%7!==0})
  }
 }
 vv.push(draw)
}

if(enabled===(driver==='candidate'))Object.assign(vocabHistory,vh);return vv}
let fixtures={},newIds=new Set(),hooks=JSON.parse(fs.readFileSync(new URL('scope.json',import.meta.url)))
for(let k of [...hooks.math24,...hooks.science7,...Object.keys(hooks.biology25)])newIds.add(k)
for(let r of JSON.parse(fs.readFileSync(path.resolve(trial,'admission.json'))))newIds.add(r[4])
let hist={},stats={},logs={},mixed={},lexical={}
for(let [tag,root] of [['a157',old],['candidate',trial]].sort(([a])=>a===driver?-1:1)){
const vv=await vocabTrial(root,tag==='candidate');lexical[tag]={}
const {buildYear8DailyV2}=await get(root,'assets/year8-daily-v2-20261018.js')
const {buildDailyV3}=await get(root,'assets/daily-tasks-v3-20261122.js')
const {mixedDailyParts}=await get(root,'assets/daily-subject-scope-20261230.js')
const {assignment,rotationStart}=await get(root,'assets/math-study/higher-daily-20261125.js')
const info=JSON.parse(fs.readFileSync(path.resolve(root,'qa-staging/maths-academic-gate-20261129/formal-approval-20261202.json')))
const math=new Map(info.items.map(x=>[x.revisionId,x]))
let state={year:9,dailyLog:{},daily:[],topicStats:{},formalAttemptLog:[],seenCorrect:{},seenTotal:{},reviews:{}}
const r={ready:true,topics:new Set(),ids:new Set(),concepts:new Set(),vocab:new Set()}
const opts={ordinarySlotPilot:true,ordinaryPracticeSlotPilot:true,reviewSlotPilot:true,languageSlotPilot:true,singleStudentDaily:true,recoveryReservations:r}
mixed[tag]={};let h=hist[tag]={},m=stats[tag]=[],seq=logs[tag]=[]
const lastMath=new Map()
for(let j=0;j<365;j++){
 if(tag===driver)snapshots.push({...state,dailyLog:{...state.dailyLog},seenCorrect:{...state.seenCorrect},seenTotal:{...state.seenTotal},reviews:{...state.reviews}})
 else state=snapshots[j]
 let day=state.today=dayAt(j),v2=buildYear8DailyV2(state,getCatalog,{},r)
 let plan=buildDailyV3(state,v2,undefined,opts)
 assert.equal(plan.length,11);assert.equal(plan.reduce((n,t)=>n+t.target,0),175)
 let rows=[],used=new Set(),mstat={day,topics:0,dups:0,priority:0,parts:0,mathFamilies:0},cardStats=[]
 for(const t of plan){
  if(!t.mixedDailySections)continue
  assert.equal(mixedDailyParts(t,day).length,t.mixedDailySections.length)
  for(const p of t.mixedDailySections){
   mstat.parts++
   assert.equal(p.target,p.slots.length)
   const topics=new Set(p.slots.map(x=>x.topicId)).size
   cardStats.push([t.id,p.subject,p.year,topics]);mstat.topics+=topics
   if(t.id.startsWith('y8-mastery-'))assert.equal(new Set(p.slots.map(z=>z.family)).size,p.target)
   for(let slot of p.slots){
    let id=slot.questionId,rv=state.reviews[id],priority=t.id==='weakness-review'&&rv?.wrong||t.id==='due-review'&&rv?.due<=day
    if(priority)mstat.priority++
    if(used.has(id))mstat.dups++
    used.add(id)
    const rec=mixed[tag][id]??={s:p.subject,c:slot.family,tp:slot.topicId,days:[],priority:0}
    rec.days.push(j+1);if(priority)rec.priority++
    rows.push([id,p.subject,slot.family,slot.topicId,t.id,!!priority])
   }
  }
 }
 assert.equal(mstat.parts,9)
 const hits=rows.map(([i,s,c,t,task,priority])=>[i,s,c,task,priority,!!state.reviews[i]?.wrong,!!(state.reviews[i]?.due<=day)])
 audit.push([tag,j,cardStats,hits])
 if(tag===driver)for(const [id] of used.entries()){
  let correct=(Object.keys(state.reviews).length+j+id.length)%7!==0
  if(correct)state.seenCorrect[id]=(state.seenCorrect[id]||0)+1
  state.seenTotal[id]=(state.seenTotal[id]||0)+1
  state.reviews[id]={wrong:!correct,due:dayAt(j+(correct?7:2))}
 }
 let card=plan.find(t=>t.id==='maths-daily')
 let list=assignment(day,rotationStart(day,card))
 assert.deepEqual(card.approvedQuestionIds,list.map(x=>x[0]))
 const topics=new Map(),families=new Set()
 for(let [id,key] of list){
  const item=math.get(id);assert.ok(item.dailyEligible);assert.equal(card.approvedCorrectOptionByQuestion[id],key)
  assert.ok(!lastMath.has(id)||j-lastMath.get(id)>=15);lastMath.set(id,j)
  topics.set(item.topicId,(topics.get(item.topicId)||0)+1);families.add(item.conceptFamilyId)
  rows.push([id,'maths',item.conceptFamilyId,item.topicId,card.id,false])
 }
 assert.equal(topics.size,5);assert.ok([...topics.values()].every(x=>x===2))
 mstat.mathFamilies=families.size
 if(tag==='candidate')assert.equal(families.size,10)
 for(let [s,id,c] of vv[j]){
  rows.push([id,s,c,'vocabulary',s+'-vocab',false])
  const variant=lexical[tag][id]??={s,c,days:[]}
  variant.days.push(j+1)
 }
 assert.equal(rows.length,175)
 for(let [id,s,c,tp,task,priority] of rows){
  let z=h[id]??={s,c,tp,days:[],priority:0}
  z.days.push(j+1);if(priority)z.priority++
  if(newIds.has(id)&&!fixtures[id])fixtures[id]={day,task:plan.find(t=>t.id===task)}
 }
 if(tag==='candidate'&&[0,29,89,179,364].includes(j)){
   let again=buildDailyV3({...state,daily:plan},v2,undefined,opts)
   assert.deepEqual(again.map(t=>t.mixedDailySections||t.approvedQuestionIds),plan.map(t=>t.mixedDailySections||t.approvedQuestionIds))
 }
 m.push(mstat);seq.push(cardStats)
 const recent=tag!==driver?[]:rows.filter(r=>r[3]!=='vocabulary'&&r[1]!=='maths').map(([id,subject,conceptId,topicId,dailyTaskId],n)=>({day,questionId:id,subject,conceptId,topicId,dailyTaskId,year:plan.find(t=>t.id===dailyTaskId)?.mixedDailySections?.find(p=>p.subject===subject)?.year,at:day+'T10:00:00.000Z',formal:true,correct:!state.reviews[id].wrong,attemptId:day+':'+n}))
 if(tag===driver)state.formalAttemptLog=state.formalAttemptLog.slice(-630).concat(recent)
 if(tag===driver){state.dailyLog[day]={date:day,tasks:plan};delete state.dailyLog[dayAt(j-28)]}
 if(j===364&&tag==='candidate')fs.writeFileSync('all.json',JSON.stringify(fixtures));if(j%90===0)console.log(tag,j,Object.keys(h).length,Object.keys(fixtures).length)
}
}
fs.writeFileSync('simresult.json',JSON.stringify({hist,stats,logs,mixed,lexical}))
fs.writeFileSync('examples.json',JSON.stringify(fixtures))
console.log('missing', [...newIds].filter(i=>!fixtures[i]))

fs.writeFileSync('paired.json',JSON.stringify(audit))
