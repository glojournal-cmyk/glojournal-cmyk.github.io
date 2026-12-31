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
   let root=index===1&&runtime===2?path.resolve(process.env.ROLLBACK):roots[index===0?0:runtime],url=new URL(req.url,'http://localhost')
   if(index===1&&url.pathname==='/lab')return res.writeHead(200,{'Content-Type':'text/html'}).end('<title>Isolated synthetic receiver</title>')
   if(index===1&&['/kernel.mjs','/frozen-kernel.mjs','/confirm.mjs'].includes(url.pathname))return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(new URL('.'+url.pathname,import.meta.url)))
 
   if(index===0&&archive&&req.headers['sec-fetch-dest']!=='script'&&(req.headers.accept||'').includes('text/html'))
    return res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'}).end(fs.readFileSync(new URL('./archive.html',import.meta.url)))
   let file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(fs.statSync(file,{throwIfNoEntry:false})?.isDirectory())file=path.join(file,'index.html')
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
   const c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'})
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
  const diffs=[]
  function difference(a,b,path){
    if(JSON.stringify(a)===JSON.stringify(b)||diffs.length>20)return
    if(!a||!b||typeof a!=='object'||typeof b!=='object'){diffs.push([path,typeof a,typeof b]);return}
    const n=diffs.length
    for(const k of new Set([...Object.keys(a),...Object.keys(b)]))difference(a[k],b[k],path+'.'+k)
    if(n===diffs.length)diffs.push([path,'key order'])
  }
  difference(JSON.parse(exported),JSON.parse(finalCheck),'snapshot')
  console.log('source field differences',JSON.stringify(diffs))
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
  v.on('console',msg=>console.log('gate',msg.text().slice(0,130)))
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
  const target=await open(c,dest)
  const live=async p=>p.evaluate(async ()=>{
   const v=__luxPrimaryProgressCodec.release,store=__luxStore.getState()
   const j=await import('/assets/durable-study-evidence-20261018.js?runtime='+v)
   const {prepareLatest30DayExport}=await import('/assets/latest-30-day-export-20261023.js?runtime='+v)
   const file=JSON.parse(await prepareLatest30DayExport(()=>__luxStore.getState(),()=>__luxStore.getState().exportProgress()))
   const journal=await j.readProtectedFirstAnswers()
   return {journal,file,version:v}
  })
  const initial=await live(target)
  console.log('receiver',initial.version,initial.journal.length,initial.file.state.formalAttemptLog.length)
  assert.deepEqual(initial.file.state.formalAttemptLog,snapshot.state.formalAttemptLog)
  assert.deepEqual(initial.journal,snapshot.firstAnswerBackup.answers)
  const maths=initial.file.state.daily.find(t=>t.id==='maths-daily')
  assert.deepEqual(maths.approvedQuestionIds,snapshot.state.daily.find(t=>t.id===maths.id).approvedQuestionIds)
  await target.goto(dest+maths.href,{waitUntil:'networkidle'})
  const card=target.locator('article[data-question]:visible').first()
  await card.waitFor()
  const qid=await card.getAttribute('data-question')
  assert.equal(qid,maths.approvedQuestionIds[1])
  const pick=maths.approvedCorrectOptionByQuestion[qid]
  await card.locator('[data-choice="'+pick+'"]').tap()
  await target.locator('#next').tap()
  await target.goto(dest+'/',{waitUntil:'networkidle'})
  await target.waitForFunction(()=>window.__luxAppReady)
  const changed=await live(target)
  assert.equal(changed.journal.length,3)
  assert.equal(changed.journal.find(r=>r.questionId===qid&&!r.recoveryFor).selectedOptionId,pick)
  assert.equal(changed.journal.find(r=>r.attemptId===first.attemptId).correct,false)
  assert.equal(await v.evaluate(text=>k.compareSource(text),finalCheck),'unchanged')
  console.log('new work did not trigger foreign-source quarantine',changed.file.state.formalAttemptLog.length)
  console.log('physical format',await v.evaluate(()=>localStorage.getItem('lux-scholar-garden-v1').slice(0,17)));await v.evaluate(async g=>{try{await k.checkpoint(g)}catch(e){console.error('checkpoint',e.message)}},g)
  await target.close()
  if(process.env.ROLLBACK){
   runtime=2
   const rb=await open(c,dest),old=await live(rb)
   assert.notEqual(old.version,changed.version)
   assert.deepEqual(old.journal,changed.journal)
   assert.deepEqual(old.file.state.formalAttemptLog,changed.file.state.formalAttemptLog)
   assert.equal(old.file.state.xp,changed.file.state.xp)
   assert.deepEqual(old.file.petCompanion,changed.file.petCompanion)
   const pinned=await rb.evaluate(async r=>{
    const j=await import('/assets/durable-study-evidence-20261018.js?runtime='+__luxPrimaryProgressCodec.release)
    return j.saveFirstMathsAnswer({...r,selectedOptionId:r.selectedOptionId==='A'?'B':'A',correct:true})
   },first)
   assert.equal(pinned.selectedOptionId,first.selectedOptionId)
   await rb.close();runtime=1
   const again=await open(c,dest)
   assert.deepEqual((await live(again)).journal,changed.journal)
   await again.close()
   console.log('app rollback and forward',old.version,changed.version)
  }
  await c.setOffline(true)
  await page.evaluate(()=>__luxStore.getState().award('practice_first_correct',{detail:'legacy'}))
  await c.setOffline(false)
  const late=await snapshotSource()
  assert.equal(JSON.parse(late).state.xp,9104)
  assert.equal(await v.evaluate(text=>k.compareSource(text),late),'quarantine')
  const preserved=await v.evaluate(()=>k.review())
  assert.equal(preserved.original,exported);assert.equal(preserved.source,late)
  assert.deepEqual(JSON.parse(preserved.destination).rows,changed.journal)
  console.log('PASS real Home, Maths, export, destination progress and late divergence',engine.name())
 }finally{await b.close()}
}
