// Do not run against a student origin. Every context is new; no clear/reset.
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
const roots=[path.resolve(process.env.LEGACY||'app'),path.resolve(process.env.TRIAL||'gamma')]
let runtime=1,archive=false
async function start(index){
 const srv=http.createServer((req,res)=>{
   let root=roots[index===0?0:runtime],url=new URL(req.url,'http://localhost')
   if(index===1&&url.pathname==='/lab')return res.writeHead(200,{'Content-Type':'text/html'}).end('<title>Isolated synthetic receiver</title>')
   if(index===1&&['/kernel.mjs','/frozen-kernel.mjs','/confirm.mjs'].includes(url.pathname))return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(new URL('.'+url.pathname,import.meta.url)))
   if(index===1&&!url.pathname.startsWith('/assets/'))return res.writeHead(404).end()
   if(index===0&&archive&&req.headers['sec-fetch-dest']!=='script'&&(req.headers.accept||'').includes('text/html'))
    return res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'}).end(fs.readFileSync(new URL('./archive.html',import.meta.url)))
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
   record.petCompanion={species:'inkling',masteryPoints:67,petLevels:{inkling:3},equipped:'synth-blue',mpLedger:{existing:{amount:67}}}
   const date='2027-01-04',task=m.releasedMathsTask(date,[])
   record.state.dailyLog={...record.state.dailyLog,[date]:{date,tasks:[task]}}
   const memory=new Map(),storage={getItem:k=>memory.get(k)??null,setItem:(k,t)=>memory.set(k,t)}
   const mr=await import('/assets/math-study/higher-recovery-20261206.js')
   const input={state:record.state,storage,date,today:day,taskId:task.id,now:day+'T12:00:00Z'}
   const ready=mr.prepareMathsRecovery(input)
   if(!ready.eligible)throw Error(ready.reason)
   const [qid,choice]=ready.record.assignment[0]
   record.state.formalAttemptLog.push(mr.mathsRecoveryAnswer(input,qid,choice,input.now))
   const {exportV3RecoveryPlans}=await import('/assets/daily-v3-recovery-backup-20261206.js')
   record.v3RecoveryPlans=exportV3RecoveryPlans(storage)
   record.practiceDrafts={fixture:'unfinished'}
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
  assert.deepEqual(before.slice(0,8),[count+2,count+2,9100,67,90,'x² + 2',1,false])
  const snapshotSource=()=>page.evaluate(async()=>{
   const v=__luxPrimaryProgressCodec.release
   const {prepareLatest30DayExport}=await import('/assets/latest-30-day-export-20261023.js?runtime='+v)
   const get=()=>__luxStore.getState(),base=()=>get().exportProgress()
   const full=JSON.parse(await prepareLatest30DayExport(get,base))
   const compact=JSON.parse(await prepareLatest30DayExport(get,base,{compact:true}))
   if(JSON.stringify(full)!==JSON.stringify(compact))throw Error('Compact and full export differ')
   return JSON.stringify(full)
  })
  const exported=await snapshotSource();const snapshot=JSON.parse(exported)
  assert.equal(snapshot.state.formalAttemptLog.length,count+2)
  assert.equal(snapshot.firstAnswerBackup.answers.filter(a=>a.attemptId===before[8]).length,1)
  console.log('SOURCE',engine.name(),before.slice(0,8))
  const lab=async(base=dest,rollback=false)=>{
   const p=await c.newPage();await p.goto(base+'/lab')
   p.on('console',msg=>console.log('lab',msg.text().slice(0,100)))
   await p.evaluate(async rb=>{window.k=await import(rb?'/frozen-kernel.mjs':'/kernel.mjs')},rollback)
   return p
  }
  const t=await lab(),u=await lab()
  const g=await t.evaluate(text=>k.fingerprint(text),exported)
  const stage=(p,text=exported)=>p.evaluate(([text,src,g])=>k.stage(text,src,g),[text,origin,g])
  const finalCheck=await snapshotSource()
  const approval={parentConfirmed:true,oldStudyStopped:true,noPending:true,partitionInventoryComplete:true,source:origin,destination:dest,generation:g,finalCheck}
  const activate=(p,consent=approval)=>p.evaluate(([text,src,g,consent])=>k.activate(src,text,g,consent),[exported,origin,g,consent])
  await assert.rejects(stage(t,exported+' '),/source changed/)
  await stage(t)
  await assert.rejects(t.evaluate(g=>k.inspect(g),g))
  await t.close()
  for(const flag of ['parentConfirmed','oldStudyStopped','noPending','partitionInventoryComplete','source','destination','generation'])
   await assert.rejects(activate(u,{...approval,[flag]:false}),/not confirmed/)
  const moved=JSON.parse(exported);moved.state.xp+=1
  await assert.rejects(activate(u,{...approval,finalCheck:JSON.stringify(moved)}),/changed after export/)
  const reordered=JSON.parse(exported)
  reordered.state.formalAttemptLog.reverse()
  await assert.rejects(activate(u,{...approval,finalCheck:JSON.stringify(reordered)}),/changed after export/)
  const oldmod=await lab(dest,true)
  await assert.rejects(activate(oldmod),/not resumable/)
  await oldmod.close()
  await u.evaluate(async args=>(await import('/confirm.mjs')).reviewTransfer(...args),[origin,exported,finalCheck])
  const proceed=u.getByRole('button')
  assert.equal(await proceed.isDisabled(),true)
  assert.ok((await u.locator('body').innerText()).includes('3002 筆作答'))
  for(let n=0;n<4;n++){
   await u.getByRole('checkbox').nth(n).check()
   assert.equal(await proceed.isEnabled(),n===3)
  }
  await proceed.click()
  await u.waitForFunction(()=>document.querySelector('[role=status]').textContent!=='待核對');console.log('form',await u.getByRole('status').textContent())
  assert.equal(await u.getByRole('status').textContent(),'已完成模擬切換')
  assert.equal(await proceed.isDisabled(),true)
  console.log('parent form exercised with synthetic acknowledgements')
  console.log('synthetic consent, identity, final export, old module fence verified')
  archive=true
  const notice=await c.newPage()
  for(const path of ['/','/study/french/practise','/maths/']){
   await notice.goto(origin+path)
   assert.equal(await notice.locator('h1').textContent(),'Study has moved.')
   assert.equal(await notice.locator('script,input,button,form').count(),0)
   assert.equal(await notice.evaluate(()=>typeof window.__luxStore),'undefined')
  }
  await notice.close()
  console.log('read-only notice: three fresh online navigation paths')
  const v=await lab()
  const check=p=>p.evaluate(g=>k.inspect(g),g)
  const [st,w,assess,draft]=await check(v)
  assert.deepEqual(st,snapshot.state)
  assert.deepEqual(w,snapshot.petCompanion);assert.deepEqual(assess,snapshot.assessmentProgress);assert.deepEqual(draft,snapshot.mathsDrafts)
  console.log('exact primary, wallet, assessment and drafts; resumed after staging')
  const first=snapshot.firstAnswerBackup.answers.find(r=>r.attemptId===before[8])
  const checkPlan=async p=>p.evaluate(async day=>{
   const {scoreMathsRecovery}=await import('/assets/math-study/higher-recovery-20261206.js')
   const state=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state
   const score=scoreMathsRecovery({state,date:'2027-01-04',today:day,storage:localStorage,now:day+'T13:00:00Z'})
   return [score.eligible,score.remainingItems?.length,state.formalAttemptLog.filter(r=>r.recoveryFor==='2027-01-04').length,JSON.parse(localStorage.getItem('lux-practice-drafts-v1')).fixture]
  },day)
  assert.deepEqual(await checkPlan(v),[true,9,1,'unfinished'])
  console.log('Recovery Jan 4: nine remaining; original plan and practice draft retained')
  const ctx=(p,r,local)=>p.evaluate(([r,g,local])=>k.persistFirst(r,{generation:g,allowed:a=>a.attemptId===r.attemptId,local}),[r,g,local])
  const alt=r=>({...r,correct:!r.correct,selectedOptionId:r.selectedOptionId==='A'?'B':'A'})
  assert.equal((await ctx(u,alt(first),true)).selectedOptionId,first.selectedOptionId)
  const more=await page.evaluate(async day=>{
   const m=await import('/assets/math-study/higher-daily-20261125.js')
   return m.assignment(day).slice(1).map(([id,key])=>({...m.dailyAnswer(day,id,key,new Date(day+'T13:00Z')),attemptId:'maths-daily:'+day+':'+id}))
  },day)
  const [a,other]=await Promise.all([ctx(u,more[0],true),ctx(v,alt(more[0]),false)])
  assert.deepEqual(a,other)
  const read=(p,r)=>p.evaluate(([id,g])=>k.readFirst(id,{generation:g}),[r.attemptId,g])
  const results=[]
  for(let n=1;n<=4;n++)results.push(await ctx(u,more[n],n%2===0))
  await v.evaluate(()=>localStorage.setItem('lux-marked-answer-fallback-v1','[]'))
  for(const r of [a,...results])assert.deepEqual(await read(v,r),r)
  console.log('imported answer immutable; contested winner; IDB/local receipts survive array replacement')
  const finish=(p,r,f)=>p.evaluate(([r,g,f])=>k.syntheticFinish(r,g,f),[r,g,f])
  const faults=['intent',key,wallet,'lost']
  for(const [n,r]of results.entries()){
   const worker=await lab()
   await assert.rejects(finish(worker,r,faults[n]),new RegExp(faults[n]))
   await worker.close()
   const [p0,w0]=await check(v)
   console.log("recovery",n,p0.xp,w0.masteryPoints,await v.evaluate(()=>!!localStorage.getItem("lux-projection-undo-v2")))
   assert.equal(p0.xp,9100+4*(n+(n===3)));assert.equal(w0.masteryPoints,67+2*(n+(n===3)))
   await Promise.all([finish(u,r),finish(v,r)])
   const [p1,w1]=await check(v);assert.equal(p1.xp,9100+4*(n+1));assert.equal(w1.masteryPoints,67+2*(n+1))
  }
  await stage(v);assert.equal(await activate(v),'already active')
  const [p2,w2]=await check(v)
  assert.equal(p2.xp,9116);assert.equal(w2.masteryPoints,75)
  console.log('4 synthetic effects applied exactly once; duplicate import idempotent')
  const bundle=await v.evaluate(g=>k.checkpoint(g),g)
  const seal=await v.evaluate(x=>k.fingerprint(x),bundle)
  const clean=await b.newContext({serviceWorkers:'block'})
  await clean.route('**/*',r=>new URL(r.request().url()).origin===dest?r.continue():r.abort())
  const fresh=await clean.newPage();await fresh.goto(dest+'/lab')
  await fresh.evaluate(async()=>{window.k=await import('/kernel.mjs')})
  const receive=(text,digest)=>fresh.evaluate(([s,d])=>k.receive(s,d),[text,digest])
  await assert.rejects(receive(bundle+' ',seal),/checkpoint mismatch/)
  const corrupt=JSON.parse(bundle),x=JSON.parse(corrupt.wallet);x.masteryPoints++;corrupt.wallet=JSON.stringify(x)
  const bad=JSON.stringify(corrupt)
  await assert.rejects(receive(bad,await v.evaluate(x=>k.fingerprint(x),bad)),/conflicting balances/)
  await receive(bundle,seal)
  assert.equal(await fresh.evaluate(g=>k.checkpoint(g),g),bundle)
  await assert.rejects(receive(bundle,seal),/occupied/)
  assert.deepEqual(await checkPlan(fresh),[true,9,1,'unfinished'])
  await clean.close()
  const rb=await lab(dest,true)
  for(const r of [a,...results])assert.deepEqual(await ctx(rb,alt(r),true),r)
  assert.equal(await finish(rb,results[0]),'replay')
  const additional=await ctx(rb,more[5],false)
  await rb.close()
  assert.deepEqual(await read(v,additional),additional)
  assert.deepEqual((await check(v)).slice(0,2),[p2,w2])
  console.log('PASS clean checkpoint roundtrip, balance conflict, compatible receipt rollback and forward read')
  const again=JSON.parse(exported);again.state.dailyLog=Object.fromEntries(Object.entries(again.state.dailyLog).reverse());again.exportedAt='2027-01-05T13:00:02.000Z'
  assert.equal(await v.evaluate(text=>k.compareSource(text),JSON.stringify(again)),'unchanged')
  const finalTarget=await v.evaluate(g=>k.checkpoint(g),g)
  await c.setOffline(true)
  await page.evaluate(()=>__luxStore.getState().award('practice_first_correct',{detail:'legacy'}))
  await page.waitForTimeout(900)
  assert.equal((await inspect(page))[2],9104)
  assert.deepEqual((await check(v)).slice(0,2),[p2,w2])
  await c.setOffline(false)
  const updated=await snapshotSource();assert.equal(JSON.parse(updated).state.xp,9104)
  assert.equal(await v.evaluate(text=>k.compareSource(text),updated),'quarantine')
  await assert.rejects(ctx(u,more[7],false),/inactive/)
  await assert.rejects(activate(v),/not resumable/)
  const readOnly=await lab()
  const records=await readOnly.evaluate(()=>k.review())
  assert.equal(records.original,exported)
  assert.equal(records.source,updated)
  assert.equal(records.destination,finalTarget)
  await assert.rejects(activate(readOnly),/not resumable/)
  await assert.rejects(ctx(readOnly,more[8],true),/inactive/)
  const oldReader=await lab(dest,true)
  await assert.rejects(ctx(oldReader,more[8],false),/inactive/)
  await assert.rejects(oldReader.evaluate(([text,d])=>k.receive(text,d),[bundle,seal]))
  assert.deepEqual(await readOnly.evaluate(()=>k.review()),records)
  console.log('PASS sealed original and both divergent histories preserved after reopen and rollback attempt')
  console.log('PASS late source change isolated; observed divergence blocked writes',engine.name())
 }finally{await b.close()}
}
