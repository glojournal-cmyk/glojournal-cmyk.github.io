import {buildDailyV3} from '../app/assets/daily-tasks-v3-20261122.js';
// Public question bank and synthetic dated assignment only.
const day='2026-12-15',topic='la-y8-stage-1-vocabulary';
const task={id:'due-review',title:'Due Review · Stage 1 vocabulary',progress:0,target:10,done:false,dailyV3:true,planVersion:3,supplyBlocked:false,planDate:day,assignedSubject:'latin',assignedTopic:topic,assignedYear:8,href:'/study/latin/practise?daily=1&locked=1&year=8&mode=due&task=due-review&topic='+topic};
const plan=buildDailyV3({today:day,daily:[],dailyLog:{},formalAttemptLog:[],seenCorrect:{},reviews:{},year:9}).map(t=>t.id===task.id?task:t);
assert.equal(plan.filter(t=>t.id===task.id).length,1);
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const base=process.env.QA_BASE_URL||'http://127.0.0.1:8777'
assert.equal(new URL(base).hostname,'127.0.0.1')
async function run(engine){
 const n=engine.name(),b=await engine.launch(),c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'})
 await c.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort())
 await c.route('**/transfer-guard.mjs',r=>r.fulfill({path:'quick/transfer-guard.mjs',contentType:'text/javascript'}))
 const start=async()=>{const p=await c.newPage();p.setDefaultTimeout(25000);await p.clock.setFixedTime(new Date('2026-12-15T12:00Z'));return p}
 let p=await start()
 try{
 await p.clock.setFixedTime(new Date('2026-12-14T12:00Z'))
 await p.goto(base,{waitUntil:'networkidle'})
 await p.route('**/__seed__',r=>r.fulfill({contentType:'text/html',body:'<title>QA</title>'}))
 const origin=new URL(p.url()).origin
 await p.goto(origin+'/__seed__')
 await p.clock.setFixedTime(new Date(day+'T12:00Z'))
 await p.evaluate(({day,plan})=>{
   const k='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(k)),s=saved.state
   if(s.dailyLog?.[day])throw Error('Already issued')
   localStorage.setItem(k,JSON.stringify({...saved,state:{...s,today:day,daily:plan,dailyLog:{...s.dailyLog,[day]:{date:day,tasks:plan,done:0,total:plan.length,complete:false}}}}))
 },{day,plan})
 await p.goto(origin+task.href,{waitUntil:'networkidle'})
 const sel='.lux-practice-view [data-question-id]',card=p.locator(sel).first()
 const id=await card.getAttribute('data-question-id'),url=p.url()
 const q=await p.waitForFunction(id=>window.LuxPracticeDrafts?.entries().flatMap(x=>x[1].base||[]).find(q=>q.id===id),id).then(x=>x.jsonValue())
 await p.evaluate(()=>{
 const d=window.LuxPracticeDrafts,original=d.checkpoint
 d.checkpoint=async(...args)=>{const ok=await original(...args);if(!ok)throw Error('checkpoint failed')
 window.pauseAfterCommit=true;return new Promise(()=>{})}
 })
 if(q.format==='mc_single')await card.getByRole('button',{name:q.answer.accepted[0],exact:true}).tap()
 else{await card.locator('input:visible,textarea:visible').first().fill(q.answer.accepted[0]);await card.getByRole('button',{name:/^(Submit|Check answer)$/i}).tap()}
 await p.waitForFunction(()=>window.pauseAfterCommit)
 assert.equal(await p.evaluate(()=>window.__luxStore.getState().formalAttemptLog?.length||0),0)
 console.log(n,await p.evaluate(async()=>{
 const v=window.__luxPrimaryProgressCodec.release
 const d=await import('/assets/durable-study-evidence-20261018.js?runtime='+v)
 const rows=await d.readCheckedEvidence()
 const mod=await import('/assets/latest-30-day-export-20261023.js?runtime='+v)
 const exp=async()=>{try{
 const file=JSON.parse(await mod.prepareLatest30DayExport(()=>__luxStore.getState(),()=>__luxStore.getState().exportProgress()))
 return {hasAttempt:file.state.formalAttemptLog.some(x=>x.attemptId===rows[0].attemptId),count:file.state.formalAttemptLog.length}
 }catch(e){return e.message.slice(0,120)}}
 const {verifyCheckedSource}=await import('/transfer-guard.mjs')
 const guarded=()=>verifyCheckedSource(()=>d.readCheckedEvidence(),()=>mod.prepareLatest30DayExport(()=>__luxStore.getState(),()=>__luxStore.getState().exportProgress()))
 const first=await guarded()
 const original=IDBDatabase.prototype.transaction
 IDBDatabase.prototype.transaction=function(...args){if(this.name==='lux-checked-sittings-v1'&&args[1]!=='readwrite')throw Error('synthetic read failure');return original.apply(this,args)}
 let lost=false
 try{await guarded()}catch(e){lost=e.message}
 if(!lost||first.checked!==1||first.history!==1)throw Error('fail-closed test failed')
 IDBDatabase.prototype.transaction=original
 return {v,checked:rows.length,first,lost,stillOnDevice:(await d.readCheckedEvidence()).length}
 }))
 }finally{await b.close()}
}
for(const e of [chromium,webkit])await run(e)
