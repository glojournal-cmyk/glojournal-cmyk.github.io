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
 await p.goto(url+'/__fixture')
 console.log(await p.evaluate(async()=>{
  document.body.innerHTML='<div id="questions"></div><select id="jump"></select>'
  const {installRevisedPractice}=await import('/assets/math-study/higher-practice-render-20261130.js')
  const {cards}=await import('/assets/math-study/final-answer-cards.js')
  const m=await import('/assets/math-study/higher-daily-20261125.js')
  const r=await import('/assets/math-study/higher-recovery-20261206.js')
  const fmt=n=>new Date(Date.UTC(2027,0,5+n)).toISOString().slice(0,10)
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  const hitBefore=new Set(),hit=new Set(),last=new Map(),taskId='maths-daily'
  let tested=0,conflicts=0
  for(let j=0;j<90;j++){
   const day=fmt(j),today=fmt(j+1),now=today+'T12:00:00Z',card=m.releasedMathsTask(day,[],'daily-final-v3'),start=m.rotationStart(day,card)
   check(start==='daily-final-v3','rotation')
   for(const old of ['daily-final-v1','daily-final-v2','qa-open-v2','five-150-20270105']){
    const saved=m.releasedMathsTask(day,[],old)
    check(JSON.stringify(m.assignment(day,m.rotationStart(day,saved)))===JSON.stringify(m.assignment(day,old)),'old task changed')
   }
   const map=new Map(),state={today,daily:[],formalAttemptLog:[],dailyLog:{[day]:{date:day,tasks:[card]}}}
   const input={state,taskId,date:day,today,now,storage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}}
   const plan=r.prepareMathsRecovery(input)
   check(plan.eligible,'recovery '+day+' '+plan.reason)
   installRevisedPractice(card.approvedQuestionIds)
   const els=[...document.querySelectorAll('article[data-question]')]
   check(els.length===10,'count')
   const answers=[]
   for(const [key,right] of plan.record.assignment){
    check(!last.has(key)||j-last.get(key)>=15,'adjacent')
    last.set(key,j)
    const el=els.find(e=>e.dataset.question===key)
    check(el?.dataset.correct===right&&el.querySelectorAll('button[data-choice]').length===6,'options '+key)
    const q=cards.find(q=>q.id===key)
    if(q){
     if(q.plot)check(el.querySelectorAll('svg[role="img"] circle').length===2,'plot')
     hit.add(key);check(q.key===right&&new Set(q.options.map(o=>o.text)).size===6,'duplicate')
     // The UI sends one option ID, never an algebra string. Reject contradictory selections.
     if(!hitBefore.has(key)){
      hitBefore.add(key)
      const conflict=right+';'+q.options.find(o=>o.id!==right).id
      let blocked=0
      try{m.dailyAnswer(day,key,conflict,new Date(day+'T12:00Z'),start)}catch{blocked++}
      try{r.mathsRecoveryAnswer(input,key,conflict,now)}catch{blocked++}
      check(blocked===2,'conflicting selection '+key)
      conflicts++
     }
     for(const o of q.options){
      const answer=m.dailyAnswer(day,key,o.id,new Date(day+'T12:00Z'),start)
      const rec=r.mathsRecoveryAnswer(input,key,o.id,now)
      check(answer.correct===(o.id===right)&&answer.correct===rec.correct&&rec.recoveryFor===day,'grading')
      tested++
     }
    }
    answers.push({...m.dailyAnswer(day,key,right,new Date(day+'T12:00Z'),start),attemptId:[taskId,day,key].join(':')})
    state.formalAttemptLog.push(r.mathsRecoveryAnswer(input,key,right,now))
   }
   check(m.dailyScore(answers,day,start).passed,'daily credit')
   check(r.scoreMathsRecovery(input).complete,'recovery score')
  }
  check(hit.size===cards.length,'coverage')
  return {cards:hit.size,days:90,comparisons:tested,conflicts}
 }))
}finally{await b.close();srv.close()}
