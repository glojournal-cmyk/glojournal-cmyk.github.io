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
try{
 for(const scenario of ['serial','simultaneous']){
 const p=await fresh(),q=await p.context().newPage()
 await q.clock.setFixedTime(new Date(today+'T12:00Z'))
 await p.goto(url+'/__qa');await p.evaluate(()=>localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({version:10,state:{year:9,xp:10000,today:'2027-01-05',daily:[],dailyLog:{},topicStats:{},formalAttemptLog:[],seenCorrect:{},reviews:{}}})))
 const ready=async page=>{await page.goto(url+'/',{waitUntil:'networkidle'});await page.waitForFunction(()=>__luxStore.getState().daily?.length===11)}
 const read=page=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state;return [s.xp,s.formalAttemptLog.map(r=>r.attemptId),s.eventCounts.practice_first_correct,s.history.map(e=>[e.kind,e.xp]).slice(0,2)]})
 const project=(page,id)=>page.evaluate(i=>{
  try{const s=__luxStore.getState();s.recordAttempt('lab-'+i,true,'latin',{attemptId:'test-'+i,formal:true,yearOverride:8,format:'typed_exact',topicId:'la-y8-grammar'});return 'returned'}catch(e){return e.message}
 },id)
 await ready(p);await ready(q)
 const results=scenario==='simultaneous'?await Promise.all([project(p,'a'),project(q,'b')]):[await project(p,'a'),await project(['retry','serial'].includes(scenario)?p:q,scenario==='retry'?'a':'b')]
 await p.waitForTimeout(450);const disk=await read(p)
 await p.reload({waitUntil:'networkidle'});const after=await read(p)
 console.log(JSON.stringify({engine,scenario,results,disk,after}))
 if(after[0]!==10008||after[1].length!==2||after[2]!==2||results.some(v=>v!=='returned'))process.exitCode=1
 await p.context().close()
 }
}finally{await b.close();srv.close()}
