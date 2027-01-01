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
 const p=await c.newPage();p.setDefaultTimeout(12000)
 await p.clock.setFixedTime(new Date(today+'T12:00Z'))
 p.on('pageerror',e=>console.error('pageerror',e.message.slice(0,115)))
 return p
}

const p=await fresh()
p.on("console",m=>{if(/^(rejection|windowerror)/.test(m.text()))console.log(m.text())})
const probes=JSON.parse(fs.readFileSync('probes.json'))
const {day,plan}=JSON.parse(fs.readFileSync('plan.json'))
const task=plan.find(t=>t.id==='y8-standard-a'),key=task.mixedDailySections[0].slots[0].questionId
try{
 await p.clock.setFixedTime(new Date(day+'T12:00Z'))
 await p.addInitScript(({day,plan})=>{
  if(localStorage.getItem('lux-scholar-garden-v1'))return
  localStorage.setItem('sg-study-entry-1','confirmed')
  localStorage.setItem('sg-study-source-proof-1','synthetic-fixture')
  const state={year:9,today:day,daily:plan,dailyLog:{[day]:{date:day,tasks:plan,total:11,complete:false,done:0}},topicStats:{},seenCorrect:{},reviews:{},formalAttemptLog:[],xp:100}
  localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({version:10,state}))
 },{day,plan})
 await p.addInitScript(()=>{
  window.addEventListener('unhandledrejection',ev=>{
   const z=ev.reason
   console.log('rejection',z?.constructor?.name,z?.type,z?.target?.constructor?.name,z?.target?.error?.name,z?.name)
  })
  window.addEventListener('error',ev=>console.log('windowerror',ev.message,ev.filename,ev.lineno))
  const fn=AudioContext.prototype.decodeAudioData
  let count=0
  AudioContext.prototype.decodeAudioData=function(data){
   if(count++===0)return Promise.reject(new DOMException('Test decoder failure','EncodingError'))
   if(count===2)return Promise.resolve(this.createBuffer(1,22050,22050))
   return fn.call(this,data)
  }
 })
 await p.goto(new URL(task.href,url).href,{waitUntil:'networkidle'})
 console.log(await p.evaluate(()=>__luxStore.getState().daily.find(t=>t.id==='y8-standard-a').mixedDailySections[0].slots.map(z=>z.questionId)))
 const play=async (target,answer)=>{
  const el=p.locator('[data-question-id="'+target+'"]:visible').first()
  await el.waitFor()
  const field=el.locator('textarea').first()
  assert.equal(await field.isDisabled(),true)
  await el.getByRole('button',{name:'Play French',exact:true}).tap()
  const replay=el.getByRole('button',{name:'Replay French',exact:true})
  for(let i=0;i<2;i++){
   const again=el.getByRole('button',{name:'Retry audio',exact:true})
   await again.waitFor()
   assert.equal(await field.isDisabled(),true)
   assert.equal(await p.evaluate(k=>__luxStore.getState().formalAttemptLog.some(z=>z.questionId===k),target),false)
   await again.tap()
  }
  await replay.waitFor()
  await replay.tap()
  await replay.waitFor()
  await field.fill(answer)
  await el.getByRole('button',{name:/^(Submit|Check answer|Check)$/i}).first().tap()
 }
 if(!process.env.MISSED){
 await play(key,probes[key][0])
 await p.getByText('Well done!',{exact:true}).first().waitFor()
 await p.reload({waitUntil:'networkidle'})
 await p.waitForFunction(k=>__luxStore.getState().formalAttemptLog.some(z=>z.questionId===k&&z.correct),key)
 console.log('DAILY',key);process.exitCode=0
 }else{
 const next=new Date(Date.parse(day)+864e5).toISOString().slice(0,10)
 await p.clock.setFixedTime(new Date(next+'T12:00Z'))
 await p.goto(url+'/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__luxAppReady)
 const rec=await p.evaluate(async({day,next,task})=>{
  const s=__luxStore.getState()
  const input={state:s,date:day,today:next,taskId:task.id,now:next+'T12:00:00Z',storage:localStorage}
  const {preparePinnedV3Recovery:prep}=await import('/assets/daily-v3-pinned-recovery-ledger-20261206.js')
  const {pinnedV3RecoveryLinks:links}=await import('/assets/daily-v3-pinned-recovery-route-20261206.js')
  const plan=prep(input);if(!plan.eligible)throw Error(plan.reason)
  return {href:links(input).sections[0].href,key:plan.record.allocation.items[0].questionId}
 },{day,next,task})
 console.log(rec)
 await p.goto(new URL(rec.href,url).href,{waitUntil:'networkidle'})
 await play(rec.key,probes[rec.key][0])
 await p.waitForFunction(()=>__luxStore.getState().formalAttemptLog.some(z=>z.recoveryFor&&z.correct&&z.subject==='french'))
 await p.reload({waitUntil:'networkidle'})
 await p.waitForFunction(k=>__luxStore.getState().formalAttemptLog.some(z=>z.questionId===k&&z.recoveryFor&&z.correct),rec.key)
 console.log('RECOVERY',rec.key)
 }
}catch(e){console.error(e.message.slice(0,190),(await p.locator('body').innerText()).slice(-330));process.exitCode=1}
finally{await b.close();srv.close()}
