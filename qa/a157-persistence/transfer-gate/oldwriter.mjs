import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
for(const e of [chromium,webkit]){
 const b=await e.launch({executablePath:process.env['QA_'+e.name().toUpperCase()]})
 try{
 const p=await b.newPage({serviceWorkers:'block'})
 await p.route('**/*',r=>r.request().url()==='https://study.invalid/'?r.fulfill({contentType:'text/html',body:'<title>synthetic</title>'}):r.abort())
 await p.goto('https://study.invalid/')
 await p.evaluate(()=>{
 localStorage.setItem('lux-restore-generation-v1','synthetic-era')
 localStorage.setItem('sg-v2-active','synthetic-era')
 localStorage.setItem('sg-v2-bound-epoch',JSON.stringify('synthetic-era'))
 localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({version:10,state:{xp:9100,formalAttemptLog:[],publisherRev:1}}))
 localStorage.setItem('lux-pet-companion-v1',JSON.stringify({masteryPoints:67}))
 })
 await p.reload()
 await p.addScriptTag({content:fs.readFileSync('app/assets/primary-progress-compact-20261226.js','utf8')})
 console.log(e.name(),await p.evaluate(async()=>{
 await __luxPrimaryProgressCodec.ready
 let k='lux-scholar-garden-v1',w='lux-pet-companion-v1',v=JSON.parse(localStorage.getItem(k))
 try{v.state.xp+=4;localStorage.setItem(k,JSON.stringify(v))}catch{}
 try{localStorage.setItem(w,JSON.stringify({masteryPoints:69}))}catch{}
 return [__luxPrimaryProgressCodec.release,JSON.parse(localStorage.getItem(k)).state.xp,JSON.parse(localStorage.getItem(w)).masteryPoints]
 }))
 }finally{await b.close()}
}
