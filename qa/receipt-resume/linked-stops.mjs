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
try{
 const scenario='linked publisher fixture, NOT UI entitlement'
 const p=await fresh(),q=await p.context().newPage()
 console.log('start',scenario)
 q.on('pageerror',e=>console.error('pageerror',e.message.slice(0,100)))
 
 await q.clock.setFixedTime(new Date(today+'T12:00Z'))
 await p.goto(url+'/__qa');await p.evaluate(()=>localStorage.setItem('lux-pet-companion-v1',JSON.stringify({masteryPoints:37,mpLedger:{earned:{amount:37}},petLevels:{owl:2},unlockedSecrets:{owl:true}})));await p.evaluate(()=>localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({version:10,state:{year:9,xp:10000,today:'2027-01-05',daily:[],dailyLog:{},topicStats:{},formalAttemptLog:[],seenCorrect:{},reviews:{}}})))
 const ready=async page=>{await page.goto(url+'/',{waitUntil:'networkidle'});await page.waitForFunction(()=>window.__luxStore?.getState().daily?.length===11,null,{timeout:12000}).catch(async err=>{console.log(await page.evaluate(()=>[location.pathname,document.body.innerText.slice(0,200),String(window.__luxHistoryArchiveError),window.__luxStore?.getState().daily?.length]));throw err})}
 const read=page=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state;return [s.xp,s.formalAttemptLog.map(r=>r.attemptId),s.eventCounts.practice_first_correct,s.history.map(e=>[e.kind,e.xp]).slice(0,2)]})
 const project=(page,id)=>page.evaluate(async i=>{
  try{const s=__luxStore.getState();await s.recordAttempt('lab-'+i,true,'latin',{attemptId:'test-'+i,formal:true,yearOverride:8,format:'typed_exact',topicId:'la-y8-grammar'});return 'returned'}catch(e){return e.message}
 },id)

 await p.addInitScript(()=>{
  const set=Storage.prototype.setItem,remove=Storage.prototype.removeItem
  Storage.prototype.setItem=function(k,v){
    const r=set.apply(this,arguments)
    if(window.stopKey===k){window.hit=k;window.stopKey=null;throw Error('Synthetic interruption after '+k)}
    return r
  }
  Storage.prototype.removeItem=function(k){
   const r=remove.apply(this,arguments)
   if(window.stopKey==='ack'&&k==='sg-v2-publishing'){window.hit='ack';window.stopKey=null;throw Error('Synthetic post-effect interruption')}
   return r
  }
 })
 await ready(p);await ready(q)
 const award=(page,i)=>page.evaluate(async i=>{
  const {publishAward}=__luxPrimaryProgressCodec
  await publishAward('attempt:synthetic-'+i,['linked',i],__luxStore,()=>{
   const pet='lux-pet-companion-v1',w=JSON.parse(localStorage.getItem(pet))
   w.masteryPoints+=3;w.mpLedger['synthetic-'+i]={amount:3}
   w.unlockedSecrets[i]=true
   localStorage.setItem(pet,JSON.stringify(w))
   __luxStore.setState({xp:__luxStore.getState().xp+4})
  })
 },i)
 const keys=['sg-v2-publishing','lux-scholar-garden-v1','lux-scholar-garden-v1-compact-safety-v1','lux-pet-companion-v1','ack']
 const snap=page=>page.evaluate(async()=>{
  const s=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state
  const w=JSON.parse(localStorage.getItem('lux-pet-companion-v1'))
  const a=await (await import('/assets/first-answer-store-v2.js')).awardSnapshot(s)
  return [s.xp,w.masteryPoints,Object.keys(w.unlockedSecrets).sort(),a.entries.map(r=>r.id),localStorage.getItem('sg-v2-publishing')]
 })
 const ids=[],secrets=['owl']
 for(const [i,key] of keys.entries()){
   const id='s'+i
   await p.evaluate(k=>{window.stopKey=k;__luxPrimaryProgressCodec.enable()},key)
   const message=await award(p,id).then(()=>'returned',e=>e.message)
   assert.equal(await p.evaluate(()=>window.hit),key,'injection missed: '+key+' '+message)
   await p.reload({waitUntil:'networkidle'})
   await p.waitForFunction(()=>window.__luxAppReady)
   ids.push('attempt:synthetic-'+id);secrets.push(id)
   const expected=[10000+4*ids.length,37+3*ids.length,[...secrets].sort(),[...ids],null]
   assert.deepEqual(await snap(p),expected)
   await Promise.all([award(p,id),award(q,id)])
   assert.deepEqual(await snap(p),expected)
   console.log(engine,'PASS',key,JSON.stringify(expected))
 }
 await p.context().close()
}finally{await b.close();srv.close()}
