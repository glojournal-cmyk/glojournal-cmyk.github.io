// Run from staged directory via node .../simulate.mjs ../app .
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const [old,trial]=process.argv.slice(2)
const get=(root,f)=>import(pathToFileURL(path.resolve(root,f)))
const {curriculum,dayAt,vocabularyPool}=await get(old,'qa-reports/p1-academic-performance/audit-data.mjs')
const {getCatalog}=curriculum(),{selectDailyVocabulary}=await get(old,'assets/daily-vocab-20261003.js')
const vocab=['french','latin'].map(s=>vocabularyPool(s).args)
async function vocabTrial(root,enabled){
const {selectDailyVocabulary}=await get(root,"assets/daily-vocab-20261003.js")
const vh={latin:[],french:[]},vv=[]
for(let d=0;d<365;d++){
 const day=dayAt(d),draw=[]
 for(const args of vocab){
  let s=args.subject
  for(const q of selectDailyVocabulary({...args,approvedVariantRotation:enabled&&s==="latin",day,seed:day+':daily:'+s,formalAttemptLog:vh[s]})){
   draw.push([s,q.id,q._vocabConcept.replace(/-y[89]-/,'-')])
   vh[s].push({subject:s,day,at:day+'T10:00:00.000Z',formal:true,dailyVocab:s,dailyTaskId:s+'-vocab',questionId:q.id,vocabConcept:q._vocabConcept,correct:(d+q.id.length)%7!==0})
  }
 }
 vv.push(draw)
}

return vv}
let fixtures={},newIds=new Set((await get(trial,'assets/guided-index.js')).guided.map(r=>r[0]))
let hist={},stats={},logs={},mixed={},lexical={}
for(let [tag,root] of [['candidate',trial]]){

const {buildYear8DailyV2}=await get(root,'assets/year8-daily-v2-20261018.js')
const {buildDailyV3}=await get(root,'assets/daily-tasks-v3-20261122.js')
const {mixedDailyParts}=await get(root,'assets/daily-subject-scope-20261230.js')
const {assignment,rotationStart}=await get(root,'assets/math-study/higher-daily-20261125.js')
const info=JSON.parse(fs.readFileSync(path.resolve(root,'qa-staging/maths-academic-gate-20261129/formal-approval-20261202.json')))
const math=new Map(info.items.map(x=>[x.revisionId,x]))
for(const q of (await get(root,'assets/math-study/final-answer-cards.js')).cards)math.set(q.id,{dailyEligible:true,topicId:q.topic,conceptFamilyId:q.id})
let state={year:9,dailyLog:{},daily:[],topicStats:{},formalAttemptLog:[],seenCorrect:{},seenTotal:{},reviews:{}}
const r={ready:true,topics:new Set(),ids:new Set(),concepts:new Set(),vocab:new Set()}
const opts={registerLearning:JSON.parse(fs.readFileSync("taught.json")),ordinarySlotPilot:true,ordinaryPracticeSlotPilot:true,reviewSlotPilot:true,languageSlotPilot:true,singleStudentDaily:true,recoveryReservations:r}
mixed[tag]={};let h=hist[tag]={},m=stats[tag]=[],seq=logs[tag]=[]
const lastMath=new Map()
const annual=JSON.parse(fs.readFileSync("simresult.json")).hist.candidate
const scoped=(await get(root,"assets/guided-index.js")).guided; const missing=new Set(scoped.filter(([k,s,y,t])=>!annual[k]&&(y===8||opts.registerLearning[t]===true)).map(row=>row[0]))
// Stress only: full exposure of other families, not a claim about student history.
const families=new Set((await get(root,'assets/guided-index.js')).guided.filter(row=>missing.has(row[0])).map(row=>row[4]))
state.seenTotal=Object.fromEntries(Object.entries(annual).map(([k,z])=>[k,families.has(z.c)?1:16]))
for(let j=0;j<60&&missing.size;j++){
 const day=state.today=dayAt(j)
 state.reviews=Object.fromEntries([...missing].map(k=>[k,{wrong:true,due:day}]))
 const v2=buildYear8DailyV2(state,getCatalog,{},r)
 const plan=buildDailyV3(state,v2,undefined,opts)
 assert.equal(plan.length,11)
 for(const t of plan)for(const p of t.mixedDailySections||[])for(const slot of p.slots){
  const k=slot.questionId
  if(missing.delete(k)){fixtures[k]=[day,t.id];state.seenTotal[k]=16}
 }
}
// Independent snapshots. Isolate competing variants for any residual ID.
for(const id of [...missing]){
 const [,sub,y,tp,c]=(await get(root,'assets/guided-index.js')).guided.find(row=>row[0]===id)
 const {expandedScope}=await get(root,'assets/selection.js')
 const {version}=await get(root,'assets/policy.js')
 const {subjectDailyEntry}=await get(root,'assets/daily-subject-scope-20261230.js')
 const entry=expandedScope(subjectDailyEntry(sub,y,'standard'),'standard',version)
 state.seenTotal={}
 for(const g of entry.concepts)for(const k of g.ids)state.seenTotal[k]=k===id?0:g.conceptId===c?1:20
 for(let j=0;j<45&&missing.has(id);j++){
  const day=state.today=dayAt(j)
  state.reviews={[id]:{wrong:true,due:day}}
  const plan=buildDailyV3(state,buildYear8DailyV2(state,getCatalog,{},r),undefined,opts)
  assert.equal(plan.length,11)
  for(const t of plan)for(const p of t.mixedDailySections||[])if(p.slots.some(z=>z.questionId===id)){
    fixtures[id]=[day,t.id,'isolated'];missing.delete(id)
  }
 }
}
console.log('additional synthetic draws',Object.keys(fixtures).length,[...missing])
fs.writeFileSync('review-draws.json',JSON.stringify(fixtures))
}
