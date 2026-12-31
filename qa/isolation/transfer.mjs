// Do not run against a student origin. Every context is new; no clear/reset.
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
const roots=[path.resolve(process.env.LEGACY||'app'),path.resolve(process.env.TRIAL||'gamma')]
let runtime=1
async function start(index){
 const srv=http.createServer((req,res)=>{
   let root=roots[index===0?0:runtime],url=new URL(req.url,'http://localhost')
   const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)))
   if(!file.startsWith(root+'/')||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end()
   const type={'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.woff2':'font/woff2','.webp':'image/webp'}
   res.writeHead(200,{'Content-Type':type[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'})
   res.end(fs.readFileSync(file))
 })
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));srv.unref()
 return 'http://127.0.0.1:'+srv.address().port
}
const origin=await start(0),dest=await start(1)
assert.notEqual(origin,dest)
assert.equal(new URL(origin).hostname,'127.0.0.1')
const day='2027-01-05',key='lux-scholar-garden-v1',wallet='lux-pet-companion-v1'
const count=3000
for(const engine of [process.argv[2]==="webkit"?webkit:chromium]){
 const b=await engine.launch(engine===chromium&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{executablePath:process.env.QA_WEBKIT})
 try{
  async function context(){
   const c=await b.newContext({timezoneId:'Europe/London',serviceWorkers:'block'})
   await c.route('**/*',r=>r.request().url()===origin+'/__stage3'?r.fulfill({contentType:'text/html',body:'<title>Test</title>'}):[origin,dest].includes(new URL(r.request().url()).origin)?r.continue():r.abort())
   await c.routeWebSocket('**/*',s=>s.close());return c
  }
  async function open(c,base=origin){
   const p=await c.newPage();p.setDefaultTimeout(60000)
   await p.clock.setFixedTime(new Date(day+'T13:00Z'))
   await p.goto(base+'/',{waitUntil:'networkidle'})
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
  console.log('SOURCE',engine.name(),before.slice(0,8))
  const d=c,target=await open(d,dest),stale=await open(d,dest)
  assert.equal(await target.evaluate(()=>__luxStore.getState().formalAttemptLog?.length||0),0)
  console.log('EMPTY destination')
  await stale.evaluate(async day=>{
   const m=await import('/assets/formal-history-date-index-20261228.js?runtime='+__luxPrimaryProgressCodec.release)
   m.historyForTask(__luxStore.getState().formalAttemptLog||[],day,'maths-daily')
  },day)
  const restored=await put(target,exported);assert.ok(restored.ok,restored.error)
  assert.deepEqual(await inspect(target),before)
  assert.equal(await stale.evaluate(key=>{try{localStorage.setItem(key,localStorage.getItem(key));return false}catch{return true}},key),true)
  assert.deepEqual(await inspect(stale),before)
  await stale.reload({waitUntil:'networkidle'});assert.deepEqual(await inspect(stale),before)
  const exact=await stale.evaluate(key=>JSON.parse(localStorage.getItem(key)).state.formalAttemptLog,key)
  assert.deepEqual(exact,snapshot.state.formalAttemptLog)
  console.log('transfer verified, all rows match')
  const bad=JSON.parse(exported);bad.state.formalAttemptLog.at(-1).correct=true
  assert.equal((await put(target,JSON.stringify(bad))).ok,false)
  assert.deepEqual(await inspect(target),before)

  console.log('tamper rejected')
  await page.evaluate(()=>__luxStore.getState().award('practice_first_correct',{detail:'synthetic-source'}))
  await page.waitForTimeout(900)
  const diverged=await inspect(page)
  assert.equal(diverged[2],9104)
  assert.deepEqual(await inspect(stale),before)
  console.log('legacy XP isolated',diverged[2],before[2])
  await stale.evaluate(()=>__luxStore.getState().award('practice_first_correct',{detail:'synthetic-target'}))
  await stale.waitForTimeout(900)
  await stale.evaluate(()=>__luxStore.getState().award('practice_first_correct',{detail:'synthetic-target2'}))
  await stale.waitForTimeout(900)
  const changed=await inspect(stale)
  assert.equal(changed[2],9108);assert.deepEqual(await inspect(page),diverged)
  console.log('both sides diverged: do not import')
  await stale.close();await target.close()
  runtime=0
  const prior=await open(c,dest)
  assert.deepEqual(await inspect(prior),changed)
  await prior.close()
  runtime=1
  const back=await open(c,dest)
  assert.deepEqual(await inspect(back),changed)
  console.log('PASS pre-v2 code switch, NOT schema rollback',engine.name())
 }finally{await b.close()}
}
