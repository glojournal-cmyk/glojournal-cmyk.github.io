import assert from 'node:assert/strict'
import test from 'node:test'
import {fixture} from './continuity-fixture.mjs'
for(const mode of ['throw','silent'])test('H1 deadline settles once even when abort is '+mode,async()=>{
 const {c,boot,KEY,counts,timers,late,rows}=fixture(9,mode)
 const outcome=c.__luxPrimaryProgressCodec.ready.then(()=> 'accepted',e=>e.message)
 await new Promise(r=>setImmediate(r))
 const timeout=[...timers.values()].find(x=>x.t===30000);assert.ok(timeout)
 timeout.cb()
 const value=await Promise.race([outcome,new Promise(r=>setImmediate(()=>r('PENDING')))])
 assert.match(value,/timed out/);late()
 assert.equal(counts.writes,0);assert.equal(counts.closed,1)
 assert.equal(await outcome,value)
 const next=boot('ok');await next.__luxPrimaryProgressCodec.ready
 assert.deepEqual(JSON.parse(next.localStorage.getItem(KEY)).state.formalAttemptLog,rows.map(r=>r.entry))
 assert.equal(counts.writes,0)
})
test('H1 identical prefix: protect tail, archive, rewards, and non-prefix order',async()=>{
 const {c,KEY,boot}=fixture(7,'ok',2);await c.__luxPrimaryProgressCodec.ready
 const save=v=>c.localStorage.setItem(KEY,JSON.stringify(v))
 const original=JSON.parse(c.localStorage.getItem(KEY))
 original.state.xp++;save(original)
 const verified=JSON.stringify(original)
 for(const mutate of [
   s=>s.formalAttemptLog[1].correct=!s.formalAttemptLog[1].correct,
   s=>s.formalAttemptLog.at(-1).correct=!s.formalAttemptLog.at(-1).correct,
   s=>s.formalAttemptLog.push({...s.formalAttemptLog[0]}),
   s=>s.formalAttemptLog.pop(),s=>s.xp--,s=>s.medals=[]
 ]){
  const x=JSON.parse(verified);mutate(x.state)
  assert.throws(()=>save(x));assert.equal(c.localStorage.getItem(KEY),verified)
 }
 const x=JSON.parse(verified);x.state.formalAttemptLog.reverse();save(x)
 const reopened=boot('ok');await reopened.__luxPrimaryProgressCodec.ready
 assert.equal(reopened.localStorage.getItem(KEY),JSON.stringify(x))
})

test('stale shell cannot read or replace primary or safety copy',async()=>{
 const {default:vm}=await import('node:vm')
 const {readFileSync}=await import('node:fs')
 let writes=0
 class Storage{getItem(){return 'sentinel'}setItem(){writes++}removeItem(){writes++}clear(){writes++}}
 const ctx=vm.createContext({Storage,localStorage:new Storage(),TextEncoder,TextDecoder,DOMException,
  document:{addEventListener(){},currentScript:{src:'https://local.invalid/archive.js?runtime=stale'}},URL})
 vm.runInContext(readFileSync(new URL('../assets/primary-progress-compact-20261226.js',import.meta.url),'utf8'),ctx)
 await assert.rejects(ctx.__luxPrimaryProgressCodec.ready,/Incompatible/)
 for(const key of ['lux-scholar-garden-v1','lux-scholar-garden-v1-compact-safety-v1']){
  assert.throws(()=>ctx.localStorage.getItem(key))
  assert.throws(()=>ctx.localStorage.setItem(key,'replacement'))
  assert.throws(()=>ctx.localStorage.removeItem(key))
 }
 assert.throws(()=>ctx.localStorage.clear());assert.equal(writes,0)
})
test('index groups ordinary and Recovery by assignment and preserves evidence order',async()=>{
 const {historyForTask,recoveryHistory}=await import('../assets/formal-history-date-index-20261228.js')
 const d='2026-12-31',task='y8-standard-a'
 const one={day:d,dailyTaskId:task},two={day:'2027-01-01',recoveryFor:d,dailyTaskId:task}
 const foreign={...two,dailyTaskId:'y8-standard-b'}
 const other={...two,recoveryFor:'2026-12-30'}
 const list=[one,two,foreign,other]
 assert.deepEqual(historyForTask(list,d,task),[one])
 assert.deepEqual(historyForTask(list,d,task,true),[two])
 assert.deepEqual(historyForTask(list,two.day,task),[])
 assert.deepEqual(recoveryHistory(list),[two,foreign,other])
 assert.deepEqual(historyForTask([...list,one],d,task),[one,one])
})
