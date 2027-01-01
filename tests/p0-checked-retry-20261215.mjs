import {buildDailyV3} from '../assets/daily-tasks-v3-20261122.js';
// Public question bank and synthetic dated assignment only.
const day='2026-12-15',topic='la-y8-stage-1-vocabulary';
const task={id:'due-review',title:'Due Review · Stage 1 vocabulary',progress:0,target:10,done:false,dailyV3:true,planVersion:3,supplyBlocked:false,planDate:day,assignedSubject:'latin',assignedTopic:topic,assignedYear:8,href:'/study/latin/practise?daily=1&locked=1&year=8&mode=due&task=due-review&topic='+topic};
const plan=buildDailyV3({today:day,daily:[],dailyLog:{},formalAttemptLog:[],seenCorrect:{},reviews:{},year:9}).map(t=>t.id===task.id?task:t);
assert.equal(plan.filter(t=>t.id===task.id).length,1);
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const url=process.env.QA_BASE_URL||'http://127.0.0.1:8777'
assert.equal(new URL(url).hostname,'127.0.0.1')
for(const engine of [chromium,webkit]){
 const b=await engine.launch()
 try{
 const c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'})
 await c.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort())
 const p=await c.newPage()
 p.setDefaultTimeout(15000)
 await p.clock.setFixedTime(new Date('2026-12-15T12:00Z'))
 await p.clock.setFixedTime(new Date('2026-12-14T12:00Z'))
 await p.goto(url,{waitUntil:'networkidle'})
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
 const card=p.locator('.lux-practice-view [data-question-id]').first()
 const id=await card.getAttribute('data-question-id')
 const q=await p.waitForFunction(id=>window.LuxPracticeDrafts.entries().flatMap(x=>x[1].base||[]).find(q=>q.id===id),id).then(x=>x.jsonValue())
 const value=q.answer.accepted[0]
 const tap=async()=>{
 if(q.format==='mc_single')await card.getByRole('button',{name:value,exact:true}).tap()
 else{await card.locator('input:visible,textarea:visible').first().fill(value);await card.getByRole('button',{name:/^(Check answer|Submit)$/i}).tap()}
 }
 await p.evaluate(()=>{
 const original=IDBDatabase.prototype.transaction
  const drafts=window.LuxPracticeDrafts,checkpoint=drafts.checkpoint
  let checking=false
  // Target checked-answer persistence. The preceding original-input
  // admission now uses its own write and has a separate fault regression.
  drafts.checkpoint=async (...args)=>{
    checking=true
    try{return await checkpoint.apply(drafts,args)}
    finally{checking=false}
  }
 window.faultCount=0
 IDBDatabase.prototype.transaction=function(names,mode,...args){
  if(checking&&this.name==='lux-checked-sittings-v1'&&mode==='readwrite'){
 const n=++window.faultCount
 if(n<=3||n===5||n===6)throw new DOMException('Synthetic full storage','QuotaExceededError')
 if(n===4)return {abort(){this.onabort?.()},objectStore(){return {get(){return {}}}}}
 }
 return original.call(this,names,mode,...args)
 }
 })
 await tap()
 await p.getByText(/Save not verified/).first().waitFor({timeout:7000})
 await tap()
 await p.waitForFunction(()=>window.faultCount===4)
  await p.waitForFunction(()=>window.faultCount===6)
  await p.getByText(/Save not verified/).first().waitFor({timeout:20000})
 assert.equal(await p.evaluate(()=>window.__luxStore.getState().formalAttemptLog?.length||0),0)
 assert.equal(await p.getByText('Well done!',{exact:true}).count(),0)
 await tap()
 await p.getByText('Well done!',{exact:true}).waitFor()
 // A verified answer and its cursor are two independent gates. The first
 // advance fails without a transaction; retry must not submit a new answer.
 const verified=await p.evaluate(()=>{const s=__luxStore.getState();return JSON.stringify([s.xp,s.formalAttemptLog,s.daily,localStorage.getItem('lux-pet-companion-v1')])})
 await p.evaluate(()=>{
  const begin=IDBDatabase.prototype.transaction
  let remaining=3
  IDBDatabase.prototype.transaction=function(...a){
   if(remaining>0&&this.name==='lux-checked-sittings-v1'&&a[1]==='readwrite'){
    remaining--;throw Error('Injected advance-only rejection')
   }
   return begin.apply(this,a)
  }
 })
 await p.getByRole('button',{name:'Next question',exact:true}).tap()
 await p.getByText(/Your checked answer is saved/).first().waitFor()
 assert.equal(await card.getAttribute('data-question-id'),id)
 assert.equal(await p.evaluate(()=>{const s=__luxStore.getState();return JSON.stringify([s.xp,s.formalAttemptLog,s.daily,localStorage.getItem('lux-pet-companion-v1')])}),verified)
 await p.getByRole('button',{name:'Next question',exact:true}).tap()
 await p.waitForFunction(id=>document.querySelector('.lux-practice-view [data-question-id]')?.dataset.questionId!==id,id)
 const next=await card.getAttribute('data-question-id')
 await p.reload()
 await p.locator('[data-question-id="'+next+'"]').waitFor()
 assert.equal(await p.evaluate(()=>window.__luxStore.getState().formalAttemptLog?.length),1)
 console.log('RETRY_PASS',engine.name(),b.version(),id,next)
 }finally{await b.close()}
}
