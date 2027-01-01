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
const p=await fresh(),examples=JSON.parse(fs.readFileSync('alias-probes.json'))
try{
 await p.goto(url+'/',{waitUntil:'networkidle'})
 const result=await p.evaluate(async examples=>{
  const {markPinnedRecoveryQuestion:mark}=await import('/assets/quiz-session-y8fix-20260920.js?runtime=a166202612310001')
  const S=await import('/assets/durable-study-evidence-20261018.js?runtime=a166202612310001')
  const out=[]
  for(const {question:q,questionId:i,concept} of examples){
   const day='2027-01-05',taskId='latin-vocab'
   const yes=q.answer.accepted
   const probes=q.format==='mc_single'?q.options:[...yes,'zz_nonword_463','????']
   for(const a of probes)if(mark(q,a,'latin',{}).ok!==yes.includes(a))throw Error('mark mismatch '+i+' '+a)
   const r={questionId:i,subject:'latin',year:q.year||8,topicId:q.topicId,day,at:day+'T12:00:00.000Z',attemptId:'qa-only:'+i,dailyTaskId:taskId,vocabConcept:concept,dailyVocab:'latin',mode:'y8vocab',format:q.format,formal:true,assisted:false,scaffolded:false,hintUsed:false,repair:false,correct:true}
   if(!await S.saveMarkedAnswer(r)||!await S.saveMarkedAnswer({...r}))throw Error('daily '+i)
   const rr={...r,day:'2027-01-06',at:'2027-01-06T12:00:00.000Z',dailyVocab:null,recoveryFor:day,slotId:i,attemptId:'v3-pinned-recovery:'+day+':'+taskId+':'+i}
   const saved=await S.saveFirstPinnedRecoveryAnswer(rr),retry=await S.saveFirstPinnedRecoveryAnswer({...rr,correct:false})
   if(!saved.correct||!retry.correct)throw Error('recovery '+i)
   out.push([i,probes.length,r.attemptId,saved.attemptId])
  }
  return out
 },examples)
 await p.goto(url+'/__fixture');await p.reload()
 const ids=await p.evaluate(async()=>{
  const S=await import('/assets/durable-study-evidence-20261018.js?runtime=a166202612310001')
  const a=await S.readMarkedAnswers()
  return a.map(x=>x.attemptId)
 })
 assert.equal(result.length,172)
 for(const [i,n,d,r]of result)for(const key of [d,r])assert.equal(ids.filter(k=>k===key).length,1,key)
 console.log('PASS',engine,result.length,'vocab rows in marked journal + separate Recovery, replay, reload',result.reduce((s,q)=>s+q[1],0),'marker probes')
}finally{await b.close();srv.close()}
