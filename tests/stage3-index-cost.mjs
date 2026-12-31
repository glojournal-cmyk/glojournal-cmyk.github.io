import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {fixture} from './continuity-fixture.mjs'
const median=x=>x.sort((a,b)=>a-b)[x.length>>1]
for(const n of [3000,5000,10000,15000,20000]){
const rows=fixture(n).rows.map(r=>r.entry)
const saved={attemptId:'first',questionId:'q1',slotId:'q1',dailyTaskId:'y8-standard-b',day:'2026-12-08',at:'2026-12-08T12:00:00Z',correct:false}
for(const variant of [process.env.QA_BASELINE_ROOT,'.'].filter(Boolean)){
 const {historyForTask,appendIndexed}=await import((await import('node:url')).pathToFileURL((await import('node:path')).resolve(variant,'assets/formal-history-date-index-20261228.js')).href)
 const a=[],b=[],c=[]
 for(let i=0;i<13;i++){
  const h=rows.slice(),start=performance.now()
  historyForTask(h,saved.day,saved.dailyTaskId)
  const cold=performance.now()
  const next=appendIndexed?appendIndexed(h,[saved],true):[...h,saved].sort((x,y)=>x.at.localeCompare(y.at))
  const result=historyForTask(next,saved.day,saved.dailyTaskId)
  const t=performance.now()
  let hits=0;for(let j=0;j<20000;j++)hits+=historyForTask(next,saved.day,saved.dailyTaskId).length
  const t2=performance.now()
  assert.equal(hits,20000);assert.deepEqual(result,[saved])
  if(i>=2){a.push(cold-start);b.push(t-cold);c.push((t2-t)/20)}
 }
 console.log(n,variant,...[a,b,c].map(arr=>median(arr).toFixed(4)))
}
}
