import {serve} from './rail-server.mjs'
import {chromium} from 'playwright'
import fs from 'node:fs'
const {server,origin}=await serve('staging/public')
let errors=0;const b=await chromium.launch()
const routes=['/','/study/','/scholar/','/play/','/garden/','/study/french/','/study/french/learn/','/study/french/practise/?mode=y8vocab&year=8&topic=all','/session/french-vocab/',...fs.readdirSync('staging/public',{recursive:true}).filter(x=>x.endsWith('index.html')&&!fs.readFileSync('staging/public/'+x,'utf8').includes('paper-wash')&&fs.readFileSync('staging/public/'+x,'utf8').includes('garden-ux.js')).map(x=>'/'+x.slice(0,-10))]
async function one(path){
 const p=await b.newPage({viewport:{width:1280,height:720}})
 await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
 try{
  await p.goto(origin+path,{waitUntil:'networkidle'});await p.waitForTimeout(620)
  for(const [width,height] of [[1280,720],[820,1180]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(340)
   const labels=await p.evaluate(()=>{
    const visible=el=>{const r=el.getBoundingClientRect();return r.width>1&&r.top>innerHeight-130&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
    return [...document.querySelectorAll('a[href="/"]')].filter(visible).flatMap(el=>[...el.parentElement.querySelectorAll(':scope>a,:scope>button[data-lux-open-recovery]')].filter(a=>visible(a)&&getComputedStyle(a,'::before').maskImage.startsWith('url(')).sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left).map(a=>getComputedStyle(a).getPropertyValue('--sg-label').replaceAll('"','').trim()))
   })
   const ok=labels.join(' ')===(path==='/'?'Home Study Play Garden Pet Assessment Recovery Settings Scholar':'Home Study Play Garden Pet Assessment Scholar')
   if(!ok)errors++
   console.log(ok?'BAR_OK':'BAR_FAIL',path,width,labels.join(' '))
  }
 }catch(e){errors++;console.log('ERR',path,e.message.slice(0,91))}finally{await p.close()}
}
for(let i=0;i<routes.length;i+=3)await Promise.all(routes.slice(i,i+3).map(one))
await b.close();server.close();if(errors)throw Error(errors+' bar checks failed')
