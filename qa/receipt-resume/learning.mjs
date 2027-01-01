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
   history[0].topicId='bio-synthetic-cells'
   history[1].topicId='bio-synthetic-cells'
   record.state.topicStats={'bio-synthetic-cells':{attempted:2,correct:1,accuracy:0.5,state:'practising',masteryV2:{stage:'learning',attempts:[]},errors:1,correctDays:['2026-11-30'],due:'2027-01-07'}}
   record.state.seenCorrect={q1:'2026-11-30'}
   record.state.reviews={q0:{stage:1,wrong:true,lastWrong:'2026-11-30',last:'2026-11-30',due:'2027-01-07',streak:0,topicId:'bio-synthetic-cells',subject:'biology'}}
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
  // Intercept the entire dedicated host in an empty browser context.
  // No production network request, no student data and no account cookies.
  const host='https://scholars-garden-study-6b20.vercel.app'
  const i=await context()
  await i.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}))
  await i.route(host+'/**',async route=>{
   const u=new URL(route.request().url())
   assert.equal(u.origin,host)
   if(route.request().method()!=='GET')return route.abort()
   let file=path.resolve(roots[1],'.'+decodeURIComponent(u.pathname))
   if(!file.startsWith(roots[1]+'/')&&file!==roots[1])return route.abort()
   if(fs.statSync(file,{throwIfNoEntry:false})?.isDirectory())file+='/index.html'
   if(!fs.existsSync(file))return route.fulfill({status:404,body:'Missing'})
   return route.fulfill({path:file}).catch(()=>{})
  })
  const target=await i.newPage()
  target.on('pageerror',e=>console.log('pageerror',e.stack?.slice(0,420)))
  await target.clock.setFixedTime(new Date(day+'T13:00Z'))
  await target.goto(host+'/',{waitUntil:'networkidle'})
  const picker=target.locator('#sg-onboard input[type=file]')
  await picker.waitFor({timeout:15000})
  await picker.setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(exported)})
  await target.locator('#sg-onboard [type=checkbox]').check()
  const go=target.locator('#sg-onboard button')
  await target.waitForTimeout(400)
  console.log('picker',await target.locator('#sg-onboard').innerText())
  await go.click({timeout:6000})
  try{await target.waitForFunction(()=>localStorage.getItem('sg-study-entry-1')==='confirmed',null,{timeout:18000})}
  catch(e){console.error(await target.locator('#sg-onboard').innerText());throw e}
  await target.waitForFunction(()=>window.__luxAppReady&&!document.getElementById('sg-onboard'))
  await target.waitForLoadState('networkidle');const after=await inspect(target)
  assert.deepEqual(after,before)
  assert.deepEqual(JSON.parse(await snapshotSource()),JSON.parse(exported))
  console.log('ACTUAL I2 receipt:',after.slice(0,8))
  await target.close()
  const again=await open(i,host)
  assert.deepEqual(await inspect(again),before)
  console.log('reopen verified')
  const keys=['formalAttemptLog','topicStats','reviews','seenCorrect','mastery','mistakes','repetitionSchedule']
  const learning=await again.evaluate(keys=>{const s=__luxStore.getState();return Object.fromEntries(keys.filter(k=>k in s).map(k=>[k,s[k]]))},keys)
  for(const k of keys)if(k in snapshot.state)assert.deepEqual(learning[k],snapshot.state[k],k)
  console.log('learning fields matched',Object.keys(learning))
  assert.equal(learning.reviews.q0.due,'2027-01-07')
  assert.equal(learning.reviews.q0.wrong,true)
  assert.equal(learning.topicStats['bio-synthetic-cells'].masteryV2.stage,'learning')
  assert.equal(learning.seenCorrect.q1,'2026-11-30')
  console.log('HISTORY PASS',engine.name(),learning.topicStats['bio-synthetic-cells'],learning.reviews.q0)
 }finally{await b.close()}
}
