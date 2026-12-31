import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const url=process.env.QA_BASE_URL
assert.equal(new URL(url).hostname,'127.0.0.1')
for(const engine of [chromium,webkit]){
 const b=await engine.launch()
 try{
 const p=await b.newPage({serviceWorkers:'block'})
 await p.clock.setFixedTime(new Date('2027-01-01T12:00Z'))
 await p.route('**/*',r=>r.request().url()===url+'/'?r.fulfill({contentType:'text/html',body:'<title>isolated</title>'}):r.request().url().startsWith(url+'/')?r.continue():r.abort())
 await p.goto(url+'/')
 const result=await p.evaluate(async rt=>{
const j=await import('/assets/durable-study-evidence-20261018.js?runtime='+rt)
let workers=0,txs=0
window.Worker=class{postMessage(){workers++}terminate(){}}
const orig=IDBDatabase.prototype.transaction
IDBDatabase.prototype.transaction=function(...args){if(this.name==='lux-scholar-answer-evidence-v1'&&args[1]==='readwrite'){txs++;return {objectStore:()=>({get:()=>({addEventListener(){}})}),abort(){}}}return orig.apply(this,args)}
const a={attemptId:'maths-recovery:2026-12-31:qID',questionId:'qID',day:'2027-01-01',at:'2027-01-01T12:00:00.000Z',bankVersion:'test',recoveryFor:'2026-12-31',dailyTaskId:'maths-daily',year:9,subject:'maths',selectedOptionId:'B',correct:false,repair:false,formal:true,hintUsed:false,assisted:false,scaffolded:false}
const t=performance.now(),s=async()=>j.saveFirstMathsRecoveryAnswer({...a,selectedOptionId:'A',correct:true}).then(x=>x.selectedOptionId,e=>e.message)
const r=j.saveFirstMathsRecoveryAnswer(a);await new Promise(r=>setTimeout(r,300));let during=await s(),first=(await r).selectedOptionId
return {ms:performance.now()-t,during,first,retry:await s(),workers,txs}
},'a147202612310001')
 console.log(engine.name(),result)
 assert.match(result.during,/Another page/)
 assert.equal(result.first,'B')
 assert.equal(result.retry,'B')
 assert.equal(result.txs,1)
 assert.equal(result.workers,0)
 }finally{await b.close()}
}
