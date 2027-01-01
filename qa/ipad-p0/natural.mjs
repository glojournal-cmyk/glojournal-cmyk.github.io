import {chromium,webkit} from 'playwright'
import {serve} from '../continuity/loopback.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const engine=process.argv[2]||'chromium',root=process.env.SITE||'staging/public'
const {server,origin}=await serve(root)
const b=await ({chromium,webkit})[engine].launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{})
const all=['latin','french','biology','chemistry','physics','english']
const specs=[]
for(let s of all){
 for(let m of ['quick','standard','mastery','year8long',...(['latin','french'].includes(s)?['dictation','y8vocab']:[])])specs.push([s,m,8])
 for(let m of ['quick',...({french:['exam'],english:['engmix'],biology:['biomix'],physics:['physmix'],chemistry:['chemmix']}[s]||[])])specs.push([s,m,9])
}
async function run([s,m,y]){
 const ctx=await b.newContext({timezoneId:'Europe/London',hasTouch:true,viewport:{width:1180,height:820},serviceWorkers:'block'})
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
 await ctx.routeWebSocket('**/*',socket=>socket.close())
 const p=await ctx.newPage(),errors=[]
 const result={s,m,y,errors}
 p.on('pageerror',e=>errors.push(e.message.slice(0,100)))
 p.setDefaultTimeout(9500)
 await p.clock.setFixedTime(new Date('2027-01-01T20:00Z'))
 try{
 await p.goto(origin+'/study/'+s+'/practise/?year='+y+'&mode='+m+'&topic=all',{waitUntil:'domcontentloaded'})
 if(m==='dictation'){
  const field=p.locator('input:visible').last()
  await field.fill('trial')
  await p.getByRole('button',{name:'Check',exact:true}).last().tap()
  await p.getByRole('button',{name:/^Next/i}).last().tap()
  await p.getByText(/2 \/ 10/).first().waitFor()
 }else{
 const card=p.locator('.lux-practice-view [data-question-id]:visible').first()
 await card.waitFor()
 const qid=result.q=await card.getAttribute('data-question-id')
 assert.ok(qid&&!await card.evaluate(el=>el.closest('.sg-fixed')!==null||el.hasAttribute('data-slot-id')))
 const field=card.locator('input:visible, textarea:visible')
 if(await field.count()){
  result.format='input'
  for(const x of await field.all())await x.fill(await x.getAttribute('type')==='number'?'12':'synthetic response for checking a practice submission only')
  await card.getByRole('button',{name:/^Submit|^Check answer/i}).first().tap()
 }else if(await card.getByText('Submit matches',{exact:true}).count()){
  result.format='matching'
  const buttons=card.locator('button:visible')
  const n=((await buttons.count())-1)/2
  assert.ok(Number.isInteger(n)&&n>0)
  for(let i=0;i<n;i++){await buttons.nth(i).tap();await buttons.nth(i+n).tap()}
  await card.getByText('Submit matches',{exact:true}).tap()
 }else{
  result.format='buttons'
  await card.locator('button:visible:enabled').first().tap()
 }
 await p.locator('[data-lux-quiz-next="true"]').first().tap()
 await p.waitForFunction(id=>{const q=document.querySelector('.lux-practice-view [data-question-id]');return q&&q.dataset.questionId!==id},qid)
 }
 result.ok=!errors.length
 }catch(e){result.error=e.message.slice(0,130);result.buttons=await p.locator('button:visible').allTextContents().then(a=>a.slice(-10).map(x=>x.slice(0,35))).catch(()=>[])}
 finally{console.log(JSON.stringify(result));await ctx.close()}
 return result.ok
}
try{for(const spec of (process.argv[3]?JSON.parse(process.argv[3]):specs))if(!await run(spec))process.exitCode=1}finally{await b.close();server.close()}
