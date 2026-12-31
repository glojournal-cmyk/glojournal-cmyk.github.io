import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import assert from 'node:assert/strict'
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
async function fresh(){
 const c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1194,height:834}})
 await c.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
 await c.routeWebSocket('**/*',s=>s.close())
 const p=await c.newPage();p.setDefaultTimeout(24000)
 await p.clock.setFixedTime(new Date(today+'T12:00Z'))
 p.on('pageerror',e=>console.error('pageerror',e.message.slice(0,115)))
 return p
}
const p=await fresh()
try{
 await p.goto(url+'/__qa')
 await p.evaluate(()=>localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({version:10,state:{year:9,today:'2027-01-05',daily:[],dailyLog:{},topicStats:{},formalAttemptLog:[{attemptId:'demo',day:'2026-11-10',at:'2026-11-10T12:00:00Z',formal:true,correct:false,subject:'biology',questionId:'synthetic-prev'}],seenCorrect:{},reviews:{}}})))
 await p.goto(url+'/',{waitUntil:'networkidle'})
 await p.waitForFunction(()=>window.__luxAppReady&&__luxStore.getState().daily.length===11)
 const cards=await p.evaluate(()=>__luxStore.getState().daily)

 const math=cards.find(x=>x.id==='maths-daily')
 if(fs.existsSync(root+'/assets/selection.js')){ const {matches}=await import(root+'/assets/selection.js');assert.ok(matches(today,math))}
 const link=math.href
 await p.goto(url+link,{waitUntil:'networkidle'})
 const el=p.locator('article[data-question]:visible').first()
 await el.waitFor()
 const ids=math.approvedQuestionIds
 for(let i=0;i<10;i++){
   assert.equal(await el.getAttribute('data-question'),ids[i])
   const key=math.approvedCorrectOptionByQuestion[ids[i]]
   let start=Date.now();await el.locator('[data-choice="'+(i===0?(key==='A'?'B':'A'):key)+'"]').tap()
   await p.locator('#next').waitFor()
   const marked=Date.now();await p.locator('#next').tap()
   if(i<9)await p.locator('[data-question="'+ids[i+1]+'"]:visible').first().waitFor()
   console.log('sample',i,marked-start,Date.now()-marked)
   if(i===3)await p.reload({waitUntil:'networkidle'})
 }
 console.log((await p.locator('body').innerText()).slice(0,180))
 await p.goto(url+'/',{waitUntil:'networkidle'})
 await p.waitForFunction(()=>__luxStore.getState().daily.find(t=>t.id==='maths-daily')?.done)
 const after=await p.evaluate(()=>__luxStore.getState().daily)
 assert.deepEqual(after.map(t=>t.mixedDailySections||t.approvedQuestionIds),cards.map(t=>t.mixedDailySections||t.approvedQuestionIds))
 const proof=await p.evaluate(async()=>{
  const v=await import('/assets/first-answer-store-v2.js'),rows=await v.combined(['maths-daily:2027-01-05:'])
  const get=()=>__luxStore.getState(),{prepareLatest30DayExport}=await import('/assets/latest-30-day-export-20261023.js?runtime='+__luxPrimaryProgressCodec.release)
  const out=JSON.parse(await prepareLatest30DayExport(get,()=>get().exportProgress()))
  return [rows.length,rows.filter(x=>x.correct).length,out.firstAnswerBackup.answers.length]
 })
 console.log(proof);assert.deepEqual(proof,[10,9,10])
 console.log(engine,'9/10 home confirmed; assignment retained')
}finally{await b.close();srv.close()}
