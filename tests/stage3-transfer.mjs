// Do not run against a student origin. Every context is new; no clear/reset.
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const origin=process.env.QA_BASE_URL
assert.equal(new URL(origin).hostname,'127.0.0.1')
const day='2027-01-05',key='lux-scholar-garden-v1',wallet='lux-pet-companion-v1'
const count=20000
for(const engine of [chromium,webkit]){
 const b=await engine.launch(engine===chromium&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{})
 try{
  async function context(){
   const c=await b.newContext({timezoneId:'Europe/London',serviceWorkers:'block'})
   await c.route('**/*',r=>r.request().url()===origin+'/__stage3'?r.fulfill({contentType:'text/html',body:'<title>Test</title>'}):r.request().url().startsWith(origin+'/')?r.continue():r.abort())
   await c.routeWebSocket('**/*',s=>s.close());return c
  }
  async function open(c){
   const p=await c.newPage();p.setDefaultTimeout(60000)
   await p.clock.setFixedTime(new Date(day+'T13:00Z'))
   await p.goto(origin+'/',{waitUntil:'networkidle'})
   await p.waitForFunction(d=>window.__luxAppReady&&__luxStore.getState().today===d&&__luxStore.getState().daily?.length===11,day)
   await p.waitForTimeout(1200);return p
  }
  const c=await context(),page=await open(c)
  const data=await page.evaluate(async({day,count,wallet})=>{
   const v=window.__luxPrimaryProgressCodec.release
   const m=await import('/assets/math-study/higher-daily-20261125.js?runtime='+v)
   const [id,k]=m.assignment(day)[0]
   const first=m.dailyAnswer(day,id,k==='A'?'B':'A')
   first.attemptId=['maths-daily',day,id].join(':')
   const history=Array.from({length:count},(_,i)=>({attemptId:'e'+i,questionId:'q'+i,correct:i%3!==0,day:'2026-11-30',dailyTaskId:'y8-standard-a',at:'2026-11-30T12:00:00.000Z',subject:'biology',formal:true}))
   const state=__luxStore.getState(),record=JSON.parse(state.exportProgress())
   record.state.xp=9100;record.state.formalAttemptLog=[...history,first]
   record.petCompanion={species:'inkling',masteryPoints:67}
   record.assessmentProgress={results:[{subject:'biology',score:90}]}
   record.mathsDrafts={test:'x² + 2'}
   return JSON.stringify(record)
  },{day,count,wallet})
  const put=(p,text)=>p.evaluate(t=>__luxStore.getState().importProgress(t),text)
  const inspect=p=>p.evaluate(async({key,wallet,day})=>{
   await __luxPrimaryProgressCodec.ready;const r=JSON.parse(localStorage.getItem(key)).state,h=r.formalAttemptLog
   const v=__luxPrimaryProgressCodec.release
   const m=await import('/assets/formal-history-date-index-20261228.js?runtime='+v)
   const first=m.historyForTask(h,day,'maths-daily')
   return [h.length,new Set(h.map(e=>e.attemptId)).size,r.xp,JSON.parse(localStorage.getItem(wallet)).masteryPoints,
    JSON.parse(localStorage.getItem('lux-assessment-v1')).results[0].score,JSON.parse(localStorage.getItem('lux-maths-draft-v1')).test,
    first.length,first[0].correct,first[0].attemptId,first[0].selectedOptionId,r.daily.map(t=>[t.id,t.target,t.progress,!!t.done])]
  },{key,wallet,day})
  const firstSave=await put(page,data);assert.ok(firstSave.ok,firstSave.error)
  await page.evaluate(()=>__luxPrimaryProgressCodec.archiveNow())
  const before=await inspect(page)
  assert.deepEqual(before.slice(0,8),[count+1,count+1,9100,67,90,'x² + 2',1,false])
  const exported=await page.evaluate(async()=>{
   const v=__luxPrimaryProgressCodec.release
   const {prepareLatest30DayExport}=await import('/assets/latest-30-day-export-20261023.js?runtime='+v)
   const get=()=>__luxStore.getState(),base=()=>get().exportProgress()
   const full=JSON.parse(await prepareLatest30DayExport(get,base))
   const compact=JSON.parse(await prepareLatest30DayExport(get,base,{compact:true}))
   if(JSON.stringify(full)!==JSON.stringify(compact))throw Error('Compact and full export differ')
   return JSON.stringify(full)
  })
  const snapshot=JSON.parse(exported)
  assert.equal(snapshot.state.formalAttemptLog.length,count+1)
  assert.equal(snapshot.firstAnswerBackup.answers.filter(a=>a.attemptId===before[8]).length,1)
  const d=await context(),target=await open(d),stale=await open(d)
  await stale.evaluate(async day=>{
   const m=await import('/assets/formal-history-date-index-20261228.js?runtime='+__luxPrimaryProgressCodec.release)
   m.historyForTask(__luxStore.getState().formalAttemptLog||[],day,'maths-daily')
  },day)
  // In a fresh synthetic receiver, change a real display preference
  // during the first archive write. No saved history may be replaced.
  await target.evaluate(()=>{
    const tx=IDBDatabase.prototype.transaction
    IDBDatabase.prototype.transaction=function(...args){
      const t=tx.apply(this,args)
      if(this.name==='lux-scholar-formal-history-v1'&&t.mode==='readwrite'&&!window.changedOnce){
        window.changedOnce=true
        const key='lux-scholar-garden-v1'
        window.wantSound=!__luxStore.getState().sound
        __luxStore.setState({sound:window.wantSound})
        window.soundPublished=JSON.parse(localStorage.getItem(key)).state.sound===window.wantSound
      }
      return t
    }
  })
  const restored=await put(target,exported);assert.ok(restored.ok,restored.error)
  // The importing receiver must not silently defer compaction until the
  // stale tab happens to reload or an explicit second flush runs.
  const initialPhysical=await target.evaluate(()=>__luxPrimaryProgressCodec.archiveInfo().archived)
  console.log('RECEIVER_ARCHIVED',engine.name(),initialPhysical)
  assert.ok(initialPhysical>0)
  assert.deepEqual(await target.evaluate(key=>[window.changedOnce,window.soundPublished,
    JSON.parse(localStorage.getItem(key)).state.sound===window.wantSound],key),[true,true,true])
  assert.deepEqual(await inspect(target),before)
  assert.equal(await stale.evaluate(key=>{try{localStorage.setItem(key,localStorage.getItem(key));return false}catch{return true}},key),true)
  assert.deepEqual(await inspect(stale),before)
  await stale.reload({waitUntil:'networkidle'});assert.deepEqual(await inspect(stale),before)
  const exact=await stale.evaluate(key=>JSON.parse(localStorage.getItem(key)).state.formalAttemptLog,key)
  assert.deepEqual(exact,snapshot.state.formalAttemptLog)
  const bad=JSON.parse(exported);bad.state.formalAttemptLog.at(-1).correct=true
  assert.equal((await put(target,JSON.stringify(bad))).ok,false)
  assert.deepEqual(await inspect(target),before)
  await target.evaluate(()=>__luxPrimaryProgressCodec.archiveNow())
  const physical=await target.evaluate(()=>__luxPrimaryProgressCodec.archiveInfo().archived)
  assert.ok(physical>0)
  if(process.env.QA_ROLLBACK_CODEC){
   const old=await d.newPage();await old.goto(origin+'/__stage3')
   await old.addScriptTag({content:fs.readFileSync(process.env.QA_ROLLBACK_CODEC,'utf8')})
   const bytes=await old.evaluate(async({key,wallet})=>{await __luxPrimaryProgressCodec.ready;const record=JSON.parse(localStorage.getItem(key)).state;return [record.formalAttemptLog,record.xp,JSON.parse(localStorage.getItem(wallet)).masteryPoints,__luxPrimaryProgressCodec.release]}, {key,wallet})
   assert.deepEqual(bytes,[exact,9100,67,'a147202612310002'])
  }
  console.log('ROUNDTRIP',engine.name(),count+1,physical,before.slice(2,8),!!process.env.QA_ROLLBACK_CODEC)
 }finally{await b.close()}
}
