import {buildDailyV3} from '../assets/daily-tasks-v3-20261122.js';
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
 await p.close()
 await c.route('**/practice-drafts-*.js*',r=>r.fulfill({contentType:'application/javascript',body:'/* delayed module */'}))
 p=await start();await p.goto(base,{waitUntil:'networkidle'})
 assert.equal(await p.evaluate(()=>!!window.LuxPracticeDrafts),false)
 await p.waitForFunction(()=>window.__luxStore?.getState().formalAttemptLog?.length===1)
 const proof=async()=>p.evaluate(()=>{const s=window.__luxStore.getState();return [s.formalAttemptLog?.length,s.daily.find(row=>row.id==='due-review').progress,s.dailyLog[s.today].tasks.find(t=>t.id===s.daily.find(row=>row.id==='due-review').id)?.progress]})
 console.log(n,'replay',await proof())
 await c.unroute('**/practice-drafts-*.js*')
 await p.goto(url,{waitUntil:'networkidle'})
 await p.getByRole('button',{name:'Next question',exact:true}).tap()
 await p.waitForFunction(id=>{const x=document.querySelector('.lux-practice-view [data-question-id]');return x&&x.dataset.questionId!==id},id)
 await p.reload({waitUntil:'networkidle'})
 console.log(n,'resumed',await proof())
 assert.deepEqual(await proof(),[1,1,1])
 console.log(n,'PASS')
 }catch(e){console.log(n,'FAIL',e.stack.slice(0,470));process.exitCode=1}
 finally{await b.close()}
}
for(const e of [chromium,webkit])await run(e)
