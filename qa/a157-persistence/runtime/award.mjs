import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import assert from 'node:assert/strict'
const engine=process.argv[2]||'chromium',root=path.resolve(process.env.SITE||'.'),id='y8-standard-b',date='2026-12-30',today='2027-01-05'
const srv=http.createServer((req,res)=>{
 let n=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 if(n==='/__qa')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Synthetic QA</title>')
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
 const p=await c.newPage();p.setDefaultTimeout(24000)
 await p.clock.setFixedTime(new Date(today+'T12:00Z'))
 p.on('pageerror',e=>console.error('pageerror',e.message.slice(0,115)))
 return p
}
const p=await fresh(),q=await p.context().newPage()
await q.clock.setFixedTime(new Date(today+'T12:00Z'))
try{
 await p.goto(url+'/__qa')
 await p.evaluate(()=>localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({version:10,state:{year:9,xp:10000,today:'2027-01-05',daily:[],dailyLog:{},topicStats:{},formalAttemptLog:[],seenCorrect:{},reviews:{}}})))
 const ready=async page=>{await page.goto(url+'/',{waitUntil:'networkidle'});await page.waitForFunction(()=>__luxStore.getState().daily?.length===11)}
 await ready(p);await ready(q)
 const read=page=>page.evaluate(()=>[__luxStore.getState().xp,JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state.xp])
 const award=(page,id)=>page.evaluate(id=>{
   try{return __luxStore.getState().award("practice_first_correct",{detail:id}).awarded}catch(e){return e.message}
 },id)
 console.log('initial',await read(p),await read(q))
 console.log('a',await award(p,'a'),await read(p))
 await p.waitForTimeout(500)
 console.log('b prior',await read(q))
 console.log('b',await award(q,'b'),await read(q))
 await p.waitForTimeout(500)
 await ready(p)
 console.log('final',await read(p))
}finally{await b.close();srv.close()}
