import {serve} from '../continuity/loopback.mjs'
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const {origin,server}=await serve(process.env.SITE)
const engine=process.argv[2]||'chromium'
const b=await ({chromium,webkit}[engine]).launch(engine==='chromium'?{executablePath:process.env.QA_CHROMIUM}:{})
const p=await b.newPage({hasTouch:true,viewport:{width:820,height:1180}})
p.setDefaultTimeout(12000)
await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
p.on('console',m=>{if(m.type()==="error"&&m.text().includes("Recovery"))console.log('ERROR',m.text().slice(0,160))})
await p.addInitScript(()=>{
 window.trace=[]
 const record=()=>{const html=document.documentElement;window.trace.push([Math.round(performance.now()),html.className,!!document.querySelector('#lux-rpg-live-home'),!!document.querySelector('#lux-recovery-quests')])}
 document.addEventListener('DOMContentLoaded',()=>{record();new MutationObserver(record).observe(document.documentElement,{attributes:true,attributeFilter:['class']})})
})
let fail=0
try{
await p.clock.setFixedTime(new Date('2027-01-05T12:00Z'))
await p.goto(origin);await p.locator('[data-daily-quest]').nth(10).waitFor()
await p.clock.setFixedTime(new Date('2027-01-06T12:00Z'))
for(let i=0;i<Number(process.argv[3]||5);i++){
 await p.goto(origin+'/?recoveryDate=2027-01-05',{waitUntil:'domcontentloaded'})
 const success=p.locator('#lux-recovery-date:visible')
 await success.or(p.getByText(/Recovery could not load/)).first().waitFor().catch(()=>{})
 await p.waitForTimeout(500)
 if(!await success.isVisible()||await success.inputValue()!=='2027-01-05'){fail++;console.log('FAIL',i,JSON.stringify(await p.evaluate(()=>trace.slice(-10))))}
 else console.log('REOPEN',i,await success.inputValue())
}
}finally{await b.close();server.close()}
assert.equal(fail,0)
