import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import assert from 'node:assert/strict'
const engine=process.argv[2]||'chromium',root=path.resolve(process.env.SITE||'.'),id='y8-standard-b',date='2026-12-30',today='2027-01-05'
const srv=http.createServer((req,res)=>{
 let n=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 if(n==='/__fixture')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Synthetic QA</title>')
 let f=path.resolve(root,'.'+n)
 if(f!==root&&!f.startsWith(root+path.sep))return res.writeHead(400).end()
 if(fs.statSync(f,{throwIfNoEntry:false})?.isDirectory())f+='/index.html'
 if(!fs.existsSync(f))return res.writeHead(404).end()
 if(n==='/assets/selection.js'){
  const code=fs.readFileSync(f,'utf8')
  const qaRows=JSON.parse(fs.readFileSync('questions.json','utf8'))
  const patch="const qaReserve="+JSON.stringify(qaRows)+";\n"+code.replace(' if(row.structured){'," if(row.qaTrial)return qaReserve.find(x=>x.id===id);if(row.structured){").replace(" catalog.set(key,rows)"," for(const q of qaReserve)if(subject===q.subject&&year===8)rows.set(q.id,{topicId:q.topicId,conceptId:q.conceptId,sessionFamily:q.conceptId,ids:[q.id],registered:true,recognition:true,qaTrial:true});catalog.set(key,rows)")
  return res.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'no-store'}).end(patch)
 }
 const types={'.js':'text/javascript','.json':'application/json','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(f))
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+srv.address().port
const b=await (engine==='chromium'?chromium:webkit).launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:process.env.QA_WEBKIT?{executablePath:process.env.QA_WEBKIT}:{channel:'chrome'})
async function fresh(){
 const c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1194,height:834}})
 await c.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
 await c.routeWebSocket('**/*',s=>s.close())
 const p=await c.newPage();p.setDefaultTimeout(12000)
 await p.clock.setFixedTime(new Date(today+'T12:00Z'))
 p.on('pageerror',e=>console.error('pageerror',e.message.slice(0,115)))
 return p
}
const examples=JSON.parse(fs.readFileSync('examples.json')),items=JSON.parse(fs.readFileSync('questions.json')),keys=new Map(items.map(q=>[q.id,q]))
const plans=[...new Map(Object.values(examples).map(o=>[o.day,o])).values()]
let fails=0
try{
for(const {day,task} of plans)for(const recovery of [false,true]){
const p=await fresh(),ctx=p.context(),id=task.id,subject=task.assignedSubject
try{
p.setDefaultTimeout(18000)
await p.clock.setFixedTime(new Date(day+'T12:00:00Z'))
await p.addInitScript(t=>{window.trialTask=t},task)
await p.route('**/assets/daily-tasks-v3-20261122.js*',async r=>{
 const res=await r.fetch()
 const code=(await res.text()).replace('if(!newIssue)return plan;', 'const trial=globalThis.trialTask;if(trial?.planDate===day)return plan.map(c=>c.id===trial.id?{...c,...trial}:c);if(!newIssue)return plan;')
 assert.ok(code.includes('globalThis.trialTask'))
 await r.fulfill({response:res,body:code})
})
const home=async()=>{await p.goto(url+'/',{waitUntil:'networkidle'});await p.waitForFunction(()=>window.__luxStore?.getState().daily?.length===11)}
await home()
const actual=await p.evaluate(id=>__luxStore.getState().daily.find(z=>z.id===id),id)
console.log("DATE",day,await p.evaluate(()=>[__luxStore.getState().today,window.trialTask?.id]),actual.href);assert.equal(actual.mixedDailySections?.[0].slots[0].questionId,task.mixedDailySections[0].slots[0].questionId)
if(recovery){
 const next=new Date(Date.parse(day+'T12:00Z')+86400000)
 await p.clock.setFixedTime(next);await home()
 await p.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).tap()
 await p.locator('#lux-recovery-date').selectOption(day)
 const row=p.locator('#lux-recovery-quests .lux-recovery-item').filter({has:p.getByText(actual.title,{exact:true})}).first()
 await row.getByRole('button',{name:'Prepare fixed Recovery'}).tap()
 await row.getByRole('link',{name:/^Continue/}).first().tap()
}else await p.goto(new URL(task.href,url).href,{waitUntil:'networkidle'})
const seen=new Set()
const card=p.locator((recovery?'.pinned-recovery-readable':'.lux-practice-view')+' [data-question-id]:visible').first()
for(let n=0;n<task.target;n++){
 await card.waitFor()
 const qid=await card.getAttribute('data-question-id'),q=keys.get(qid)
 assert.ok(q&&!seen.has(qid),qid);seen.add(qid)
 assert.ok((await card.innerText()).includes(q.prompt),qid+' prompt')
 await card.getByRole('button',{name:q.answer.accepted[0],exact:true}).tap()
 await p.getByText('Well done!',{exact:true}).first().waitFor()
 await p.getByRole('button',{name:/^(Continue|Save & Continue|Next question|Finish|View results?)$/i}).first().tap()
 if(n+1<task.target)await p.waitForFunction(qid=>![...document.querySelectorAll('[data-question-id]')].some(el=>el.dataset.questionId===qid&&el.offsetWidth),qid)
}
await home()
const outcome=await p.evaluate(({id,day,recovery})=>{const s=__luxStore.getState();return [(recovery?s.dailyLog[day].tasks:s.daily).find(t=>t.id===id).done,s.formalAttemptLog.filter(r=>r.dailyTaskId===id&&(recovery?r.recoveryFor===day:!r.recoveryFor&&r.day===day)&&r.correct).length,s.xp]}, {id,day,recovery})
assert.deepEqual(outcome.slice(0,2),[true,task.target])
console.log('PASS',day,id,subject,recovery?'Recovery':'Daily',seen.size,outcome)
}catch(e){console.log('FAIL',day,id,subject,recovery,e.message.slice(0,170),(await p.locator('body').innerText().catch(()=>'-')).slice(0,210));fails++;if(fails>=2)throw e}
finally{await ctx.close()}
}
assert.equal(fails,0)
}finally{await b.close();srv.close()}
