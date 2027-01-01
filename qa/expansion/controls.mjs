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
 const stats=await p.evaluate(async()=>{
  const {packets}=await import('/assets/structured-packets.js')
  const {structuredAnswer,markStructured}=await import('/assets/structured-response.js')
  let calls=0, cases=0, wrong=0
  // Exercise the shared form with native HTML validity and ordered field values.
  function render(tag,{children,...props}){
   const e=document.createElement(tag)
   for(const [k,v] of Object.entries(props)){
    if(k==='onSubmit')e.addEventListener('submit',v)
    else if(k==='style')Object.assign(e.style,v)
    else e[k]=v
   }
   e.append(...[children].flat());return e
  }
  for(const q of packets.values()){
   if(!q._structured)continue
   let sent=null
   const form=structuredAnswer({jsx:{jsx:render,jsxs:render},q,disabled:false,submit:s=>{sent=s;calls++}})
   document.body.replaceChildren(form)
   const button=form.querySelector('button')
   button.click()
   if(sent!==null)throw Error('blank submitted')
   const fields=[...form.querySelectorAll('select')],choices=JSON.parse(q.answer.accepted[0])
   if(fields.length!==choices.length)throw Error('missing choices')
   choices.forEach((v,i)=>fields[i].value=String(v))
   button.click()
   if(!markStructured(q,sent).ok)throw Error('correct rejected')
   for(const [i,f] of fields.entries()){
    f.value=String((choices[i]+1)%q._structured.options.length)
    button.click()
    if(markStructured(q,sent).ok)throw Error('wrong accepted')
    f.value=String(choices[i]);wrong++
   }
   cases++
  }
  return {cases,calls,wrong}
 })
 assert.equal(stats.cases,288)
 console.log(engine,stats)
}finally{await b.close();srv.close()}
