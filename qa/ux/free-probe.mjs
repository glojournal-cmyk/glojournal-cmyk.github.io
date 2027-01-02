import {chromium,webkit} from 'playwright'
import {serve} from '../continuity/loopback.mjs'
import assert from 'node:assert/strict'
const {server,origin}=await serve(process.env.SITE),engine=process.argv[2]
const b=await({chromium,webkit}[engine]).launch(engine==='chromium'?{executablePath:process.env.QA_CHROMIUM}:{})
try{
const p=await b.newPage({hasTouch:true,viewport:{width:1024,height:768}})
await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
p.setDefaultTimeout(12000)
const ref='/study/french/learn?year=8'
await p.goto(origin+'/study/french/practise/?year=8&mode=quick&topic=fr-y8-s01-quick-rules',{referer:origin+ref,waitUntil:'domcontentloaded'})
const card=p.locator('[data-question-id]:visible').first()
for(let i=0;i<5;i++){
 await card.waitFor()
 const id=await card.getAttribute('data-question-id')
 const q=await p.evaluate(id=>window.LuxPracticeDrafts?.entries?.().flatMap(r=>r[1].base||[]).find(x=>x.id===id),id)
 console.log(i,id,q?.format,q?.answer?.accepted?.length)
 assert.ok(q?.answer?.accepted?.length)
 const a=q.answer.accepted[0]
 if(q.format==='mc_single')await card.getByRole('button',{name:a,exact:true}).first().tap()
 else{await card.locator('textarea:visible,input:visible').first().fill(a);await card.getByRole('button',{name:/^(Submit|Check answer|Check)$/i}).first().tap()}
 await p.getByText('Well done!',{exact:true}).first().waitFor()
 await p.getByRole('button',{name:/^(Continue|Save & Continue|Next question|Finish|View results?)$/i}).first().tap()
 await p.waitForFunction(id=>!document.querySelector('[data-question-id]')||document.querySelector('[data-question-id]').dataset.questionId!==id,id)
}
const exit=p.locator('.sg-result-way')
await exit.waitFor()
assert.equal(await exit.getAttribute('href'),ref)
await p.screenshot({path:'../proof/after/'+engine+'/free-end.jpg',quality:82,type:'jpeg'})
await exit.tap();await p.waitForURL(/french\/learn\/?\?year=8/)
console.log('FREE_RESULT_PASS',engine)
}finally{await b.close();server.close()}
