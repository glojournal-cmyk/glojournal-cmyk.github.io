import {serve} from '../continuity/loopback.mjs'
import {chromium} from 'playwright'
import fs from 'node:fs'
const {server,origin}=await serve(process.env.SITE)
const b=await chromium.launch({executablePath:process.env.QA_CHROMIUM})
const queries=process.argv.slice(2)
async function one(id){
 const path=JSON.parse(fs.readFileSync('../proof/before/chromium/'+id+'.json')).url
 const p=await b.newPage({viewport:{width:820,height:1180},hasTouch:true})
 await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
 await p.clock.setFixedTime(new Date('2027-01-05T12:00Z'))
 await p.goto(origin+path,{waitUntil:'networkidle'})
 if(id==='daily')await p.locator('[data-daily-quest-id="french-vocab"]').tap()
 if(id==='review')await p.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).tap()
 await p.waitForTimeout(1100)
 console.log(id,await p.evaluate(()=>[document.documentElement.className,!!document.querySelector("link[href*=garden-ux]"),Array.from(document.styleSheets).some(x=>x.href?.includes("garden-ux")),getComputedStyle(document.documentElement).getPropertyValue("--sg-target")]))
 const data=await p.evaluate(()=>{
 function mark(x){return x.tagName+(x.id?'#'+x.id:'')+'.'+[...x.classList].slice(0,3).join('.')}
 function parents(x){let z=[];for(;x;x=x.parentElement)z.unshift(mark(x));return z.join('>')}
 const a=[...document.querySelectorAll('h1,h2,header,main,nav,a,button,summary,input,select,textarea,[role=dialog],[role=link],[data-question-id]')].filter(x=>x.offsetWidth)
 return {body:document.body.className,rows:a.map(x=>{
 const r=x.getBoundingClientRect(),s=getComputedStyle(x)
 return [parents(x),x.innerText.trim().slice(0,31),x.getAttribute('href'),...[r.x,r.y,r.width,r.height].map(Math.round),s.position,s.fontSize,s.color,s.backgroundColor]
 })}})
 fs.writeFileSync('../proof/dom-'+id+'.json',JSON.stringify(data));await p.close()
}
for(let i=0;i<queries.length;i+=2)await Promise.all(queries.slice(i,i+2).map(one))
await b.close();server.close()
