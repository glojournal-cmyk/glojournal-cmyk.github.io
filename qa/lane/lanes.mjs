import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const [base,trial,dir]=process.argv.slice(2)
const {vocabularyPool,dayAt}=await import(path.resolve(base,'qa-reports/p1-academic-performance/audit-data.mjs'))
const {selectDailyVocabulary:old}=await import(path.resolve(base,'assets/daily-vocab-20261003.js'))
const {selectDailyVocabulary:pick}=await import(path.resolve(trial,'assets/daily-vocab-20261003.js'))
const sim=JSON.parse(fs.readFileSync(path.resolve(dir,'paired.json'))).filter(x=>x[0]==='candidate')
assert.equal(sim.length,365)
for(const s of ['latin','french']){
 const {args}=vocabularyPool(s)
 let log=[],stats=[0,0,0],seen=stats.map(()=>new Set()),newLog=[]
 for(const [,d,sections,rows]of sim){
  const day=dayAt(d),siblingIds=new Set(rows.filter(r=>r[1]===s).map(r=>r[0]))
  const options={...args,day,seed:day+':daily:'+s,approvedVariantRotation:s==='latin',formalAttemptLog:log}
  const orig=old(options)
  if(d%60===0)assert.deepEqual(pick(options),orig)
  const all=[orig,pick({...options,siblingIds}),pick({...options,siblingIds,formalAttemptLog:newLog})]
  for(const [n,qs]of all.entries()){
   assert.equal(qs.length,30);assert.equal(new Set(qs.map(q=>q._vocabConcept)).size,30)
   for(const q of qs){
    stats[n]+=Number(siblingIds.has(q.id));seen[n].add(q.id)
    if(n!==1)(n===0?log:newLog).push({subject:s,day,at:day+'T10:00:00.000Z',formal:true,dailyVocab:s,dailyTaskId:s+'-vocab',questionId:q.id,vocabConcept:q._vocabConcept,correct:(d+q.id.length)%7!==0})
   }
  }
 }
 console.log(s,JSON.stringify({overlaps:stats,unique:seen.map(x=>x.size)}))
 assert.ok(stats[1]<=stats[0])
}
