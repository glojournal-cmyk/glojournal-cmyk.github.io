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
 const packs=fs.readdirSync(root+'/content/topics').filter(i=>i.startsWith('bankopen-')).flatMap(f=>JSON.parse(fs.readFileSync(root+'/content/topics/'+f)).questions)
 const results=await p.evaluate(async qs=>{
  const a=await import('/assets/quiz-session-y8fix-20260920.js?runtime=a157202612310001')
  const b=await import('/assets/quiz-session-rWAnuDVj.js?runtime=a157202612310001')
  const probe=[]
  for(const q of qs.filter(q=>q.format==='mc_single')){
   for(const answer of q.options){
    const expected=q.answer.accepted.includes(answer)
    const score=m=>m.markPinnedRecoveryQuestion(q,answer,q.subject,{}).ok
    probe.push([q.id,answer,expected,score(a),score(b)])
   }
  }
  return probe
 },packs)
 const mismatch=results.filter(x=>x[2]!==x[3]||x[2]!==x[4])
 console.log(engine,results.length,results.filter(x=>!x[2]).length,JSON.stringify(mismatch))
 assert.equal(new Set(results.map(x=>x[0])).size,81)
 assert.equal(mismatch.length,0)
}finally{await b.close();srv.close()}
