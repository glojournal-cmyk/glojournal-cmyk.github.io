import {chromium,webkit} from 'playwright'
import {serve} from '../continuity/loopback.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const engine=process.argv[2]||'chromium',root=process.env.SITE||'staging/public'
const {server,origin}=await serve(root)
const b=await ({chromium,webkit})[engine].launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{})
const topics=fs.readdirSync(root+'/content/topics').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(root+'/content/topics/'+f)))
const probes=process.argv[3]?JSON.parse(process.argv[3]):['latin','french','biology','chemistry','physics','english']
const evidence=[]
async function one(s,mode){
 const free=mode.startsWith('free-')
 const year=s==='english'||mode.endsWith('9')?9:8,locked=mode!=='free'&&!free,feedback=mode==='feedback'
 const allowed=topics.filter(t=>t.subject===s&&t.year===(feedback?9:year))
 const focus=s==='french'&&year===8?'fr-y8-s02-weather-activities-and-opinions':null
 const select=t=>t.questions.filter(q=>q.status==='enabled'&&(feedback?q.answer?.practiceFeedbackOnly&&q.answer.accepted?.length:q.format==='mc_single'&&q.options?.length&&q.answer?.accepted?.some(a=>q.options.includes(a))&&!q.answer.reviewOnly&&!q.answer.practiceFeedbackOnly&&q.formal!==false))
 const topic=focus?allowed.find(t=>t.topicId===focus):allowed.sort((a,b)=>select(b).length-select(a).length)[0]
 const candidates=select(topic),items=candidates.slice(0,10).map((q,i)=>({...q,_adaptiveRank:i}))
 const id=mode==='due'?'due-review':mode==='weak'?'weakness-review':mode==='mastery'?'y8-mastery-a':'y8-standard-a'
 const taskMode=free?mode.slice(5).replace(/9$/,''):locked&&!feedback?mode:'standard'
 const href='/study/'+s+'/practise?'+(locked&&!feedback?'daily=1&locked=1&task='+id+'&':'')+'year='+topic.year+'&mode='+taskMode+'&topic='+topic.topicId
 const pinned=[...new Set([...items,...topic.questions.filter(q=>q.status==='enabled')].map(q=>q.id))].slice(0,10)
 const ctx=await b.newContext({timezoneId:'Europe/London',hasTouch:true,viewport:{width:1180,height:820},serviceWorkers:'block'})
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
 await ctx.routeWebSocket('**/*',x=>x.close())
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message.slice(0,118)))
 p.setDefaultTimeout(25000)
 await p.clock.setFixedTime(new Date('2027-01-01T20:00:00Z'))
 await p.addInitScript(v=>{window.caseData=v;window.legs=[]},{items,id,href,s,pinned,topic:topic.topicId,year:topic.year,locked:locked&&!feedback})
 await p.route('**/assets/daily-tasks-v3-20261122.js*',async r=>{
  const src=fs.readFileSync(root+new URL(r.request().url()).pathname,'utf8')
  await r.fulfill({contentType:'text/javascript',body:src.replace('if(!newIssue)return plan;',`if(!newIssue&&window.caseData.locked){let f=window.caseData;return plan.map(c=>c.id===f.id?{id:f.id,title:'Trial',dailyV3:true,planDate:day,target:10,...(f.year===9&&['due-review','weakness-review'].includes(f.id)?{approvedQuestionIds:f.pinned}:{}),assignedSubject:f.s,assignedYear:f.year,assignedTopic:f.topic,href:f.href,xp:15,progress:0,done:false,supplyBlocked:false}:c)}if(!newIssue)return plan;`)})
 })
 await p.route('**/assets/quiz-session-y8fix-20260920.js*',async r=>{
  const src=fs.readFileSync((process.env.CANDIDATE?'.':root)+new URL(r.request().url()).pathname,'utf8')
  const body=src.replace('let _=o(e=>e.sound),x=o(e=>e.recordAttempt)',"n=window.caseData.items;let _=o(e=>e.sound),x=o(e=>e.recordAttempt)").replace('async function Z(given){',"async function Z(given){window.legs.push('Z');").replace('async function checkAnswer(given,input){',"async function checkAnswer(given,input){window.legs.push('grade');").replace('async function pe(){',"async function pe(){window.legs.push('advance');")
  await r.fulfill({body,contentType:'text/javascript'})
 })
 const result={s,mode,year:topic.year,items:items.length,errors}
 try{
  await p.goto(origin+href,{waitUntil:'domcontentloaded'})
  const card=p.locator('.lux-practice-view [data-question-id]:visible').first()
  await card.waitFor({timeout:13000})
  const qid=await card.getAttribute('data-question-id')
  result.legacy=await card.evaluate(el=>!el.closest('.sg-fixed')&&!el.hasAttribute('data-slot-id')&&!!document.querySelector('link[href*="gloria-practice-mockup"]'))
  assert.ok(result.legacy)
  const q=items.find(x=>x.id===qid)
  assert.ok(q,'fixture missing')
  if(feedback){
   await card.locator('input:visible,textarea:visible').first().fill(q.answer.accepted[0]);await card.getByRole('button',{name:/^(Submit|Check answer)$/i}).first().tap()
  }else await card.getByRole('button',{name:q.options.find(a=>q.answer.accepted.includes(a)),exact:true}).first().tap()
  const next=p.locator('[data-lux-quiz-next="true"]').first()
  await next.waitFor({timeout:8000})
  const count=()=>p.evaluate(q=>__luxStore.getState().formalAttemptLog?.filter(x=>x.questionId===q&&x.day==='2027-01-01').length||0,qid)
  result.count=await count()
  await next.tap()
  await p.waitForFunction(q=>document.querySelector('.lux-practice-view [data-question-id]')?.dataset.questionId!==q,qid,{timeout:6500})
  await card.waitFor({timeout:4500});assert.notEqual(await card.getAttribute('data-question-id'),qid)
  result.handlers=await p.evaluate(()=>window.legs)
  assert.deepEqual(result.handlers,["Z","grade","advance"]);result.stages=await p.evaluate(()=>{const a=__sgPulse.read();return a.current.seq.map(r=>a.names[r[1]])})
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__luxAppReady)
  result.after=await count()
  assert.equal(result.count,feedback?0:1);assert.equal(result.after,result.count)
  result.ok=true
 }catch(e){result.error=e.message.slice(0,92);result.handlers=await p.evaluate(()=>window.legs).catch(()=>[]);result.text=await p.locator('body').innerText().then(t=>t.slice(-245)).catch(()=>'')}
 finally{await ctx.close()}
 console.log(JSON.stringify(result));evidence.push(result)
}
try{for(const s of probes)for(const m of (process.argv[4]||'standard,free').split(','))await one(s,m)}finally{await b.close();server.close()}
if(evidence.some(r=>!r.ok||r.errors.length))process.exitCode=1
