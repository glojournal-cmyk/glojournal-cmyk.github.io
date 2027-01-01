import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import http from 'node:http'
import path from 'node:path'
import fs from 'node:fs'
const engine=process.argv[2]||'chromium',root=path.resolve(process.env.SITE||'.'),id='y8-standard-b',date='2026-12-30',today='2027-01-05'
const srv=http.createServer((req,res)=>{
 let n=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 if(n==='/__qa')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Synthetic QA</title>')
 let f=path.resolve(root,'.'+n)
 if(f!==root&&!f.startsWith(root+'/'))return res.writeHead(400).end()
 if(fs.statSync(f,{throwIfNoEntry:false})?.isDirectory())f+='/index.html'
 if(!fs.existsSync(f))return res.writeHead(404).end()
 const types={'.js':'text/javascript','.json':'application/json','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(f))
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+srv.address().port
const b=await (engine==='chromium'?chromium:webkit).launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:process.env.QA_WEBKIT?{executablePath:process.env.QA_WEBKIT}:{})
try{
for(const sub of ['french','latin']){
 const ctx=await b.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1194,height:834},serviceWorkers:'block'})
 await ctx.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
 await ctx.routeWebSocket('**/*',s=>s.close())
 async function open(sub){
  const p=await ctx.newPage()
  await p.clock.setFixedTime(new Date('2026-12-15T12:00:00Z'))
  await p.goto(url,{waitUntil:'networkidle'})
  await p.locator('[data-daily-quest]').filter({hasText:new RegExp(sub+'.*vocab','i')}).first().tap()
  const card=p.locator('.lux-practice-view [data-question-id]').first()
  await card.waitFor()
  const id=await card.getAttribute('data-question-id')
  const q=await p.waitForFunction(id=>window.LuxPracticeDrafts?.entries().flatMap(x=>x[1].base||[]).find(q=>q.id===id),id).then(x=>x.jsonValue())
  const a=q.answer.accepted[0]
  const btn=p.getByRole('button',{name:/^(Next question|Continue)$/i}).first()
  if(q.format==='mc_single'){
    const options=await card.getByRole('button').allTextContents()
    const wrong=options.find(x=>x.trim()&&!q.answer.accepted.includes(x.trim())&&!/hint|help|listen/i.test(x))
    await card.getByRole('button',{name:wrong,exact:true}).tap()
  }else{
    await card.locator('input:visible,textarea:visible').first().fill('zz-test-incorrect')
    await card.getByRole('button',{name:/^(Submit|Check answer)$/i}).tap()
  }
  const snapshot=()=>p.evaluate(()=>{const s=__luxStore.getState();return [s.formalAttemptLog.map(x=>[x.attemptId,x.questionId,x.correct]),s.xp,s.publisherRev,localStorage.getItem('lux-pet-companion-v1')]})
  await btn.waitFor({timeout:12000})
  const first=await snapshot()
  assert.equal(first[0].length,1);assert.deepEqual(first[0][0].slice(1),[id,false])
  await p.evaluate(()=>{
   const begin=IDBDatabase.prototype.transaction
   window.rejectCount=0
   IDBDatabase.prototype.transaction=function(...a){
    if(this.name==='lux-checked-sittings-v1'&&a[1]==='readwrite'&&window.rejectCount<3){
     window.rejectCount++;throw Error('Injected advance-only rejection')
    }
    return begin.apply(this,a)
   }
  })
  await btn.tap()
  await p.getByText(/Your checked answer is saved/).first().waitFor({timeout:12000})
  assert.equal(await card.getAttribute('data-question-id'),id)
  assert.deepEqual(await snapshot(),first)
  const rejected=await p.evaluate(()=>rejectCount)
  assert(rejected>0)
  await p.reload({waitUntil:'networkidle'})
  await btn.waitFor({timeout:12000})
  assert.deepEqual(await snapshot(),first)
  await btn.tap()
  await p.waitForFunction(id=>{const x=document.querySelector('.lux-practice-view [data-question-id]');return x&&x.dataset.questionId!==id},id)
  assert.deepEqual(await snapshot(),first)
  console.log('WRONG_ADVANCE_PASS',engine,sub,id,rejected,first[0],first[1])
 }
 try{await open(sub)}catch(e){console.log('FAIL',sub,e.message.slice(0,200),await ctx.pages()[0].locator('body').innerText().then(s=>s.slice(-280)));process.exitCode=1}
 await ctx.close()
}
}finally{await b.close();srv.close()}
