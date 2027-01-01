import {chromium,webkit} from 'playwright'
import {serve} from '../continuity/loopback.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const engine=process.argv[2]||'chromium',root=process.env.SITE||'staging/public'
const {server,origin}=await serve(root)
const b=await ({chromium,webkit})[engine].launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{})
const specs=['latin-practice','latin-review','latin-vocab','latin-notes','latin-dictation','french-dictation','french-practice','french-vocab','french-spelling','french-writing','bio-practice']
async function run(m){
 const ctx=await b.newContext({timezoneId:'Europe/London',hasTouch:true,viewport:{width:1180,height:820},serviceWorkers:'block'})
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
 await ctx.routeWebSocket('**/*',socket=>socket.close())
 const p=await ctx.newPage(),errors=[]
 const path='/session/'+m+'/',shell=!fs.existsSync(root+path+'index.html')
 const result={m,shell,errors}
 if(shell)await p.route(origin+path,r=>r.fulfill({path:root+'/session/french-vocab/index.html',contentType:'text/html'}))
 p.on('pageerror',e=>errors.push(e.message.slice(0,100)))
 p.setDefaultTimeout(7500)
 await p.clock.setFixedTime(new Date('2027-01-01T20:00Z'))
 try{
 await p.goto(origin+path,{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.__luxAppReady)
 const txt=()=>p.locator('body').innerText()
 if(m.endsWith('notes'))await p.getByText('Teacher notes',{exact:true}).first().waitFor()
 else if(m.endsWith('writing')){
 await p.locator('textarea:visible').first().fill('Example sentence for a synthetic test only. '.repeat(12))
 await p.getByRole('button',{name:'Save and complete'}).tap()
 await p.getByText('Writing saved',{exact:true}).first().waitFor()
 }else if(/practice|review/.test(m)){
 const card=p.locator('[data-question-id]:visible').first()
 const qid=result.q=await card.getAttribute('data-question-id')
 const field=card.locator('input:visible, textarea:visible')
 if(await field.count()){
 await field.first().fill('trial');await card.getByRole('button',{name:/Submit|Check answer/i}).first().tap()
 }else await card.locator('button:visible:enabled').first().tap()
 await p.getByRole('button',{name:/Next|Continue/i}).last().tap()
 await p.waitForFunction(id=>{const el=document.querySelector('[data-question-id]');return el&&el.dataset.questionId!==id},qid)
 }else{
 await p.locator('input:visible').last().fill('trial')
 await p.getByRole('button',{name:'Check',exact:true}).last().tap()
 if(!m.endsWith('vocab'))await p.getByRole('button',{name:/^Next|Continue/i}).last().tap()
 if(m.endsWith('spelling'))await p.getByRole('button',{name:'Check',exact:true}).last().waitFor()
 else await p.getByText(/2 \/ (5|8)/).first().waitFor()
 }
 result.ok=!errors.length
 }catch(e){result.error=e.message.slice(0,93);result.context=await p.locator('body').innerText().then(s=>s.slice(-180)).catch(()=>'')}
 finally{console.log(JSON.stringify(result));await ctx.close()}
 return result.ok
}
try{for(const m of (process.argv[3]?JSON.parse(process.argv[3]):specs))if(!await run(m))process.exitCode=1}finally{await b.close();server.close()}
