import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const b=await ({chromium,webkit}[process.argv[2]]).launch()
try{
 const p=await b.newPage({hasTouch:true,timezoneId:'Europe/London'})
 await p.goto(process.env.QA_BASE_URL,{waitUntil:'networkidle'})
 await p.locator('[data-daily-quest]').nth(10).waitFor()
 const results=await p.evaluate(async()=>{
  const s=window.__luxStore,h=document.querySelector('#lux-rpg-live-home'),nav=h.querySelector('.rpg-nav-live'),rail=()=>h.querySelector('.rpg-rail-live')
  const out=[]
  for(const hidden of [false,true,false]){
   const old=rail(),xp=s.getState().xp
   Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden})
   s.setState({xp:xp+1})
   await new Promise(r=>setTimeout(r,410))
   out.push([hidden,rail()!==old,nav===h.querySelector('.rpg-nav-live'),s.getState().xp===xp+1])
  }
  delete document.hidden
  return out
 })
 console.log(results);assert.ok(results.every(x=>x.slice(1).every(Boolean)))
 await p.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).tap()
 await p.locator('#lux-recovery-date').waitFor()
}finally{await b.close()}
