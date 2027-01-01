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
try{
 await p.goto(url+'/',{waitUntil:'networkidle'})
 console.log(await p.evaluate(async()=>{
  const {saveFirstPinnedRecoveryAnswer:save}=await import('/assets/durable-study-evidence-20261018.js?runtime=a168202701010001')
  const record={formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,questionId:'qa-lock-probe',slotId:'qa-lock-probe',dailyTaskId:'y8-standard-a',day:'2027-01-05',recoveryFor:'2027-01-04',year:8,mode:'standard',topicId:'bio-y8-balanced-diet',subject:'biology',at:'2027-01-05T12:00:00Z',correct:true,format:'typed_short'}
  const manager=navigator.locks, raw=manager.request.bind(manager)
  const trace=[]
  manager.request=(name,options,fn)=>{
   const start=performance.now()
   options.signal?.addEventListener('abort',()=>trace.push([name.slice(0,27),'abort',Math.round(performance.now()-start)]))
   return raw(name,options,l=>{trace.push([name.slice(0,27),'granted',Math.round(performance.now()-start)]);return fn(l)})
  }
  let release,entered
  const waiting=new Promise(r=>entered=r)
  const held=raw('lux-first-answer-v2-restore',{mode:'exclusive'},()=>new Promise(r=>{release=r;entered()}))
  await waiting
  let error
  try{await save(record)}catch(e){error=[e.name,e.message]}finally{release();await held}
  const replay=await save(record),dup=await save({...record,correct:false})
  if(error?.[0]!=='TimeoutError'||!replay.correct||!dup.correct)throw Error(JSON.stringify({error,trace}))
  return {error,trace,replay:replay.correct,firstPreserved:dup.correct}
 }))
}finally{await b.close();srv.close()}
