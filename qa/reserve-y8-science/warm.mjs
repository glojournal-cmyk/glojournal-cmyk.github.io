import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import assert from 'node:assert/strict'
let engine=process.argv[2]||'chromium',root=path.resolve(process.env.SITE||'.'),id='y8-standard-b',date='2026-12-30',today='2027-01-05'
const srv=http.createServer((req,res)=>{
 let n=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 if(n==='/__fixture')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Synthetic QA</title>')
 let f=path.resolve(root,'.'+n)
 if(f!==root&&!f.startsWith(root+path.sep))return res.writeHead(400).end()
 if(fs.statSync(f,{throwIfNoEntry:false})?.isDirectory())f+='/index.html'
 if(!fs.existsSync(f))return res.writeHead(404).end()
 const types={'.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(f))
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+srv.address().port
const b=await (engine==='chromium'?chromium:webkit).launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:process.env.QA_WEBKIT?{executablePath:process.env.QA_WEBKIT}:{})
async function fresh(){
 const c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1194,height:834}})
 await c.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
 await c.routeWebSocket('**/*',s=>s.close())
 const p=await c.newPage();p.setDefaultTimeout(12000)
 await p.clock.setFixedTime(new Date(today+'T12:00Z'))
 p.on('pageerror',e=>console.error('pageerror',e.message.slice(0,115)))
 return p
}
const scope=JSON.parse(fs.readFileSync('qa/expansion/taught.json')),historySize=3500
try{
for(const kind of ['upgrade','pause']){const day='2027-01-10',recovery=false; root=path.resolve(kind==='upgrade'?'../production/staging/public':'staging/public');
const p=await fresh(),page=p,origin=url,id=day.endsWith('10')?'y8-mastery-b':'y8-mastery-a'
try{
await p.clock.setFixedTime(new Date(day+'T12:00:00Z'))
  await page.goto(origin + '/__fixture');
  const storage = await page.evaluate(async ({scope, historySize}) => {
    localStorage.setItem('sg-study-entry-1', 'confirmed');
    localStorage.setItem('sg-study-source-proof-1', 'synthetic-fixture');
    localStorage.setItem('lux-topic-learning-v1', JSON.stringify(scope));
    if (!historySize) return 0;
    const state = {year: 9, today: '2027-01-05', daily: [], dailyLog: {}, topicStats: {},
      seenCorrect: {}, reviews: {}, xp: 9239, frenchXp: 9239, mp: 147};
    state.formalAttemptLog = Array.from({length: historySize}, (_, i) => ({
      attemptId: 'synthetic-' + i, questionId: 'qa-q' + (i % 2237), correct: i % 4 > 0,
      day: '2026-11-30', dailyTaskId: 'y8-standard-a', at: '2026-11-30T12:00:00Z',
      subject: 'biology', formal: true, padding: 'synthetic '.repeat(37)
    }));
    const data = JSON.stringify({version: 10, state});
    if (historySize > 4000) {
      const frame = document.createElement('iframe');
      document.body.append(frame);
      const empty = frame.contentWindow;
      const script = empty.document.createElement('script');
      empty.__luxPrimaryProgressCodec = null;
      script.src = '/assets/primary-progress-compact-20261226.js?runtime=a168202701010001';
      await new Promise((resolve, reject) => {
        script.onload = resolve;
        script.onerror = reject;
        empty.document.head.append(script);
      });
      localStorage.setItem('lux-scholar-garden-v1', empty.__luxPrimaryProgressCodec.pack(data));
      frame.remove();
    } else localStorage.setItem('lux-scholar-garden-v1', data);
    return localStorage.getItem('lux-scholar-garden-v1').length;
  }, {scope, historySize});

const home=async()=>{await p.goto(url+'/',{waitUntil:'networkidle'});await p.waitForFunction(()=>window.__luxStore?.getState().daily?.length===11)}
await home()
const actual=await p.evaluate(id=>__luxStore.getState().daily.find(z=>z.id===id),id)

console.log('BEFORE',day,recovery,actual.xp,await p.evaluate(()=>__luxStore.getState().xp));const task=actual,subject=actual.assignedSubject,slots=task.mixedDailySections[0].slots
const reserve=slots.filter(x=>x.questionId.startsWith('sg-reserve')).length
console.log(day,id,recovery,subject,reserve,task.href)
assert.equal(reserve,kind==='upgrade'?0:5)
const keys=await p.evaluate(async t=>{
const {loadMixedDailyQuestions}=await import('/assets/daily-subject-scope-20261230.js?runtime='+__luxPrimaryProgressCodec.release)
const {at:r,lt:q}=await import('/assets/index-BLVOhKhN.core.js')
const part=t.mixedDailySections[0]
return (await loadMixedDailyQuestions(part.slots,part.subject,part.year,x=>r(x,{questionsOnly:true}),q))
},task)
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
 const qid=await card.getAttribute('data-question-id'),q=keys.find(k=>k.id===qid)
 assert.ok(q&&!seen.has(qid),qid);seen.add(qid)


if(await card.locator('select').count()){
 for(const [i,value] of JSON.parse(q.answer.accepted[0]).entries())await card.locator('select').nth(i).selectOption(String(value))
 await card.getByRole('button',{name:'Check answer',exact:true}).tap()
}else if(q.format==='mc_single')await card.getByRole('button',{name:q.answer.accepted[0],exact:true}).tap()
else{
await card.locator("input:visible,textarea:visible").first().fill(q.answer.accepted[0])
await card.getByRole("button",{name:/^(Submit|Check answer)$/i}).first().tap()
}
 await p.getByText('Well done!',{exact:true}).first().waitFor()
 await p.getByRole('button',{name:/^(Continue|Save & Continue|Next question|Finish|View results?)$/i}).first().tap()
 if(n+1<task.target)await p.waitForFunction(qid=>![...document.querySelectorAll('[data-question-id]')].some(el=>el.dataset.questionId===qid&&el.offsetWidth),qid)
if(n===2){
 const snap=()=>p.evaluate(id=>{const s=__luxStore.getState();return [s.daily.find(t=>t.id===id).mixedDailySections,s.formalAttemptLog.map(a=>[a.attemptId,a.questionId,a.correct]),s.xp,s.mp]},id)
 const before=await snap();assert.equal(before[1].length,3503)
 root=path.resolve(kind==='upgrade'?'staging/public':'../stop/staging/public')
 await p.reload({waitUntil:'networkidle'});await card.waitFor()
 assert.deepEqual(await snap(),before);console.log('preserved',kind,before[1].length)
 }
}
await home()
const outcome=await p.evaluate(({id,day,recovery})=>{const s=__luxStore.getState();return [(recovery?s.dailyLog[day].tasks:s.daily).find(t=>t.id===id).done,s.formalAttemptLog.filter(r=>r.dailyTaskId===id&&(recovery?r.recoveryFor===day:!r.recoveryFor&&r.day===day)&&r.correct).length,s.xp]}, {id,day,recovery})
assert.deepEqual(outcome.slice(0,2),[true,task.target])
console.log('PASS',day,id,subject,recovery?'Recovery':'Daily',seen.size,outcome)

assert.equal(await p.evaluate(()=>__luxStore.getState().formalAttemptLog.length),3520)
}catch(e){console.error(day,recovery,e.message.slice(0,230),(await p.locator('body').innerText()).slice(-420));process.exitCode=1}
finally{await p.context().close()}
}
}finally{await b.close();srv.close()}
