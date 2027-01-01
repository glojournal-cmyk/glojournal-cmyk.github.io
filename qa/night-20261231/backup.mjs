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
  const {markPinnedRecoveryQuestion:mark}=await import('/assets/quiz-session-y8fix-20260920.js?runtime=a166202612310001')
  const {resolveMixedDailyTask,loadMixedDailyQuestions}=await import('/assets/daily-subject-scope-20261230.js?runtime=a166202612310001')
  const {at,lt}=await import('/assets/index-BLVOhKhN.core.js')
  const m=await import('/assets/math-study/higher-daily-20261125.js'),mr=await import('/assets/math-study/higher-recovery-20261206.js')
  const {revisedQuestions}=await import('/assets/math-study/higher-practice-revised-20261130.js')
  const {submitApprovedDailySlot:submit}=await import('/assets/daily-approved-slot-evidence-20261206.js')
  const rows=[]
  const S=await import('/assets/durable-study-evidence-20261018.js?runtime=a166202612310001')
  const pair=async(save,a,b)=>{
   const one=await save(a),two=await save(b)
   if(!one.attemptId||two.attemptId!==one.attemptId||one.correct!==a.correct||two.correct!==a.correct||one.correct===b.correct)throw Error('receipt '+a.questionId)
   rows.push([one.attemptId,one.questionId,one.correct,one.day,one.recoveryFor||null])
  }
 
  for(const [key,{task,day}] of Object.entries(examples)){
   if(task.id==='maths-daily'){
    const q=revisedQuestions.find(x=>x.id===key),rotation=m.rotationStart(day,task)
    const today=new Date(Date.parse(day)+864e5).toISOString().slice(0,10),store=new Map()
    const x={state:{today,daily:[],formalAttemptLog:[],dailyLog:{[day]:{date:day,tasks:[task]}}},date:day,today,taskId:task.id,now:today+'T12:00:00Z',storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}}
    const r=mr.prepareMathsRecovery(x)
    if(!r.eligible)throw Error(key+': '+r.reason)
    for(const [id,right] of r.record.assignment){
     if(id===key)break
     x.state.formalAttemptLog.push(mr.mathsRecoveryAnswer(x,id,right,x.now))
    }
    const bad=q.options.find(o=>o.id!==q.key).id
    const daily=o=>m.dailyAnswer(day,key,o,new Date(day+'T12:00:00Z'),rotation),rec=o=>mr.mathsRecoveryAnswer(x,key,o,x.now)
    await pair(S.saveFirstMathsAnswer,daily(bad),daily(q.key))
    await pair(S.saveFirstMathsRecoveryAnswer,rec(q.key),rec(bad))
    continue
   }
   const subject=task.mixedDailySections.find(p=>p.slots.some(z=>z.questionId===key)).subject,part=resolveMixedDailyTask(task,day,subject)
   const qs=await loadMixedDailyQuestions(part.slots,subject,part.entry.year,x=>at(x,{questionsOnly:true}),lt)
   const q=qs.find(z=>z.id===key),yes=q.answer.accepted,choice=q.format==='mc_single'
   if(choice&&q.options.filter(x=>yes.includes(x)).length!==1)throw Error(key)
   const probes=choice?q.options:[...new Set([...yes,'zz_invalid_404','1234567890','???',...yes.map(s=>s+' zz_invalid_404')])]
   let journal=[]
   for(const z of part.slots){
    const save=(answer,markQuestion)=>submit({...part,questions:qs,slotId:z.slotId,answer,now:day+'T12:00:00Z',markQuestion,saveFirstAnswer:async a=>a,journal:[...journal]})
    if(z.questionId===key){
     if(!choice&&subject==='french'){
       const norm=t=>t.normalize('NFD').replace(/\p{Mark}/gu,'').toLowerCase().replace(/[^a-z]/g,'')
       const set=new Set(yes.map(norm))
       const alternatives=['fais','fait','font','ferai','faire','finissent','finirai','finissez','finis','vont','vient','savez','savent','doit','doivent','prends','prend','prennent','buvons','boivent','voit','vois','sera','serai','peux','peut','peuvent','aura','aurai','joue','joues','jouent','jouons','jouez','jouer','jouais','devoir','apprendre','reçoit','veux','veut','viens','lira','allons','à la maison','neige','froid','soleil']
       for(const v of alternatives)if(!set.has(norm(v))&&mark(q,v,subject,{}).ok)throw Error(key+' also accepts '+v)
      }
      const wrong=choice?q.options.find(x=>!yes.includes(x)):'zz_invalid_404'
     const a=await save(wrong,mark),b=await save(yes[0],mark)
     if(!a.saved||!b.saved||a.entry.correct||!b.entry.correct)throw Error(key+' ordinary')
     await pair(S.saveFirstApprovedDailySlot,a.entry,b.entry)
     const rec=e=>{const next=new Date(Date.parse(day)+864e5).toISOString().slice(0,10);return {...e,at:next+'T10:00:00Z',day:next,recoveryFor:day,attemptId:['v3-pinned-recovery',day,task.id,z.slotId].join(':')}}
     await pair(S.saveFirstPinnedRecoveryAnswer,rec(b.entry),rec(a.entry))
     break
    }
    const prior=qs.find(x=>x.id===z.questionId)
    const r=await save(prior.physicsFields?JSON.stringify(prior.physicsFields.map(()=>'test')):prior.options?.[0]||'test',()=>({ok:true,score:prior.stimulus?.marks,total:prior.stimulus?.marks}))
    if(!r.saved)throw Error(key+' prior '+r.reason)
    journal=r.journal
   }
  }
  return rows
 },examples)
 await p.goto(url+'/__fixture');await p.reload()
 const state=await p.evaluate(async()=>{
 const S=await import('/assets/durable-study-evidence-20261018.js?runtime=a166202612310001')
 const {firstAnswerBackup:pack,readFirstAnswerBackup:decode,mergeProtectedIntoHistory:merge}=await import('/assets/recovery-first-answer-backup-20261206.js?runtime=a166202612310001')
 const rows=await S.readScopedProtectedFirstAnswers(['v3-daily-slot:','v3-pinned-recovery:','maths-daily:','maths-recovery:'])
 const copy=decode(JSON.parse(JSON.stringify(pack([...rows,...rows]))))
 if(JSON.stringify(pack(rows))!==JSON.stringify(pack(copy)))throw Error('backup mismatch')
 const older={attemptId:'historical',at:'2026-11-10T00:00:00.000Z',questionId:'unchanged-historical'}
 const all=merge([older],copy,copy)
 if(all.length!==copy.length+1||!all.find(a=>a.attemptId==='historical'))throw Error('history mismatch')
 let blocked=false
 try{decode(pack([rows[0],{...rows[0],correct:!rows[0].correct}]))}catch{blocked=true}
 if(!blocked)throw Error('conflict not detected')
 return copy.map(r=>[r.attemptId,r.questionId,r.correct,r.day,r.recoveryFor||null])
 })
 const byId=(a,b)=>a[0].localeCompare(b[0])
 assert.equal(result.length,1900);assert.equal(new Set(result.map(x=>x[0])).size,1900)
 assert.deepEqual(state.sort(byId),result.sort(byId))
 fs.writeFileSync('write-'+engine+'.json',JSON.stringify(result))
 console.log('PASS',engine,state.length,'archive roundtrip, replay, legacy preservation, contradiction guard and French negatives')
}finally{await b.close();srv.close()}
