import {chromium,webkit} from 'playwright'
import {serve} from '../continuity/loopback.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const engine=process.argv[2]||'chromium',root=process.env.SITE||'staging/public'
const {server,origin}=await serve(root)
const b=await ({chromium,webkit})[engine].launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{})
for(const path of (process.argv[3]?JSON.parse(process.argv[3]):['/study/french/practise/?year=8&mode=dictation','/study/latin/practise/?year=8&mode=dictation','/session/french-dictation/','/session/french-writing/'])){
 const ctx=await b.newContext({timezoneId:'Europe/London',hasTouch:true,viewport:{width:1180,height:820},serviceWorkers:'block'})
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
 await ctx.routeWebSocket('**/*',socket=>socket.close())
 const p=await ctx.newPage(),errors=[],r={path,errors}
 p.on('pageerror',e=>errors.push(e.message.slice(0,100)))
 p.setDefaultTimeout(12000)
 await p.clock.setFixedTime(new Date('2027-01-01T20:00Z'))
 const snap=()=>p.evaluate(()=>{let s=__luxStore.getState();return [s.xp,s.publisherRev,Object.keys(s.writing||{}).length,Object.keys(s.rewardedWriting||{}).length,s.formalAttemptLog?.length??0]})
 try{
 await p.goto(origin+path,{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.__luxAppReady)
 r.before=await snap()
 const ids=()=>p.evaluate(()=>__luxStore.getState().formalAttemptLog?.map(x=>x.attemptId)||[])
 if(path.includes('writing')){
 for(let i=0;i<2;i++){
 await p.locator('textarea:visible').first().fill('Synthetic French writing example '+i)
 await p.getByRole('button',{name:'Save and complete'}).tap()
 await p.waitForFunction(i=>Object.values(__luxStore.getState().writing||{}).some(v=>v.text.endsWith(String(i)))&&!!Object.keys(__luxStore.getState().rewardedWriting||{}).length,i,{timeout:5000})
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__luxAppReady)
 if(!i)r.once=await snap()
 }
 }else{
 const n=path.includes('session')?5:10
 for(let i=0;i<n;i++){
 await p.locator('input[placeholder*="Type the"]:visible').last().fill('trial')
 await p.getByRole('button',{name:'Check',exact:true}).last().tap()
 await p.getByRole('button',{name:i===n-1?'Finish':'Next word',exact:true}).last().tap()
 r.done=i+1
 if(path.includes('mode=dictation')){
  const proof=await ids()
  assert.equal(proof.length,i+1)
  assert.equal(new Set(proof).size,i+1)
  assert.ok(proof.every(id=>typeof id==='string'&&id.length>0))
 }
 }
 await p.getByText('Well done!',{exact:true}).first().waitFor()
 }
 const originals=await ids()
 r.after=await snap()
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__luxAppReady)
 r.reopen=await snap()
 assert.deepEqual(r.reopen,r.after)
 assert.deepEqual(await ids(),originals)
 assert.equal(r.after[4],r.before[4]+(r.done||0))
 if(r.once)assert.equal(r.after[0],r.once[0])
 assert.ok(r.after[0]>r.before[0])
 r.ok=!errors.length
 }catch(e){console.log('FIRST_FAILURE',e.stack?.slice(0,600),await p.evaluate(()=>{const m=window.__sgPulse?.read();return m?.current?.seq?.map(r=>[m.names[r[1]],r[2]])}).catch(()=>null));r.error=e.message.slice(0,370);r.last=await snap().catch(()=>null);r.context=await p.locator('body').innerText().then(s=>s.slice(-140)).catch(()=>'')}
 finally{console.log(JSON.stringify(r));await ctx.close()}
 if(!r.ok)process.exitCode=1
}
await b.close();server.close()
