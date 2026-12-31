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
const p=await fresh(),examples=JSON.parse(fs.readFileSync('examples.json'))
try{
 await p.goto(url+'/',{waitUntil:'networkidle'})
 const result=await p.evaluate(async examples=>{
  const {markPinnedRecoveryQuestion:mark}=await import('/assets/quiz-session-y8fix-20260920.js?runtime=a157202612310001')
  const {resolveMixedDailyTask,loadMixedDailyQuestions}=await import('/assets/daily-subject-scope-20261230.js?runtime=a157202612310001')
  const {at,lt}=await import('/assets/index-BLVOhKhN.core.js')
  let rows=[]
  for(const [key,{task,day}] of Object.entries(examples)){
   if(task.id==='maths-daily')continue
   const subject=task.mixedDailySections.find(p=>p.slots.some(z=>z.questionId===key)).subject,part=resolveMixedDailyTask(task,day,subject)
   const qs=await loadMixedDailyQuestions(part.slots,subject,part.entry.year,x=>at(x,{questionsOnly:true}),lt)
   const q=qs.find(z=>z.id===key),yes=q.answer.accepted?.[0],no=q.options?.find(x=>x!==yes)||'zz_invalid_404'
   const a=mark(q,yes,subject,{}),b={ok:(q.options||[no]).filter(x=>!q.answer.accepted.includes(x)).some(x=>mark(q,x,subject,{}).ok)}
   if(q.stimulus?.image){const im=new Image();im.src=q.stimulus.image;await im.decode();if(!im.naturalWidth)throw Error(key)}
   rows.push([key,a.ok,b.ok])
  }
  return rows
 },examples)
 assert.equal(result.length,Object.keys(examples).length-24)
 console.log(engine,result.length,result.filter(x=>!x[1]||x[2]))
 assert.ok(result.every(x=>x[1]===true&&x[2]===false))
}finally{await b.close();srv.close()}
