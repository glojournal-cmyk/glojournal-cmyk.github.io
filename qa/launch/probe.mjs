import * as gateway from '../fixed/tools/garden-once/gateway.mjs'
import {stage,absent,remove} from '../delivery/tools/issue.mjs'
import {randomBytes,createHash} from 'node:crypto'
const {route:endpoint}=gateway
const sha='cc83b388a1763c130a757e55402a19432dee6cdb'
const host=gateway.origin
const live=process.env.LIVE==='yes'
const adapter=(await import('../delivery/api/receive.js')).default
if(live){
 const source=await fetch(host+'/source.json',{redirect:'error',cache:'no-store'})
 if(!source.ok||(await source.json()).source!==sha)throw Error('Deployment does not match')
}
console.log(live?'LIVE origin':'Staged package, real private storage, NOT live')
let grant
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
const count=3460
for(const engine of [process.argv[2]==="webkit"?webkit:chromium]){
 const b=await engine.launch({env:Object.fromEntries(Object.entries(process.env).filter(([k])=>!k.includes('TOKEN')))})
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
   const history=Array.from({length:count},(_,i)=>({attemptId:'e'+i,questionId:'q'+(i%2183),correct:i>=884,day:'2026-11-30',dailyTaskId:'y8-standard-a',at:'2026-11-30T12:00:00.000Z',subject:'biology',formal:true}))
   const state=__luxStore.getState(),record=JSON.parse(state.exportProgress())
   history[0].topicId='bio-synthetic-cells'
   history[1].topicId='bio-synthetic-cells'
   record.state.topicStats={'bio-synthetic-cells':{attempted:2,correct:1,accuracy:0.5,state:'practising',masteryV2:{stage:'learning',attempts:[]},errors:1,correctDays:['2026-11-30'],due:'2027-01-07'}}
   record.state.seenCorrect={q1:'2026-11-30'}
   record.state.reviews={q0:{stage:1,wrong:true,lastWrong:'2026-11-30',last:'2026-11-30',due:'2027-01-07',streak:0,topicId:'bio-synthetic-cells',subject:'biology'}}
   for(let j=1;j<954;j++)record.state.reviews['q'+j]={...record.state.reviews.q0,wrong:j<884}
   for(let j=1;j<104;j++)record.state.topicStats['bio-qa-'+j]=structuredClone(record.state.topicStats['bio-synthetic-cells'])
   record.state.skillStats=Object.fromEntries(Array.from({length:106},(_,j)=>['skill-'+j,{attempted:3,correct:1}]))
   record.state.xp=9100;record.state.formalAttemptLog=[...history,first]
   record.petCompanion={species:'inkling',masteryPoints:67,petLevels:{inkling:3},equipped:'synth-blue',mpLedger:{existing:{amount:67}}}
   const {st:catalog}=await import('/assets/index-BLVOhKhN.core.js?v=20261026-bio-year9-savefix2&saveverify=20261030-safe-retry3&modeguard=20261030-2&latinrecover=20261107a&scienceRecover=20261110a&frenchShopping=20261110a&nov10Fix=20261110c&assignfreeze=20261206b&runtime=a157202612310001')
   const {buildYear8DailyV2}=await import('/assets/year8-daily-v2-20261018.js')
   const {buildDailyV3,V3_APPROVED}=await import('/assets/daily-tasks-v3-20261122.js')
   const stateNext={...record.state,today:'2027-01-06',daily:[]}
   const legacy=buildYear8DailyV2(stateNext,catalog,{})
   const topic=legacy.find(t=>t.id==='y8-mastery-a').assignedTopic
   if(!topic)throw Error('missing baseline Mastery')
   delete record.state.topicStats['bio-qa-103']
   record.state.topicStats[topic]={attempted:24,correct:24,accuracy:1,state:'mastered',masteredAt:'2026-11-30',masteryV2:{stage:'mastered',attempts:[]}}
   const selected=buildYear8DailyV2(stateNext,catalog,{})
   const reserved=new Set(selected.map(t=>t.assignedTopic))
   const choices=V3_APPROVED.year9Standard.filter(e=>e.academicQA==='approved'&&e.taughtVerified&&!reserved.has(e.topicId)&&e.concepts.length>=11)
   const e=choices.find(t=>t.subject==='biology')||choices[0]
   if(!e)throw Error('missing year 9 topic')
   // Unique IDs are retained by replacing every occurrence of each placeholder.
   const mark=(idx,qid,correct)=>{for(const r of history)if(r.questionId==='q'+idx)Object.assign(r,{year:9,topicId:e.topicId,subject:e.subject,questionId:qid,correct})}
   for(let i=0;i<8;i++)mark(100+i,e.concepts[i].ids[0],false)
   mark(1500,e.concepts[10].ids[0],true)
   for(let j=0;j<8;j++){
    delete record.state.reviews['q'+(100+j)]
    record.state.reviews[e.concepts[j].ids[0]]={...record.state.reviews.q0,topicId:e.topicId,subject:e.subject}
   }
   const plan=buildDailyV3(stateNext,selected,undefined,{ordinarySlotPilot:true,ordinaryPracticeSlotPilot:true,reviewSlotPilot:true,languageSlotPilot:true,singleStudentDaily:true})
   for(const [i,id] of ['y8-mastery-a','y8-mastery-b','y8-standard-a'].entries()){
    const slot=plan.find(t=>t.id===id).mixedDailySections[0].slots[0]
    Object.assign(history[1501+i],{questionId:slot.questionId,subject:slot.subject,topicId:slot.topicId,year:slot.year,correct:true})
   }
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
  await page.waitForTimeout(2500);const firstSave=await put(page,data);assert.ok(firstSave.ok,firstSave.error)
  await page.evaluate(()=>__luxPrimaryProgressCodec.archiveNow())
  const before=await inspect(page)
  assert.deepEqual(before.slice(0,8),[count+2,count+2,9100,67,90,'x² + 2',1,false])
  const raw=await page.evaluate(async()=>{
   const {captureEmergencyRescue}=await import('/assets/emergency-rescue-20261026.js')
   const v=JSON.parse(await captureEmergencyRescue({getState:()=>__luxStore.getState()}))
   const rows=v.sources.liveState.formalAttemptLog
   v.sources.indexedDbAnswerJournal={status:'ok',records:rows.slice(-1838).map(x=>({...x,id:x.attemptId}))}
   v.audit.answerJournalCount=1838
   return v
  })
  const snapshot={state:raw.sources.liveState}
  const hist=snapshot.state.formalAttemptLog
  console.log('source',hist.length,new Set(hist.map(r=>r.questionId)).size,new Set(hist.filter(r=>!r.correct).map(r=>r.questionId)).size,raw.audit,raw.warnings)
  raw.padding=randomBytes(26*1024*1024).toString('base64')
  const buf=Buffer.from(JSON.stringify(raw))
  const packet=grant=await stage(buf,gateway)
  if(packet.size<=25*1024*1024)throw Error('Not large enough')
  console.log('synthetic plaintext and ciphertext sizes',buf.length,packet.size)
  const res=await fetch(packet.privateUrl,{redirect:'error'})
  assert(!res.ok)
  console.log('unauthenticated blob request',res.status)
  const calls=[]
  const i=await b.newContext({hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'})
  await i.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}))
  await i.routeWebSocket('**/*',s=>s.close())
  i.on('response',r=>{if(r.url()===host+endpoint)calls.push([JSON.parse(r.request().postData()).op,r.status()])})
  await i.route('**/*',async route=>{
   const u=new URL(route.request().url())
   if(u.origin!==host)return route.abort()
   if(live)return route.continue()
   if(u.pathname===endpoint){
     const req=new Request(host+endpoint,{method:'POST',headers:{origin:host,host:u.host,'content-type':'application/json'},body:route.request().postData()})
     const r=await adapter.fetch(req)
     return route.fulfill({status:r.status,body:Buffer.from(await r.arrayBuffer()),contentType:'application/octet-stream'})
   }
   if(route.request().method()!=='GET')return route.abort()
   let file=path.resolve(roots[1],'.'+decodeURIComponent(u.pathname))
   if(!file.startsWith(roots[1]+'/')&&file!==roots[1])return route.abort()
   if(fs.statSync(file,{throwIfNoEntry:false})?.isDirectory())file+='/index.html'
   if(!fs.existsSync(file))return route.fulfill({status:404,body:'Missing'})
   return route.fulfill({path:file}).catch(()=>{})
  })
  const target=await i.newPage()
  target.on('console',m=>{if(m.text().startsWith('TRANSFER:'))console.log(m.text())})
  target.on('pageerror',e=>console.log('pageerror',e.stack?.slice(0,420)))
  await target.clock.setFixedTime(new Date(day+'T13:00Z'))
  await target.goto(host+'/',{waitUntil:'networkidle'})
  await target.locator('#sg-once').fill(packet.code)
  try{await target.waitForFunction(()=>localStorage.getItem('sg-study-entry-1')==='confirmed'||document.querySelector('#sg-onboard [role=status]')?.innerText.includes('未能完成轉移'),null,{timeout:90000});assert.equal(await target.evaluate(()=>localStorage.getItem('sg-study-entry-1')),'confirmed')}
  catch(e){console.error(await target.locator('#sg-onboard').innerText());throw e}
  await target.waitForFunction(()=>window.__luxAppReady&&!document.getElementById('sg-onboard'))
  await target.waitForLoadState('networkidle');const after=await inspect(target)
  assert.deepEqual(after,before)
  assert.deepEqual(calls,[['claim',200],['close',204]])
  console.log('transfer closed',calls)
  console.log('ACTUAL I2 receipt:',after.slice(0,8))
  await target.close()
  const again=await open(i,host)
  assert.deepEqual(await inspect(again),before)
  console.log('reopen verified')
  const keys=['formalAttemptLog','topicStats','reviews','seenCorrect','skillStats','mastery','mistakes','repetitionSchedule']
  const learning=await again.evaluate(keys=>{const s=__luxStore.getState();return Object.fromEntries(keys.filter(k=>k in s).map(k=>[k,s[k]]))},keys)
  for(const k of keys)if(k in snapshot.state&&k!=='formalAttemptLog')assert.deepEqual(learning[k],snapshot.state[k],k)
  const ids=new Map(learning.formalAttemptLog.map(r=>[r.attemptId,r]))
  for(const r of hist){const a=ids.get(r.attemptId);assert.ok(a&&a.questionId===r.questionId&&a.correct===r.correct)}
  assert.equal(await again.locator('#sg-once').count(),0)
  console.log('verified all rows and fields',hist.length,...['reviews','topicStats','skillStats'].map(k=>Object.keys(learning[k]).length))
  console.log('learning fields matched',Object.keys(learning))
  assert.equal(learning.reviews.q0.due,'2027-01-07')
  assert.equal(learning.reviews.q0.wrong,true)
  assert.equal(learning.topicStats['bio-synthetic-cells'].masteryV2.stage,'learning')
  assert.equal(learning.seenCorrect.q1,'2026-11-30')
  const witness=await again.evaluate(async()=>{
   const {st:catalog}=await import('/assets/index-BLVOhKhN.core.js?v=20261026-bio-year9-savefix2&saveverify=20261030-safe-retry3&modeguard=20261030-2&latinrecover=20261107a&scienceRecover=20261110a&frenchShopping=20261110a&nov10Fix=20261110c&assignfreeze=20261206b&runtime=a168202701010001')
   const {buildYear8DailyV2}=await import('/assets/year8-daily-v2-20261018.js')
   const {buildDailyV3,V3_APPROVED,distinctApprovedConcepts}=await import('/assets/daily-tasks-v3-20261122.js')
   const s=__luxStore.getState()
   const input={...s,today:'2027-01-06',daily:[]}
   const issue=x=>buildDailyV3(x,buildYear8DailyV2(x,catalog,{}),undefined,{ordinarySlotPilot:true,ordinaryPracticeSlotPilot:true,reviewSlotPilot:true,languageSlotPilot:true,singleStudentDaily:true})
   const plan=issue(input)
   const topic=Object.keys(input.topicStats).find(k=>input.topicStats[k]?.masteryV2?.stage==='mastered')
   const reset={...input,topicStats:{...input.topicStats}};delete reset.topicStats[topic]
   const mastery=x=>buildYear8DailyV2(x,catalog,{}).filter(t=>t.id.startsWith('y8-mastery-')).map(t=>t.assignedTopic)
   const cards=p=>['y8-mastery-a','y8-mastery-b','y8-standard-a'].map(id=>p.find(t=>t.id===id).mixedDailySections[0].slots[0].questionId)
   const noExposure=issue({...input,formalAttemptLog:input.formalAttemptLog.filter(a=>!['e1501','e1502','e1503'].includes(a.attemptId))})
   const weak=p=>p.find(t=>t.id==='weakness-review')
   const missed=input.formalAttemptLog.filter(x=>x.year===9&&x.correct===false)
   const correct=input.formalAttemptLog.find(x=>x.year===9&&x.correct===true)
   const clean={...input,formalAttemptLog:input.formalAttemptLog.filter(a=>a.year!==9)}
   const bank=V3_APPROVED.year9Standard.find(x=>x.topicId===correct.topicId)
   const includes=x=>distinctApprovedConcepts(bank,x).some(g=>g.ids.includes(correct.questionId))
   const {scoreMathsRecovery}=await import('/assets/math-study/higher-recovery-20261206.js')
   const date='2027-01-04'
   const remaining=state=>{const r=scoreMathsRecovery({state,storage:localStorage,date,today:s.today});return r.remainingItems?.map(q=>q.questionId)||[r.reason]}
   const old=s.formalAttemptLog.find(a=>a.recoveryFor===date)
   const unmarked={...s,formalAttemptLog:s.formalAttemptLog.filter(a=>a.attemptId!==old.attemptId)}
   return {topic,before:mastery(reset),after:mastery(input),controlCards:cards(noExposure),selectedCards:cards(plan),weak:weak(plan).assignedSubject,cleanWeak:weak(issue({...clean,reviews:{}})).assignedSubject,
    weakCorrect:weak(plan).assignedSubject===missed[0].subject,weakHits:weak(plan).mixedDailySections[0].slots.filter(q=>missed.some(x=>x.questionId===q.questionId)).length,
    exposure:[includes(clean),includes(input)],recovery:[remaining(unmarked).includes(old.questionId),remaining(s).includes(old.questionId)],remaining:[remaining(unmarked).length,remaining(s).length]}
  })
  console.log('selector',JSON.stringify(witness))
  assert(witness.before.includes(witness.topic)&&!witness.after.includes(witness.topic))
  assert(witness.selectedCards.some((x,i)=>i<2&&x!==witness.controlCards[i]))
  assert(witness.weakCorrect&&witness.weakHits>=1)
  assert.deepEqual(witness.exposure,[true,false])
  assert.deepEqual(witness.recovery,[true,false])
  console.log('HISTORY PASS',engine.name(),learning.topicStats['bio-synthetic-cells'],learning.reviews.q0)
  assert(await absent(packet.paths))
  await again.evaluate(async()=>{await __luxStore.getState().recordAttempt('synthetic-after-handoff',true,'latin',{attemptId:'handoff-after',formal:true,yearOverride:8,format:'typed_exact',topicId:'la-y8-grammar'})})
  const peer=await open(i,host)
  const result=await peer.evaluate(()=>{const s=__luxStore.getState();return [s.daily.length,s.formalAttemptLog.length,s.formalAttemptLog.filter(r=>r.attemptId==='handoff-after').length,s.xp,document.querySelectorAll('[data-daily-quest]').length]})
  assert.deepEqual(result,[11,3463,1,9104,11])
  await peer.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).tap()
  await peer.locator('#lux-recovery-date').selectOption('2027-01-04')
  await peer.locator('#lux-recovery-quests .lux-recovery-item').filter({hasText:/maths/i}).first().waitFor()
  assert.equal(await peer.locator('#sg-once').count(),0)
  assert.equal(calls.length,2)
  console.log('VERIFIED',live?'LIVE':'STAGED',engine.name(),result,'dated Recovery accessible, no repeat claim, private objects gone')
 }finally{await b.close();if(grant&&!await absent(grant.paths))await remove(grant.paths)}
}
